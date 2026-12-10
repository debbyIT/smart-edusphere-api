import { z } from "zod"
import { registerParentSchema } from "../validators/parent.validator"
import {
    createUser,
    findUserByEmail,
    findUserByUsername
} from "../repositories/user.repository";
import { createMembership } from "../repositories/membership.repository";
import { findRoleByCode } from "../repositories/role.repository";
import { prisma } from "../lib/prisma";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";

export type registerParentInput = z.infer<typeof registerParentSchema>;

export const registerParentService = async (
    data: registerParentInput,
    schoolId: string
) => {
    const existingEmail = await findUserByEmail(data.email);

    if (existingEmail) {
        throw new Error("Email is already registered");
    }

    const existingUsername = await findUserByUsername(data.username);

    if (existingUsername) {
        throw new Error("Username is already taken");
    }

    // Generate a temporary password
    const temporaryPassword = randomBytes(9).toString("base64url");

    const hashedPassword = await bcrypt.hash(temporaryPassword, 12);

    const parent = await prisma.$transaction(async (tx) => {
        const parentRole = await findRoleByCode(tx, schoolId, "PARENT");

        if (!parentRole || !parentRole.isActive) {
            throw new Error("Parent role is unavailable");
        }

        const createdParent = await createUser(
            data.fullName,
            data.email,
            data.username,
            hashedPassword,
            data.address ?? null,
            data.gender ?? null,
            tx
        );

        await createMembership(
            createdParent.id,
            schoolId,
            parentRole.id,
            tx
        );

        return {
            id: createdParent.id,
            fullName: createdParent.fullName,
            email: createdParent.email,
            username: createdParent.username
        };
    });

    return {
        parent,
        temporaryPassword
    };
};