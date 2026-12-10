import { Gender } from "../../generated/prisma/enums";
import { prisma } from "../lib/prisma";
import { Prisma } from "../../generated/prisma/client";

export const findUserByEmail = (email: string) => {
    return prisma.user.findUnique({
        where: { email }
    });
};

export const findUserByUsername = (username: string) => {
    return prisma.user.findUnique({
        where: { username }
    });
};

export const createUser = (
    fullName: string,
    email: string,
    username: string | null,
    passwordHash: string,
    address: string | null,
    gender: Gender | null,
    tx?: Prisma.TransactionClient
) => {
    const db = tx ?? prisma
    return db.user.create({
        data: {
            fullName,
            email,
            username,
            passwordHash,
            address,
            gender,
            mustChangePassword: true,
            isActive: true
        }

    });
};

export const findAllUsers = () => {
    return prisma.user.findMany();
};

export const findUserById = (id: string) => {
    return prisma.user.findFirst()
};

export const findParentsBySchool = (schoolId: string) => {
    return prisma.user.findMany({
        where: {
            memberships: {
                some: {
                    schoolId,
                    isActive: true,
                    role: {
                        code: "PARENT",
                        isActive: true
                    }
                }
            }
        },
        select: {
            id: true,
            fullName: true,
            email: true,
            username: true,
            address: true,
            gender: true,
            isActive: true,
            createdAt: true
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};

export const findParentById = (schoolId: string, parentId: string) => {
    return prisma.user.findFirst({
        where: {
            id: parentId,
            isActive: true,
            memberships: {
                some: {
                    schoolId,
                    isActive: true,
                    role: {
                        code: "PARENT",
                        isActive: true
                    }
                }
            }
        },
        select: {
            id: true,
            fullName: true,
            email: true,
            username: true,
            address: true,
            gender: true,
            isActive: true,
            createdAt: true
        }
    });
};

export const updateParent = (
    schoolId: string,
    parentId: string,
    data: {
        fullName?: string;
        email?: string;
        username?: string;
        address?: string;
        gender?: Gender;
    }
) => {
    return prisma.user.updateMany({
        where: {
            id: parentId,
            isActive: true,
            memberships: {
                some: {
                    schoolId,
                    isActive: true,
                    role: {
                        code: "PARENT",
                        isActive: true
                    }
                }
            }
        },
        data
    });
};