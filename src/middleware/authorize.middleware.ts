// Authorization determines what the user is allowed to do.

import { Request, Response, NextFunction } from "express";

export const authorize = (...allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        //Authentication must run before authorization

        if (!req.user) {
            return res.status(401).json({
                error: "Authentication required"
            });
        }

        const userRole = req.user.role?.code;

        if (!userRole) {
            return res.status(403).json({
                error: "User role not found"
            });
        }

        if (!allowedRoles.includes(userRole)) {
            return res.status(403).json({
                error: "You do not have permission to perform this action"
            });
        }

        next();
    };
};