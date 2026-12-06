import { z } from "zod";
import {
    createClassroomSchema,
    findClassroomSchema,
    updateClassroomSchema
} from "../validators/classroom.validator";
import {
    createClassroom,
    searchClassrooms,
    findClassroomByNameAndAcademicYear,
    findClassroomsBySchoolId,
    findAllClassrooms,
    findClassroomById,
    updateClassroom,
    activateClassroom,
    deactivateClassroom,
} from "../repositories/classroom.repository";

export type CreateClassroomInput = z.infer<typeof createClassroomSchema>;
export type FindClassroomInput = z.infer<typeof findClassroomSchema>;
export type UpdateClassroomInput = z.infer<typeof updateClassroomSchema>;

export const createClassroomService = async (
    data: CreateClassroomInput,
    schoolId: string
) => {
    const existingClassroom = await findClassroomByNameAndAcademicYear(
        schoolId,
        data.name,
        data.academicYear
    );

    if (existingClassroom) {
        throw new Error("Classroom already exists for this academic year");
    }

    return createClassroom(
        schoolId,
        data.name,
        data.academicYear
    );
};

export const getClassroomByNameAndAcademicYearService = async (data: FindClassroomInput, schoolId: string) => {

    return searchClassrooms(
        schoolId,
        data
    );

};

export const getClassroomsBySchoolService = async (schoolId: string) => {
    return findClassroomsBySchoolId(schoolId);
};

export const getAllClassroomsService = async () => {
    return findAllClassrooms();
};

export const getClassroomByIdService = async (id: string, schoolId: string) => {
    const classroom = await findClassroomById(id, schoolId);

    if (!classroom) {
        throw new Error("Classroom not found");
    }

    return classroom;
};

export const updateClassroomService = async (id: string, schoolId: string, data: UpdateClassroomInput) => {
    const classroom = await findClassroomById(id, schoolId);

    if (!classroom) {
        throw new Error("Classroom not found");
    }

    const newName = data.name ?? classroom.name;
    const newAcademicYear = data.academicYear ?? classroom.academicYear;

    const existingClassroom = await findClassroomByNameAndAcademicYear(
        schoolId,
        newName,
        newAcademicYear
    );

    if (existingClassroom && existingClassroom.id !== id) {
        throw new Error("Classroom already exists for this academic year");
    }

    return updateClassroom(id, schoolId, data)
};

export const activateClassroomService = async (id: string, schoolId: string) => {
    const classroom = await findClassroomById(id, schoolId);

    // If already active, prevent activation
    if (!classroom) {
        throw new Error("Classroom not found");
    }
    if (classroom.isActive) {
        throw new Error("Classroom is already activated");
    }

    return activateClassroom(id, schoolId);
};

export const deactivateClassroomService = async (id: string, schoolId: string) => {
    const classroom = await findClassroomById(id, schoolId);

    // If already inactive, prevent deactivation
    if (!classroom) {
        throw new Error("Classroom not found");
    }
    if (!classroom.isActive) {
        throw new Error("Classroom is already deactivated");
    }

    return deactivateClassroom(id, schoolId);

};