import { Request, Response } from "express";
import { date, z } from "zod";
import {
    createClassroomService,
    getClassroomByNameAndAcademicYearService,
    getClassroomsBySchoolService,
    getAllClassroomsService,
    getClassroomByIdService,
    updateClassroomService,
    activateClassroomService,
    deactivateClassroomService
} from "../services/classroom.service";
import {
    createClassroomSchema,
    findClassroomSchema,
    updateClassroomSchema
} from "../validators/classroom.validator";

export const createClassroomController = async (req: Request, res: Response) => {
    try {
        const validatedData = createClassroomSchema.parse(req.body);

        const schoolId = req.user?.schoolId;

        if (!schoolId) {
            return res.status(401).json({
                error: "School context is missing"
            });
        }

        const classroom = await createClassroomService(
            validatedData,
            schoolId
        );

        return res.status(201).json({
            message: "Classroom created successfully",
            data: classroom
        });
    }
    catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({
                error: "Validation failed",
                details: error.issues
            });
        }

        if (
            error instanceof Error &&
            error.message === "Classroom already exists for this academic year"
        ) {
            return res.status(409).json({
                error: error.message
            });
        }
        console.error("Classroom creation failed:", error);

        return res.status(500).json({
            error: "Failed to create classroom"
        });
    }
};

export const getClassroomsBySchoolController = async (req: Request, res: Response) => {
    try {
        const schoolId = req.user?.schoolId;

        if (!schoolId) {
            return res.status(401).json({
                error: "School context is missing"
            });
        }
        const classrooms = await getClassroomsBySchoolService(schoolId);

        return res.status(200).json({
            message: "Classrooms fetched successfully",
            data: classrooms
        });
    } catch (error) {
        console.error("Failed to fetch classrooms:", error);

        return res.status(500).json({
            error: "Failed to fetch classrooms"
        });
    }
};

export const searchClassroomByNameAcademicYearController = async (req: Request, res: Response) => {
    try {
        const validatedData = findClassroomSchema.parse(req.query);

        const schoolId = req.user?.schoolId;

        if (!schoolId) {
            return res.status(401).json({
                error: "School context is missing"
            });
        }

        const classrooms = await getClassroomByNameAndAcademicYearService(validatedData, schoolId);

        return res.status(200).json({
            message: "Classrooms fetched successfully",
            data: classrooms
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({
                error: "Validation failed",
                details: error.issues
            });
        }

        console.error("Failed to search classrooms", error);

        return res.status(500).json({
            error: "Failed to search classroom"
        });
    }
};

export const getClassroomByIdController = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const schoolId = req.user?.schoolId;
        if (!id) {
            return res.status(400).json({
                error: "Kindly provide the required fields"
            });
        }
        if (!schoolId) {
            return res.status(401).json({
                error: "School context is missing"
            });
        }

        if (typeof id !== "string" || !id.trim()) {
            return res.status(400).json({
                error: "A valid classroom ID is required"
            });
        }

        const classroom = await getClassroomByIdService(id, schoolId);

        return res.status(200).json({
            message: "Classroom fetched successfully",
            data: classroom
        });

    } catch (error) {
        console.error("Failed to fetch classroom by name:", error);
        if (
            error instanceof Error &&
            error.message === "Classroom not found"
        ) {
            return res.status(404).json({
                error: error.message
            });
        }
        return res.status(500).json({
            error: "Failed to fetch classroom"
        });
    }
};

export const getAllClassroomsController = async (req: Request, res: Response) => {
    try {
        const classrooms = await getAllClassroomsService();

        return res.status(200).json({
            message: "All classrooms fetched successfully",
            data: classrooms
        });
    } catch (error) {
        console.error("Failed to fetch all classrooms:", error);

        return res.status(500).json({
            error: "Failed to fetch all classrooms"
        });
    }
};
export const updateClassroomController = async (req: Request, res: Response) => {
    try {
        const validatedData = updateClassroomSchema.parse(req.body);

        const id = req.params.id;
        const schoolId = req.user?.schoolId;

        if (!id) {
            return res.status(400).json({
                error: "Kindly provide the required fields"
            });
        }
        if (typeof id !== "string" || !id.trim()) {
            return res.status(400).json({
                error: "A valid Classroom ID is required"
            });
        }

        if (!schoolId) {
            return res.status(401).json({
                error: "School context is missing"
            });
        }


        const classroom = await updateClassroomService(id, schoolId, validatedData);

        return res.status(200).json({
            message: "Classroom updated successfully",
            data: classroom
        });
    } catch (error) {
        console.error("Failed to update classroom: ", error);

        if (error instanceof z.ZodError) {
            return res.status(400).json({
                error: "Validation failed",
                details: error.issues
            });
        }

        if (
            error instanceof Error &&
            error.message === "Classroom not found"
        ) {
            return res.status(404).json({
                error: error.message
            });
        }

        if (
            error instanceof Error &&
            error.message === "Classroom already exists for this academic year"
        ) {
            return res.status(409).json({
                error: error.message
            });
        }

        res.status(500).json({
            error: "Failed to update classroom"
        })
    }
};

export const activateClassroomController = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const schoolId = req.user?.schoolId;

        if (!id) {
            return res.status(400).json({
                error: "Kindly the provide the required fields"
            });
        }

        if (typeof id !== "string" || !id.trim()) {
            return res.status(400).json({
                error: "A valid classroom ID is required"
            });
        }

        if (!schoolId) {
            return res.status(401).json({
                error: "School context is missing"
            });
        }

        const classroom = await activateClassroomService(id, schoolId);
        return res.status(200).json({
            message: "Classroom activated successfully",
            data: classroom
        });
    } catch (error) {
        console.error("Failed to activate classroom: ", error);

        if (
            error instanceof Error &&
            error.message === "Classroom not found"
        ) {
            return res.status(404).json({
                error: error.message
            });
        }
        if (
            error instanceof Error &&
            error.message === "Classroom is already activated"
        ) {
            return res.status(409).json({
                error: error.message
            });
        }

        return res.status(500).json({
            error: "Failed to activate classsroom"
        });
    }
};

export const deactivateClassroomController = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const schoolId = req.user?.schoolId;

        if (!id) {
            return res.status(400).json({
                error: "Kindly the provide the required fields"
            });
        }

        if (!schoolId) {
            return res.status(401).json({
                error: "School context is missing"
            });
        }

        if (typeof id !== "string" || !id.trim()) {
            return res.status(400).json({
                error: "A valid classroom ID is required"
            });
        }

        const classroom = await deactivateClassroomService(id, schoolId);
        return res.status(200).json({
            message: "Classroom deactivated successfully",
            data: classroom
        });
    } catch (error) {
        console.error("Failed to activate classroom: ", error);
        if (
            error instanceof Error &&
            error.message === "Classroom not found"
        ) {
            return res.status(404).json({
                error: error.message
            });
        }
        if (
            error instanceof Error &&
            error.message === "Classroom is already deactivated"
        ) {
            return res.status(409).json({
                error: error.message
            });
        }

        return res.status(500).json({
            error: "Failed to deactivated classroom"
        });
    }
};
