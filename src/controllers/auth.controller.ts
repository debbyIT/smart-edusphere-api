import { Request, Response } from "express";
import { loginService } from "../services/auth.service";
import { loginSchema } from "../validators/auth.validator";
import { z } from "zod";

export const loginController = async (req: Request, res: Response) => {
    try {
        const validatedData = loginSchema.parse(req.body);
        const result = await loginService(validatedData);

        return res.status(200).json({
            message: "Login successful",
            data: result,
        });
    } catch (error) {
        console.error("Error in loginController:", error);

        if (error instanceof Error) {
            if (
                error.message === "Invalid email or password"
            ) {
                return res.status(401).json({
                    error: error.message
                })
            }

            if(
                error.message === "User account is inactive" || 
                error.message === "User's school is inactive"
            ){
                return res.status(403).json({
                    error: error.message
                })
            }
        }



        if (error instanceof z.ZodError) {
            return res.status(400).json({
                error: "Validation failed",
                data: error.issues
            })
        }

        return res.status(500).json({
            error: "Internal server error",
        });
    }
};