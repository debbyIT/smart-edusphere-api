import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { loginSchema } from "../validators/auth.validator";
import jwt, { SignOptions } from "jsonwebtoken";


type LoginData = z.infer<typeof loginSchema>;

export const loginService = async (data: LoginData) => {
    const { email, password } = data;

    //check if user exists
    const user = await prisma.user.findUnique({
        where: { email }
    });

    if (!user) {
        throw new Error("Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
        throw new Error("Invalid email or password");
    }

    if (!user.isActive) {
        throw new Error("User account is inactive");
    }

    //check school membership
    const memberships = await prisma.schoolMembership.findMany({
        where: {
            userId: user.id,
            isActive: true,
            school: {
                isActive: true
            }
        },
        include: {
            school: {
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            }
        }

    });
    if (memberships.length === 0) {
        throw new Error("No active school membership found");
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new Error("JWT_SECRET is not configured");
    }

    const expiresIn: SignOptions["expiresIn"] =
        (process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"]) || "1d";

    const token = jwt.sign(
        { sub: user.id },
        jwtSecret,
        { expiresIn }
    );
    return {
        token,
        user: {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            mustChangePassword: user.mustChangePassword,
            isActive: user.isActive,
            membership: memberships.map(membership => ({
                role: membership.role,
                school: membership.school
            }))
        }
    };

};