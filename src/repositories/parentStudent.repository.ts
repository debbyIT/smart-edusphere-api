import { Prisma } from "../../generated/prisma/client";
import { ParentRelationship } from "../../generated/prisma/enums";
import { prisma } from "../lib/prisma";

export const createParentStudentLink = (
    parentId: string,
    studentId: string,
    relation: ParentRelationship
) => {
    return prisma.parentStudent.create({
        data: {
            parentId,
            studentId,
            relation,
            isActive: true
        }
    });
};


export const findParentStudentLink = (
    parentId: string,
    studentId: string
) => {
    return prisma.parentStudent.findUnique({
        where: {
            parentId_studentId: {
                parentId,
                studentId
            }
        }
    });
};

export const deactivateParentStudentLinks = (
    tx: Prisma.TransactionClient,
    parentId: string,
    schoolId: string
) => {
    return tx.parentStudent.updateMany({
        where: {
            parentId,
            isActive: true,
            student: {
                schoolId
            }
        },
        data: {
            isActive: false
        }
    });
};

export const activateParentStudentLinks = (
    tx: Prisma.TransactionClient,
    parentId: string,
    schoolId: string
) => {
    return tx.parentStudent.updateMany({
        where: {
            parentId,
            isActive: false,
            student: {
                schoolId
            }
        },
        data: {
            isActive: true
        }
    });
};