import { Request, Response } from "express";
import { registerParentSchema } from "../validators/parent.validator";
import { registerParentService } from "../services/parent.service";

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