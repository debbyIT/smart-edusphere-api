import { prisma } from "../lib/prisma";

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
            }
        },
        select: {
            id: true,
            role: true,
            schoolId: true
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
            }
        },
        select: {
            id: true,
            role: true,
            schoolId: true
        }
    })
}
