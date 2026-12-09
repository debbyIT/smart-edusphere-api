import { Request, Response } from "express";
import {
    activateStudentService, assignStudentService,
    deactivateStudentService, getAllStudentService,
    getStudentByIdService, registerStudentService,
    searchStudentService, updateStudentService
} from "../services/student.service";
import {
    assignStudentSchema, registerStudentSchema,
    searchStudentSchema, updateStudentSchema
} from "../validators/student.validator";
import { z } from "zod";

export const registerStudentController = async (req: Request, res: Response) => {
    try {
        const validatedData = registerStudentSchema.parse(req.body);

        const schoolId = req.user?.schoolId;

        if (!schoolId) {
            return res.status(401).json({
                error: "School context is missing"
            });
        }

        const student = await registerStudentService(validatedData, schoolId);

        return res.status(201).json({
            message: "Student registered successfully",
            data: student
        });

    } catch (error) {
        console.error("Failed to register student: " + error);

        if (error instanceof z.ZodError) {
            return res.status(400).json({
                error: "Validation failed",
                details: error.issues
            })
        }

        if (
            error instanceof Error &&
            error.message === "Student already exists"
        ) {
            return res.status(409).json({
                error: error.message
            });
        }

        return res.status(500).json({
            error: "Failed to register student"
        });
    }
};

export const getAllStudentsController = async (req: Request, res: Response) => {
    try {
        const schoolId = req.user?.schoolId;
        if (!schoolId) {
            return res.status(401).json({
                error: "School context is missing"
            });
        }

        const students = await getAllStudentService(schoolId);

        return res.status(200).json({
            message: "Student retrieved successfully",
            data: students
        })

    } catch (error) {
        console.error("Failed to fetch student details");

        return res.status(500).json({
            error: "Failed to fetch student details"
        });
    }
};

export const getStudentByIdController = async (req: Request, res: Response) => {
    try {
        const schoolId = req.user?.schoolId;
        if (!schoolId) {
            return res.status(401).json({
                error: "School context is missing"
            });
        }
        const { id } = req.params;

        if (typeof id !== "string" || !id.trim()) {
            return res.status(400).json({
                error: "A Valid ID field is missing"
            });
        }
        const student = await getStudentByIdService(schoolId, id);
        return res.status(200).json({
            message: "Student retrieved successfully",
            data: student
        })
    } catch (error) {
        console.error("Failed to fetch student details: " + error);

        if (error instanceof Error &&
            error.message === "Student not found"
        ) {
            return res.status(404).json({
                error: error.message
            });
        }
        return res.status(500).json({
            error: "Failed to fetch student details"
        });
    }
};

