import { Request, Response } from "express";
import { loginService, selectMembershipService } from "../services/auth.service";
import { loginSchema, membershipSelectionSchema } from "../validators/auth.validator";
import { z } from "zod";
import jwt from "jsonwebtoken";

export const loginController = async (req: Request, res: Response) => {
    try {
        const validatedData = loginSchema.parse(req.body);
        const schoolId = z.string({
            error: "School is required"
        }).uuid("Invalid school ID").parse(req.body.schoolId);
        const result = await loginService(validatedData, schoolId);

        return res.status(200).json({
            message: "Authentication successful",
            data: result,
        });
    } catch (error) {
        console.error("Error in loginController:", error);

        if (error instanceof z.ZodError) {
            return res.status(400).json({
                error: "Validation failed",
                data: error.issues
            })
        }

        if (error instanceof Error) {
            if (
                error.message === "Invalid email or password"
            ) {
                return res.status(401).json({
                    error: error.message
                })
            }

            if (
                error.message === "User account is inactive" ||
                error.message === "User's school is inactive" ||
                error.message === "No active school membership found"
            ) {
                return res.status(403).json({
                    error: error.message
                })
            }
        }

        return res.status(500).json({
            error: "Internal server error",
        });
    }
};

export const selectMembershipController = async (req: Request, res: Response) => {
    try {
        const validatedData = membershipSelectionSchema.parse(req.body);
        const result = await selectMembershipService(validatedData.selectionToken, validatedData.membershipId);

        return res.status(200).json({
            message: "Membership selection successful",
            data: result,
        });
    } catch (error) {
        console.error("Error in selectMembershipController:", error);

        if (error instanceof z.ZodError) {
            return res.status(400).json({
                error: "Validation failed",
                data: error.issues
            })
        }


        if (error instanceof Error) {
            if (
                error.message === "Invalid request body"
            ) {
                return res.status(400).json({
                    error: error.message
                });
            }

            if (
                error instanceof jwt.TokenExpiredError ||
                error instanceof jwt.JsonWebTokenError
            ) {
                return res.status(401).json({
                    error: "Invalid or expired selection token"
                });
            }

            if (
                error.message === "Invalid selection token"
            ) {
                return res.status(401).json({
                    error: error.message
                });
            }

            if (
                error.message === "Invalid membership selection" ||
                error.message === "User account is inactive"
            ) {
                return res.status(403).json({
                    error: error.message
                });
            }
        }


        return res.status(500).json({
            error: "Internal server error",
        });

    }
};