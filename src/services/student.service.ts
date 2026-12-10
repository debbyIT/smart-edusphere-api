import { z } from "zod";

import { assignStudentSchema, registerStudentSchema, searchStudentSchema, updateStudentSchema } from "../validators/student.validator";
import { activateStudent, assignStudent, createStudent, deactivateStudent, findActiveStudentById, findAllStudents, findStudent, findStudentById, findStudentByUserId, findStudents, updateStudent } from "../repositories/student.repository";
import { findClassroomById } from "../repositories/classroom.repository";


export type registerStudentInput = z.infer<typeof registerStudentSchema>;
export type searchStudentInput = z.infer<typeof searchStudentSchema>;
export type updateStudentInput = z.infer<typeof updateStudentSchema>;

export const registerStudentService = async (
    data: registerStudentInput,
    schoolId: string
) => {
    const { admissionNumber } = data;
    const existingStudent = await findStudent(schoolId, admissionNumber);

    if (existingStudent) {
        throw new Error("Student already exists");
    }

    return await createStudent(
        schoolId,
        admissionNumber,
        data.firstName,
        data.lastName,
        data.dateOfBirth,
        data.address ?? null,
        data.gender ?? null
    );

};

export const searchStudentService = async (data: searchStudentInput, schoolId: string) => {

    const validatedData = {
        firstName: data.firstName,
        lastName: data.lastName,
        gender: data.gender,
        admissionNumber: data.admissionNumber,
        classroomId: data.classroomId
    }
    return await findStudents(schoolId, validatedData);
};

export const getStudentByIdService = async (schoolId: string, id: string) => {
    const student = await findStudentById(schoolId, id);
    if (!student) {
        throw new Error("Student not found");
    }
    return student;
};

export const getAllStudentService = async (schoolId: string) => {
    return findAllStudents(schoolId);
};

export const updateStudentService = async (
    data: updateStudentInput,
    id: string,
    schoolId: string,
) => {
    const existingStudent = await findActiveStudentById(schoolId, id);
    if (!existingStudent) {
        throw new Error("Student not found");
    }

    const newFirstName = data.firstName ?? existingStudent.firstName;
    const newLastName = data.lastName ?? existingStudent.lastName;
    const newGender = data.gender ?? existingStudent.gender;
    const newDateOfBirth = data.dateOfBirth ?? existingStudent.dateOfBirth;
    const newAddress = data.address ?? existingStudent.address;


    return await updateStudent(
        id,
        schoolId,
        newFirstName,
        newLastName,
        newDateOfBirth,
        newGender,
        newAddress
    );
};

export const activateStudentService = async (id: string, schoolId: string) => {

    const existingStudent = await findStudentById(schoolId, id);

    if (!existingStudent) {
        throw new Error("Student not found");
    }

    if (existingStudent.isActive) {
        throw new Error("Student is already activated");
    }

    return await activateStudent(id, schoolId);
};

export const deactivateStudentService = async (id: string, schoolId: string) => {

    const existingStudent = await findStudentById(schoolId, id);

    if (!existingStudent) {
        throw new Error("Student not found");
    }

    if (!existingStudent.isActive) {
        throw new Error("Student is already deactivated");
    }

    return await deactivateStudent(id, schoolId);
};

export const assignStudentService = async (id: string, schoolId: string, classroomId: string) => {
    const student = await findStudentById(schoolId, id);
    if (!student) {
        throw new Error("Student not found");
    }

    const classroom = await findClassroomById(classroomId, schoolId);
    if (!classroom) {
        throw new Error("Classroom not found");
    }

    if (student.classroomId === classroomId) {
        throw new Error("Student is already assigned to this classroom");
    }

    if (!student.isActive) {
        throw new Error("Student is not active");
    }

    if (!classroom.isActive) {
        throw new Error("Classroom is not active");
    }

    return await assignStudent(id, schoolId, classroomId);
};

