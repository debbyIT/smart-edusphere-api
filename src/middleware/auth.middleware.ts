import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";

//Authentication confirms who the user is
export const authenticate = async (
    req: Request, res: Response, next: NextFunction) => {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        console.error("Missing authorization header");
        return res.status(401).json({
            error: "Authorization token is required"
        });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            error: "Invalid authorization header"
        });
    }
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        return res.status(500).json({
            error: "Authentication configuration error"
        });
    }

    try {

        const decoded = jwt.verify(token, jwtSecret);
        if (
            typeof decoded !== "object" ||
            decoded === null ||
            typeof decoded.sub !== "string" ||
            typeof decoded.schoolId !== "string" ||
            typeof decoded.membershipId !== "string"
        ) {
            return res.status(401).json({
                error: "Invalid token payload"
            });
        }

        const membership = await prisma.schoolMembership.findFirst({
            where: {
                id: decoded.membershipId,
                userId: decoded.sub,
                schoolId: decoded.schoolId,
                isActive: true,
                user: {
                    isActive: true
                },
                school: {
                    isActive: true
                },
                role: {
                    isActive: true
                }
            },
            select: {
                id: true,
                schoolId: true,
                user: {
                    select: {
                        id: true,
                        email: true
                    }
                },
                role: {
                    select: {
                        id: true,
                        code: true,
                        name: true
                    }
                }
            }
        });

        if (!membership) {
            return res.status(403).json({
                error: "Your account does not have an active membership for this school"
            });
        }

        req.user = {
            id: membership.user.id,
            email: membership.user.email,
            schoolId: membership.schoolId,
            membershipId: membership.id,
            role: {
                id: membership.role.id,
                code: membership.role.code,
                name: membership.role.name
            }
        };

        return next();
    } catch (error) {
        if(error instanceof jwt.JsonWebTokenError){
            return res.status(401).json({
                error: "Invalid or expired token"
            });
        }
        console.error("Authentication error:", error)
        return res.status(500).json({
            error: "Internal server error"
        });
    }
};