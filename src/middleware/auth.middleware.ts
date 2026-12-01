import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";

//Authentication confirms who the user is
export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    let token: string | undefined;
    let userId: string;

    if (!authHeader) {
        console.error("Missing authorization header");
        return res.status(401).json({
            error: "Authorization token is required"
        });
    }
    if (authHeader.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1];
    }

    if (!token) {
        console.error("No token provided");
        return res.status(401).json({
            error: "Authorization header is required"
        });
    }
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        return res.status(500).json({
            error: "Configuration error. Please reach out to the Admin for support."
        });
    }
    try {

        const decoded = jwt.verify(token, jwtSecret);
        if (typeof decoded !== "object" || decoded === null || typeof decoded.sub !== "string") {
            return res.status(401).json({
                error: "Invalid token payload"
            });
        }
        userId = decoded.sub;
    } catch (error) {
        console.error("Authentication error:", error)
        return res.status(401).json({
            error: "Invalid or expired token"
        });
    }

    //ANother try...catch
    try {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                isActive: true
            }
        });

        if (!user) {
            console.error("User not found");
            return res.status(401).json({
                error: "Unable to verify user"
            });
        }
        if (!user.isActive) {
            console.error("User is not active");
            return res.status(403).json({
                error: "User's account is not active"
            });
        }

        req.user = {
            id: user.id,
            email: user.email
        }

        return next();

    } catch (error) {
        console.error("Authentication database error:", error)
        return res.status(500).json({
            error: "Internal server error"
        });
    }
};