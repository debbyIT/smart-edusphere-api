import { z } from "zod";
import { Gender } from "../../generated/prisma/enums";


export const registerStudentSchema = z.object({
    firstName: z.string()
        .trim()
        .min(1, "First name is required"),

    lastName: z.string()
        .trim()
        .min(1, "Last name is required"),

    admissionNumber: z.string()
        .min(1, "Admission number is required"),

    address: z.string()
        .trim(),


    dateOfBirth: z.coerce.date(),

    gender: z.enum(["MALE", "FEMALE"])
});

export const searchStudentSchema = z.object({
    firstName: z.string().
        trim().
        min(2).
        optional(),

    lastName: z.string().
        trim().
        min(2).
        optional(),

    admissionNumber: z.string().
        trim().
        min(2).
        optional(),

    classroomId: z.string().
        trim().
        min(2).
        optional(),

    gender: z.enum(Gender)
        .optional(),
}).refine(
    data => data.firstName ||
        data.lastName ||
        data.admissionNumber ||
        data.classroomId ||
        data.gender,
    { message: "Please provide any student details to search with" }
);

export const updateStudentSchema = z.object({
    firstName: z.string().
        trim().
        min(2).
        optional()
        .nullable(),

    lastName: z.string().
        trim().
        min(2).
        optional()
        .nullable(),

    gender: z.enum(Gender)
        .optional()
        .nullable(),

    address: z.string()
        .trim()
        .optional()
        .nullable(),

    dateOfBirth: z.coerce.date()
        .optional()
        .nullable()

}).refine(
    data => data.firstName ||
        data.lastName ||
        data.address ||
        data.dateOfBirth ||
        data.gender,
    { message: "Please provide any student details to search with" }
);

export const assignStudentSchema = z.object({
    classroomId: z.string().
        uuid("Invalid classroom ID")
});