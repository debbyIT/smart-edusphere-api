import { Request, Response } from "express";
import { registerParentSchema, updateParentSchema } from "../validators/parent.validator";
import { activateParentService, deactivateParentService, getParentByIdService, getParentsBySchoolService, registerParentService, updateParentService } from "../services/parent.service";

export const registerParentController = async (req: Request, res: Response) => {
    try {
        const schoolId = req.user?.schoolId;

        if (!schoolId) {
            return res.status(401).json({
                message: "School context is missing"
            });
        }

        const validation = registerParentSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Validation failed",
                errors: validation.error.flatten()
            });
        }

        const parent = await registerParentService(validation.data, schoolId);

        return res.status(201).json({
            message: "Parent registered successfully",
            data: parent
        });


    } catch (error) {
        if (error instanceof Error) {
            if (
                error.message === "Email is already registered" ||
                error.message === "Username is already taken"
            ) {
                return res.status(409).json({
                    message: error.message
                });
            }

            if (error.message === "Parent role is unavailable") {
                return res.status(404).json({
                    message: error.message
                });
            }
        }

        return res.status(500).json({
            message: "An error occurred while registering parent"
        });
    }
};

export const getParentsController = async (
    req: Request,
    res: Response
) => {
    try {
        const schoolId = req.user?.schoolId;

        if (!schoolId) {
            return res.status(401).json({
                message: "School context is missing"
            });
        }

        const parents = await getParentsBySchoolService(schoolId);

        return res.status(200).json({
            message: "Parents retrieved successfully",
            data: parents,
            count: parents.length
        });

    } catch (error) {
        return res.status(500).json({
            message: "An error occurred while retrieving parents"
        });
    }
};

export const getParentByIdController = async (
    req: Request,
    res: Response
) => {
    try {
        const schoolId = req.user?.schoolId;

        const parentId = req.params.id;

        if (!schoolId) {
            return res.status(401).json({
                message: "School context is missing"
            });
        }

        if (typeof parentId !== "string" || !parentId.trim()) {
            return res.status(400).json({
                message: "Parent ID is required"
            });
        }

        const parent = await getParentByIdService(schoolId, parentId);

        return res.status(200).json({
            message: "Parent retrieved successfully",
            data: parent
        });

    } catch (error) {
        if (error instanceof Error && error.message === "Parent not found") {
            return res.status(404).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "An error occurred while retrieving parent"
        });
    }
};

export const updateParentController = async (
    req: Request,
    res: Response
) => {
    try {
        const schoolId = req.user?.schoolId;

        const parentId = req.params.id;

        if (!schoolId) {
            return res.status(401).json({
                message: "School context is missing"
            });
        }

        if (typeof parentId !== "string" || !parentId.trim()) {
            return res.status(400).json({
                message: "Parent ID is required"
            });
        }

        const validation = updateParentSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Validation failed",
                errors: validation.error.flatten()
            });
        }

        const parent = await updateParentService(
            schoolId,
            parentId,
            validation.data
        );

        return res.status(200).json({
            message: "Parent updated successfully",
            data: parent
        });

    } catch (error) {
        if (error instanceof Error && error.message === "Parent not found") {
            return res.status(404).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "An error occurred while updating parent"
        });
    }
};

export const deactivateParentController = async (
    req: Request,
    res: Response
) => {
    try {
        const schoolId = req.user?.schoolId;

        const parentId = req.params.id;

        if (!schoolId) {
            return res.status(401).json({
                message: "School context is missing"
            });
        }

        if (typeof parentId !== "string" || !parentId.trim()) {
            return res.status(400).json({
                message: "Parent ID is required"
            });
        }

        const result = await deactivateParentService(
            schoolId,
            parentId
        );

        return res.status(200).json({
            message: result.message
        });

    } catch (error) {
        if (
            error instanceof Error &&
            error.message === "Parent not found or already deactivated"
        ) {
            return res.status(404).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "An error occurred while deactivating parent"
        });
    }
};

export const activateParentController = async (
    req: Request,
    res: Response
) => {
    try {
        const schoolId = req.user?.schoolId;

        const parentId = req.params.id;

        if (!schoolId) {
            return res.status(401).json({
                message: "School context is missing"
            });
        }

        if (typeof parentId !== "string" || !parentId.trim()) {
            return res.status(400).json({
                message: "Parent ID is required"
            });
        }

        const result = await activateParentService(
            schoolId,
            parentId
        );

        return res.status(200).json({
            message: result.message
        });

    } catch (error) {
        if (
            error instanceof Error &&
            error.message === "Parent not found or already activated"
        ) {
            return res.status(404).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "An error occurred while activating parent"
        });
    }
};