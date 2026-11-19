import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { validate as isValidUUID } from "uuid";

export const registerSchool = async (
    req: Request, res: Response
) => {
    try {
        const { name, email } = req.body;

        if (!name || typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "School name is required"
            });
        }

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                error: "School email is required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                error: "Please provide a valid email address"
            });
        }

        const isUniqueSchool = await prisma.school.findUnique({
            where: {
                email: normalizedEmail
            }
        });

        if (isUniqueSchool) {
            return res.status(409).json({
                error: "This email address is already registered"
            })
        }

        const school = await prisma.school.create({
            data: {
                name: name.trim(),
                email: normalizedEmail
            }
        });

        return res.status(201).json({
            message: "School registered successfully",
            data: school
        });
    } catch (error) {
        console.error("School registration failed:", error);

        //duplicate registration at same time
        if (typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "P2002") {
            return res.status(409).json({
                error: "This email address is already registered"
            });
        }
        return res.status(500).json({
            error: "Failed to register school",
        });
    }
};

export const getOneSchool = async (req: Request, res: Response) => {
    try {
        const { email, name } = req.query;

        if (!email && !name) {
            return res.status(400).json({
                error: "Provide a school email or school name"
            });
        }

        if (
            (email !== undefined &&
                (typeof email !== "string" || !email.trim())) ||
            (name !== undefined &&
                (typeof name !== "string" || !name.trim()))
        ) {
            return res.status(400).json({
                error: "Invalid email or school name "
            });
        }

        const school = await prisma.school.findFirst({
            where: {
                ...(email ? { email: email.trim().toLowerCase() } : {}),
                ...(name ? { name: name.trim() } : {})
            }
        });

        if (!school) {
            return res.status(404).json({
                error: "School not found"
            });
        }
        return res.status(200).json({
            message: "Schools retrieved successfully",
            data: school
        });

    } catch (error) {
        console.error("Fetching school failed:", error);

        return res.status(500).json({
            error: "Unable to retrieve schools"
        })
    }
};

export const getSchools = async (req: Request, res: Response) => {
    try {

        //skip(offset) - sets how many records to bypass from the start of the result set 
        //take(limit) - sets the max num of records to return
        const page = req.query.page === undefined
            ? 1
            : Number(req.query.page);
        const pageSize = req.query.pageSize === undefined
            ? 10
            : Number(req.query.pageSize);

        const { isActive } = req.query;
        let setActive: boolean | undefined;

        if (isActive === "true") {
            setActive = true;
        } else if (isActive === "false") {
            setActive = false;
        }

        if (
            isActive !== undefined &&
            isActive !== "true" &&
            isActive !== "false"
        ) {
            return res.status(400).json({
                error: "isActive must be true or false."
            });
        }

        if (!Number.isInteger(page) ||
            !Number.isInteger(pageSize) ||
            page < 1 || pageSize < 1
        ) {
            return res.status(400).json({
                error: "Invalid pagination. Page and pageSize must be positive numbers."
            });
        }

        if (pageSize > 100) {
            return res.status(400).json({
                error: "Page Size cannot exceed 100."
            });
        }

        const schools = await prisma.school.findMany({
            where: {
                isActive: setActive
            },
            skip: (page - 1) * pageSize,
            take: pageSize,
            orderBy: {
                createdAt: 'desc',
            },
        });

        const totalSchools = await prisma.school.count({
            where: {
                isActive: setActive
            }
        });

        const totalPages = Math.ceil(totalSchools / pageSize);

        return res.status(200).json({
            message: "Schools retrieved successfully",
            data: schools,
            pagination: {
                currentPage: page,
                pageSize: pageSize,
                totalSchools: totalSchools,
                totalPages: totalPages
            }
        });

    } catch (error) {
        console.error("Fetching schools failed:", error);

        return res.status(500).json({
            error: "Unable to retrieve schools"
        })
    }
};

