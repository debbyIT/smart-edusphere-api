import { Gender } from "../../generated/prisma/enums";
import { prisma } from "../lib/prisma";

export const createStudent = (
    schoolId: string,
    admissionNumber: string,
    firstName: string,
    lastName: string,
    dateOfBirth: Date,
    address: string | null,
    gender: Gender | null
) => {
    return prisma.student.create({
        data: {
            schoolId,
            admissionNumber,
            firstName,
            lastName,
            dateOfBirth,
            address,
            gender
        }
    });
};

export const findStudent = (
    schoolId: string,
    admissionNumber: string
) => {
    return prisma.student.findUnique({
        where: {
            schoolId_admissionNumber: {
                schoolId,
                admissionNumber
            }
        },
        select: {
            id: true,
            userId: true,
            schoolId: true,
            admissionNumber: true,
            firstName: true,
            lastName: true,
            dateOfBirth: true,
            address: true,
            gender: true
        }
    });
};

export const findStudentById = (schoolId: string, id: string) => {
    return prisma.student.findFirst(
        {
            where: {
                id,
                schoolId
            }
        }
    );
};

export const findStudentByUserId = (schoolId: string, userId: string) => {
    return prisma.student.findFirst({
        where: {
            schoolId,
            userId
        }
    });
};

export const findStudents = (
    schoolId: string,
    filters: {
        firstName?: string,
        lastName?: string,
        admissionNumber?: string,
        classroomId?: string,
        gender?: Gender
    }
) => {
    return prisma.student.findFirst({
        where: {
            schoolId,
            isActive: true,
            ...(filters.firstName && { firstName: filters.firstName }),
            ...(filters.lastName && { lastName: filters.lastName }),
            ...(filters.admissionNumber && { admissionNumber: filters.admissionNumber }),
            ...(filters.classroomId && { classroomId: filters.classroomId }),
            ...(filters.gender && { gender: filters.gender }),


        }
    });
};

export const findAllStudents = (schoolId: string) => {
    return prisma.student.findMany({
        where: {
            schoolId
        }
    });
};

export const updateStudent = (
    id: string,
    schoolId: string,
    firstName?: string,
    lastName?: string,
    dateOfBirth?: Date,
    gender?: Gender | null,
    address?: string | null
) => {
    return prisma.student.update({
        data: {
            firstName,
            lastName,
            dateOfBirth,
            gender,
            address
        },
        where: {
            id,
            schoolId,
        }
    });
};

export const activateStudent = (id: string, schoolId: string) => {
    return prisma.student.update({
        data: {
            isActive: true
        },
        where: {
            id,
            schoolId
        }
    })
};

export const deactivateStudent = (id: string, schoolId: string) => {
    return prisma.student.update({
        data: {
            isActive: false
        },
        where: {
            id,
            schoolId
        }
    })
};