export const searchStudentController = async (req: Request, res: Response) => {
    try {

        const schoolId = req.user?.schoolId;
        const validatedData = searchStudentSchema.parse(req.query);
        if (!schoolId) {
            return res.status(401).json({
                error: "School context is missing"
            });
        }

        const student = await searchStudentService(validatedData, schoolId);

        return res.status(200).json({
            message: "Student search completed successfully",
            data: student
        })
    } catch (error) {
        console.error("Failed to find student details: " + error);

        if (error instanceof z.ZodError) {
            return res.status(400).json({
                error: "Validation failed",
                details: error.issues
            });
        }

        return res.status(500).json({
            error: "Failed to find students details"
        });
    }
};
export const updateStudentController = async (req: Request, res: Response) => {
    try {
        const schoolId = req.user?.schoolId;
        const id = req.params.id;

        if (!schoolId) {
            return res.status(401).json({
                error: "School context is missing"
            });
        }

        if (typeof id !== "string" || !id.trim()) {
            return res.status(400).json({
                error: "A Valid ID field is missing"
            });
        }
        const validatedData = updateStudentSchema.parse(req.body);

        const student = await updateStudentService(validatedData, id, schoolId);
        return res.status(200).json({
            message: "Student updated successfully",
            data: student
        })

    } catch (error) {
        console.error("Failed to update student: ", error);

        if (error instanceof z.ZodError) {
            return res.status(400).json({
                error: "Validation failed",
                details: error.issues
            });
        }

        if (
            error instanceof Error &&
            error.message === "Student not found"
        ) {
            return res.status(404).json({
                error: error.message
            });
        }
        return res.status(500).json({
            error: "Failed to update student details"
        })
    }
};
export const deactivateStudentController = async (req: Request, res: Response) => {

    try {
        const id = req.params.id;
        const schoolId = req.user?.schoolId;

        if (typeof id !== "string" || !id.trim()) {
            return res.status(400).json({
                error: "A valid student ID is required"
            });
        }

        if (!schoolId) {
            return res.status(401).json({
                error: "School context is missing"
            });
        }

        const student = await deactivateStudentService(id, schoolId);
        return res.status(200).json({
            message: "Student deactivated successfully",
            data: student
        });
    } catch (error) {
        console.error("Failed to deactivate student: ", error);

        if (
            error instanceof Error &&
            error.message === "Student not found"
        ) {
            return res.status(404).json({
                error: error.message
            });
        }
        if (
            error instanceof Error &&
            error.message === "Student is already deactivated"
        ) {
            return res.status(409).json({
                error: error.message
            });
        }

        return res.status(500).json({
            error: "Failed to deactivate student"
        });
    }
};
export const activateStudentController = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const schoolId = req.user?.schoolId;

        if (typeof id !== "string" || !id.trim()) {
            return res.status(400).json({
                error: "A valid student ID is required"
            });
        }

        if (!schoolId) {
            return res.status(401).json({
                error: "School context is missing"
            });
        }

        const student = await activateStudentService(id, schoolId);
        return res.status(200).json({
            message: "Student activated successfully",
            data: student
        });
    } catch (error) {
        console.error("Failed to activate student: ", error);

        if (
            error instanceof Error &&
            error.message === "Student not found"
        ) {
            return res.status(404).json({
                error: error.message
            });
        }
        if (
            error instanceof Error &&
            error.message === "Student is already activated"
        ) {
            return res.status(409).json({
                error: error.message
            });
        }

        return res.status(500).json({
            error: "Failed to activate student"
        });
    }
};

export const assignStudentController = async (req: Request, res: Response) => {
    try {
        const schoolId = req.user?.schoolId;

        const { studentId } = req.params;


        if (!schoolId) {
            return res.status(401).json({
                error: "School context is missing"
            });
        }

        const validatedData = assignStudentSchema.parse(req.body);

        const classroomId = validatedData.classroomId;

        if (typeof studentId !== "string" || !studentId.trim()) {
            return res.status(400).json({
                error: "A valid student ID is missing"
            });
        }

        if (typeof classroomId !== "string" || !classroomId.trim()) {
            return res.status(400).json({
                error: "A valid classroom ID is missing"
            });
        }


        const student = await assignStudentService(studentId, schoolId, classroomId);

        return res.status(200).json({
            message: "Student was successfully assigned",
            data: {
                
            }
        });

    } catch (error) {

        console.error("Failed to assign student to classroom: ", error);

        if (error instanceof z.ZodError) {
            return res.status(400).json({
                error: "Validation failed",
                details: error.issues
            })
        }

        if (
            error instanceof Error &&
            (
                error.message === "Student not found" ||
                error.message === "Classroom not found"
            )
        ) {
            return res.status(404).json({
                error: error.message
            });
        }

        if (
            error instanceof Error &&
            (
                error.message === "Student is not active" ||
                error.message === "Classroom is not active"
            )
        ) {
            return res.status(400).json({
                error: error.message
            });
        }

        if (
            error instanceof Error &&
            error.message === "Student is already assigned to this classroom"
        ) {
            return res.status(409).json({
                error: error.message
            });
        }


        return res.status(500).json({
            error: "Failed to assign student to classroom"
        });
    }
};