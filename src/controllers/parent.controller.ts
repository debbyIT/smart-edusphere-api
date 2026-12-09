import { Request, Response } from "express";
import { createUserSchema } from "../validators/school.validator";

export const registerParentController = async (req: Request, res: Response) => {
    try {
        const validatedData = createUserSchema.parse(req.body);

    } catch (error) {
        return res.status(500).json({
            error: "Failed to register parent"
        });
    }
}; 