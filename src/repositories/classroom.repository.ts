import { prisma } from "../lib/prisma";

export const createClassroom = (
    schoolId: string,
    name: string,
    academicYear: string
) => {
    return prisma.classroom.create({
        data: {
            schoolId,
            name,
            academicYear
        },
        select: {
            id: true,
            schoolId: true,
            name: true,
            academicYear: true,
            isActive: true,
            createdAt: true,
        }
    });
};
export const searchClassrooms = (
    schoolId: string,
    filters: {
        name?: string;
        academicYear?: string;
    }) => {
    return prisma.classroom.findMany({
        where: {
            schoolId,
            isActive: true,
            ...(filters.name && { name: filters.name }),
            ...(filters.academicYear && {
                academicYear: filters.academicYear
            })
        },
        select: {
            id: true,
            name: true,
            academicYear: true,
            isActive: true,
            createdAt: true
        }
    });
};
export const findClassroomByNameAndAcademicYear = (
    schoolId: string,
    name: string,
    academicYear: string
) => {
    return prisma.classroom.findUnique({
        where: {
            schoolId_name_academicYear: {
                schoolId,
                name,
                academicYear
            }
        }
    });
};


export const findClassroomById = (id: string, schoolId: string) => {
    return prisma.classroom.findFirst({
        where: {
            id,
            schoolId
        }
    });
};

export const findClassroomsBySchoolId = (
    schoolId: string
) => {
    return prisma.classroom.findMany({
        where: {
            schoolId
        },
        orderBy: {
            createdAt: "desc",
        },
        select: {
            id: true,
            name: true,
            academicYear: true,
            isActive: true,
            createdAt: true
        }
    });
};

export const findAllClassrooms = () => {
    return prisma.classroom.findMany({
        orderBy: {
            createdAt: "desc",
            isActive: "desc"
        },
        select: {
            id: true,
            name: true,
            academicYear: true,
            isActive: true,
            createdAt: true
        }
    });
};

export const updateClassroom = (
    id: string,
    schoolId: string,
    data: {
        name?: string,
        academicYear?: string
    }
) => {
    return prisma.classroom.update({
        where: {
            id_schoolId: {
                id,
                schoolId
            }
        },
        data
    });
};
export const activateClassroom = (id: string, schoolId: string) => {
    return prisma.classroom.update({
        where: {
            id_schoolId: {
                id,
                schoolId
            }
        },
        data: {
            isActive: true
        }
    });
};

export const deactivateClassroom = (id: string, schoolId: string) => {
    return prisma.classroom.update({
        where: {
            id_schoolId: {
                id,
                schoolId
            }
        },
        data: {
            isActive: false
        }
    });
};
