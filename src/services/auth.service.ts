import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { loginSchema } from "../validators/auth.validator";
import jwt, { SignOptions } from "jsonwebtoken";
import { findActiveMemberships, findActiveMembership } from "../repositories/membership.repository";


type LoginData = z.infer<typeof loginSchema>;

export const loginService = async (data: LoginData, schoolId: string) => {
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

    const memberships = await findActiveMemberships(user.id, schoolId);
    if (memberships.length === 0) {
        throw new Error("No active school membership found");
    }

    //if a user has one membership, just generate a jwt token
    if (memberships.length === 1) {
        const membership = memberships[0];
        const jwtSecret = process.env.JWT_SECRET;

        if (!jwtSecret) {
            throw new Error("JWT_SECRET is not configured");
        }

        const expiresIn: SignOptions["expiresIn"] =
            (process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"]) || "1d";

        const token = jwt.sign(
            {
                sub: user.id, //global user identity
                schoolId: membership.schoolId,
                membershipId: membership.id
            },
            jwtSecret,
            { expiresIn }
        );
        return {
            requiresRoleSelection: false,
            token,
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                mustChangePassword: user.mustChangePassword,
                isActive: user.isActive,
                membership: {
                    id: membership.id,
                    schoolId: membership.schoolId,
                    role: {
                        id: membership.role.id,
                        code: membership.role.code,
                        name: membership.role.name,
                    }
                }
            }
        };
    }

    if (memberships.length > 1) {
        //array of objects
        const availableMembership = memberships.map((membership) => ({
            id: membership.id,
            role: {
                id: membership.role.id,
                code: membership.role.code,
                name: membership.role.name
            }
        }));
        const selectionTokenSecret = process.env.SELECT_ROLE_TOKEN_SECRET;
        if (!selectionTokenSecret) {
            throw new Error("SELECT_ROLE_TOKEN_SECRET is not configured");
        }

        const selectionTokenExpiresIn: SignOptions["expiresIn"] =
            (process.env.SELECT_ROLE_TOKEN_EXPIRES_IN as SignOptions["expiresIn"]) || "5m";

        const selectionToken = jwt.sign(
            {
                sub: user.id,
                schoolId,
                purpose: "membership_selection"
            },
            selectionTokenSecret,
            { expiresIn: selectionTokenExpiresIn }
        );
        return {
            requiresRoleSelection: true,
            selectionToken: selectionToken,
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email
            },
            memberships: availableMembership

        };
    }

    throw new Error("Unable to process login");

};

export const selectMembershipService = async (
    selectionToken: string,
    membershipId: string) => {

    const selectionTokenSecret = process.env.SELECT_ROLE_TOKEN_SECRET;
    if (!selectionTokenSecret) {
        throw new Error("Selection token secret is not configured");
    }

    const decodedToken = jwt.verify(selectionToken, selectionTokenSecret);

    if (
        typeof decodedToken === "string" ||
        typeof decodedToken.sub !== "string" ||
        typeof decodedToken.schoolId !== "string" ||
        decodedToken.purpose !== "membership_selection"
    ) {
        throw new Error("Invalid selection token");
    }

    const userId = decodedToken.sub;
    const schoolId = decodedToken.schoolId;

    const membership = await findActiveMembership(
        userId,
        schoolId,
        membershipId
    );
    if (!membership) {
        throw new Error("Invalid membership selection");
    }

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            fullName: true,
            email: true,
            mustChangePassword: true,
            isActive: true
        }
    });

    if (!user || !user.isActive) {
        throw new Error("User account is inactive");
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new Error("JWT_SECRET is not configured");
    }

    const expiresIn: SignOptions["expiresIn"] =
        (process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"]) || "1d";

    const token = jwt.sign(
        {
            sub: user.id, //global user identity
            schoolId: membership.schoolId,
            membershipId: membership.id
        },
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
            membership: {
                id: membership.id,
                schoolId: membership.schoolId,
                role: {
                    id: membership.role.id,
                    code: membership.role.code,
                    name: membership.role.name
                }

            }
        }
    };
};