export const updateSchool = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, email } = req.body;

        //Validate ID
        if (typeof id !== "string" || !isValidUUID(id)) {
            return res.status(400).json({
                error: "Invalid school ID"
            });
        }

        //Ensure at least one field is provided
        if (name === undefined && email === undefined) {
            return res.status(400).json({
                error: "Provide a school name or email to be update"
            })
        }

        //Validate name
        if (name !== undefined) {

            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    message: "Please provide a valid school name"
                });
            }
        }

        //Validate email
        if (email != undefined &&
            (typeof email !== "string" || !email.trim())) {
            return res.status(400).json({
                error: "Please provide a valid email"
            });
        }

        const normalizedEmail =
            typeof email === "string" ? email.trim().toLowerCase() : undefined;

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (normalizedEmail && !emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                error: "Invalid email address format"
            });
        }

        //check if school exists
        const school = await prisma.school.findUnique({
            where: { id }
        });

        if (!school) {
            return res.status(404).json({
                error: "School not found"
            })
        }

        if (school.isActive === false) {
            return res.status(409).json({
                error: "Cannot update a deactivated school. Please activate the school first."
            });
        }

        if (normalizedEmail !== undefined && school.email === normalizedEmail) {
            return res.status(400).json({
                error: "The provided email is the same as the current email."
            });
        }

        if (name !== undefined && school.name === name.trim()) {
            return res.status(400).json({
                error: "The provided name is the same as the current name."
            });
        }

        if (normalizedEmail !== undefined) {
            const existingSchool = await prisma.school.findUnique({
                where: { email: normalizedEmail }
            });

            if (existingSchool && existingSchool.id !== id) {
                return res.status(409).json({
                    error: "This email address is already registered"
                });
            }
        }

        //update school
        const updatedSchool = await prisma.school.update({
            where: { id },
            data: {
                ...(name !== undefined ? { name: name.trim() } : {}),
                ...(normalizedEmail !== undefined ? { email: normalizedEmail }
                    : {})
            }
        });


        return res.status(200).json({
            message: "School updated successfully",
            data: updatedSchool
        })
    } catch (error) {
        console.error("School update failed:", error);

        if (typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "P2002"
        ) {
            return res.status(409).json({
                error: "This email address is already registered"
            });
        }

        return res.status(500).json({
            error: "Failed to update school"
        })
    }
};

export const deactivateSchool = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        if (typeof id !== "string" || !isValidUUID(id)) {
            return res.status(400).json({
                error: "Invalid school ID"
            });
        }

        const school = await prisma.school.findFirst({
            where: { id }
        });

        if (!school) {
            return res.status(404).json({
                error: "School not found"
            });
        }

        if (school.isActive === false) {
            return res.status(409).json({
                error: "School is already deactivated"
            });
        }

        const deactivatedSchool = await prisma.school.update({
            where: { id },
            data: { isActive: false }
        });

        return res.status(200).json({
            message: "School deactivated successfully",
            data: deactivatedSchool
        });

    } catch (error) {
        console.error("Failed to deactivate school:", error);
        return res.status(500).json({
            error: "Failed to deactivate school"
        });
    }
};

export const activateSchool = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        if (typeof id !== "string" || !isValidUUID(id)) {
            return res.status(400).json({
                error: "Invalid school ID"
            });
        }
        const school = await prisma.school.findFirst({
            where: { id }
        });

        if (!school) {
            return res.status(404).json({
                error: "School not found"
            });
        }

        if (school.isActive === true) {
            return res.status(409).json({
                error: "School is already active"
            });
        }

        const activatedSchool = await prisma.school.update({
            where: { id },
            data: { isActive: true }
        });

        return res.status(200).json({
            message: "School activated successfully",
            data: activatedSchool
        });

    } catch (error) {
        console.error("Failed to activate school:", error);
        return res.status(500).json({
            error: "Failed to activate school"
        });
    }

};