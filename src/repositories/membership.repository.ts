import { prisma } from "../lib/prisma";
import { Prisma } from "../../generated/prisma/client";

export const findActiveMemberships = (
    userId: string,
    schoolId: string
) => {
    return prisma.schoolMembership.findMany({
        where: {
            userId,
            schoolId,
            isActive: true,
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
            role: {
                select: {
                    id: true,
                    code: true,
                    name: true,
                    isSystem: true
                }
            }
        }
    });
};

export const findActiveMembership = (
    userId: string,
    schoolId: string,
    membershipId: string
) => {
    return prisma.schoolMembership.findFirst({
        where: {
            id: membershipId,
            userId,
            schoolId,
            isActive: true,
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
            role: {
                select: {
                    id: true,
                    code: true,
                    name: true,
                    isSystem: true
                }
            }
        }
    })
};

export const createMembership = (
    userId: string,
    schoolId: string,
    roleId: string,
    tx: Prisma.TransactionClient
) => {

    return tx.schoolMembership.create({
        data: {
            userId,
            schoolId,
            roleId,
            isActive: true
        },
        select: {
            id: true,
            userId: true,
            schoolId: true,
            roleId: true,
            isActive: true,
            createdAt: true,
        }

    });

};