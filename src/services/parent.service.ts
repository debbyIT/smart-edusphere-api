import { z } from "zod"
import { registerParentSchema, updateParentSchema } from "../validators/parent.validator"
import {
    createUser,
    findParentById,
    findParentsBySchool,
    findUserByEmail,
    findUserByUsername,
    updateParent
} from "../repositories/user.repository";
import { activateParentMembership, createMembership, deactivateParentMembership } from "../repositories/membership.repository";
import { findRoleByCode } from "../repositories/role.repository";
import { prisma } from "../lib/prisma";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { activateParentStudentLinks, deactivateParentStudentLinks } from "../repositories/parentStudent.repository";

export type registerParentInput = z.infer<typeof registerParentSchema>;
export type updateParentInput = z.infer<typeof updateParentSchema>;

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

export const getParentsBySchoolService = async (schoolId: string) => {
    return findParentsBySchool(schoolId);
};

export const getParentByIdService = async (
    schoolId: string,
    parentId: string
) => {
    const parent = await findParentById(schoolId, parentId);

    if (!parent) {
        throw new Error("Parent not found");
    }

    return parent;
};

export const updateParentService = async (
    schoolId: string,
    parentId: string,
    data: updateParentInput
) => {
    const result = await updateParent(schoolId, parentId, data);

    if (result.count === 0) {
        throw new Error("Parent not found");
    }

    return findParentById(schoolId, parentId);
};

export const deactivateParentService = async (
    schoolId: string,
    parentId: string
) => {
    return prisma.$transaction(async (tx) => {
        const result = await deactivateParentMembership(
            tx,
            schoolId,
            parentId
        );

        if (result.count === 0) {
            throw new Error("Parent not found or already deactivated");
        }

        await deactivateParentStudentLinks(
            tx,
            parentId,
            schoolId
        );

        return {
            message: "Parent deactivated successfully"
        };
    });
};

export const activateParentService = async (
    schoolId: string,
    parentId: string
) => {
    return prisma.$transaction(async (tx) => {
        const result = await activateParentMembership(
            tx,
            schoolId,
            parentId
        );

        if (result.count === 0) {
            throw new Error("Parent not found or already activated");
        }

        await activateParentStudentLinks(
            tx,
            parentId,
            schoolId
        );

        return {
            message: "Parent activated successfully"
        };
    });
};