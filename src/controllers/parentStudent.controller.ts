
import { Request, Response } from "express";
import { linkParentStudentSchema } from "../validators/parent.validator";
import { linkParentToStudentService } from "../services/parentStudent.service";

export const linkParentToStudentController = async (
    req: Request,
    res: Response
) => {
    try {
        const schoolId = req.user?.schoolId;
        const { studentId } = req.params;

        if (!schoolId) {
            return res.status(401).json({
                message: "School context is missing"
            });
        }


        if (typeof studentId !== "string" || !studentId.trim()) {
            return res.status(400).json({
                message: "Student ID is required"
            });
        }

        const validation = linkParentStudentSchema.safeParse({
            ...req.body,
            studentId
        });

        if (!validation.success) {
            return res.status(400).json({
                message: "Validation failed",
                errors: validation.error.flatten()
            });
        }

        const { parentId, relation } = validation.data;

        const result = await linkParentToStudentService(
            parentId,
            studentId,
            relation,
            schoolId
        );

        return res.status(201).json({
            message: "Parent successfully linked to student",
            data: result
        });

    } catch (error) {
        if (error instanceof Error) {
            if (
                error.message === "Parent not found in this school" ||
                error.message === "Student not found in this school"
            ) {
                return res.status(404).json({
                    message: error.message
                });
            }

            if (error.message === "Parent is already linked to this student") {
                return res.status(409).json({
                    message: error.message
                });
            }
        }

        return res.status(500).json({
            message: "An error occurred while linking parent to student"
        });
    }
};
