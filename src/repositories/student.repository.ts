import { Gender, ParentRelationship } from "../../generated/prisma/enums";
import { prisma } from "../lib/prisma";

export const createStudent = (
    schoolId: string,
    admissionNumber: string,
    firstName: string,
    lastName: string,
    dateOfBirth: Date | null,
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
            gender,
            isActive: true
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
        },


    });
};

export const findStudentById = (schoolId: string, id: string) => {
    return prisma.student.findFirst(
        {
            where: {
                id,
                schoolId,
            },
            include: {
                school: {
                    select: {
                        id: true,
                        name: true
                    }
                },
                classroom: {
                    select: {
                        id: true,
                        name: true,
                        academicYear: true
                    }
                }
            }
        }
    );
};

export const findActiveStudentById = (schoolId: string, id: string) => {
    return prisma.student.findFirst(
        {
            where: {
                id,
                schoolId,
                isActive: true
            },
            include: {
                school: {
                    select: {
                        id: true,
                        name: true
                    }
                },
                classroom: {
                    select: {
                        id: true,
                        name: true,
                        academicYear: true
                    }
                }
            }
        }
    );
};

export const findStudentByUserId = (schoolId: string, userId: string) => {
    return prisma.student.findFirst({
        where: {
            schoolId,
            userId
        },
        include: {
            school: {
                select: {
                    id: true,
                    name: true
                }
            },
            classroom: {
                select: {
                    id: true,
                    name: true,
                    academicYear: true
                }
            }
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
    return prisma.student.findMany({
        where: {
            schoolId,
            isActive: true,
            ...(filters.firstName && { firstName: filters.firstName }),
            ...(filters.lastName && { lastName: filters.lastName }),
            ...(filters.admissionNumber && { admissionNumber: filters.admissionNumber }),
            ...(filters.classroomId && { classroomId: filters.classroomId }),
            ...(filters.gender && { gender: filters.gender }),


        },
        include: {
            school: {
                select: {
                    id: true,
                    name: true
                }
            },
            classroom: {
                select: {
                    id: true,
                    name: true,
                    academicYear: true
                }
            }
        }
    });
};

export const findAllStudents = (schoolId: string) => {
    return prisma.student.findMany({
        where: {
            schoolId
        },
        include: {
            school: {
                select: {
                    id: true,
                    name: true
                }
            },
            classroom: {
                select: {
                    id: true,
                    name: true,
                    academicYear: true
                }
            }
        }
    });
};

export const updateStudent = (
    id: string,
    schoolId: string,
    firstName?: string,
    lastName?: string,
    dateOfBirth?: Date | null,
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
        },
        include: {
            school: {
                select: {
                    id: true,
                    name: true
                }
            },
            classroom: {
                select: {
                    id: true,
                    name: true,
                    academicYear: true
                }
            }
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
        },
        include: {
            school: {
                select: {
                    id: true,
                    name: true
                }
            },
            classroom: {
                select: {
                    id: true,
                    name: true,
                    academicYear: true
                }
            }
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
        },
        include: {
            school: {
                select: {
                    id: true,
                    name: true
                }
            },
            classroom: {
                select: {
                    id: true,
                    name: true,
                    academicYear: true
                }
            }
        }
    });
};

export const assignStudent = (id: string, schoolId: string, classroomId: string) => {
    return prisma.student.update({
        data: {
            classroomId
        },
        where: {
            id,
            schoolId
        },
        include: {
            school: {
                select: {
                    id: true,
                    name: true
                }
            },
            classroom: {
                select: {
                    id: true,
                    name: true,
                    academicYear: true
                }
            }
        }
    });
};

