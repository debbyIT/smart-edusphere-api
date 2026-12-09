import { Prisma } from "../../generated/prisma/client";

export const createDefaultRoles = async (
    tx: Prisma.TransactionClient,
    schoolId: string
) => {
    return tx.role.createMany({
        data: [
            {
                schoolId,
                code: "SCHOOL_ADMIN",
                name: "School Administrator",
                isSystem: true
            },
            {
                schoolId,
                code: "TEACHER",
                name: "Teacher",
                isSystem: true
            },
            {
                schoolId,
                code: "STUDENT",
                name: "Student",
                isSystem: true
            },
            {
                schoolId,
                code: "PARENT",
                name: "Parent",
                isSystem: true
            },
            {
                schoolId,
                code: "ACCOUNTANT",
                name: "Accountant",
                isSystem: true
            }
        ]
    });
};

export const findRoleByCode = (
    tx: Prisma.TransactionClient,
    schoolId: string,
    code: string
) => {
    return tx.role.findUnique({
        where: {
            schoolId_code: {
                schoolId,
                code
            }
        }
    });
};