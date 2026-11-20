import { z } from "zod";

//Reusable email validation
const emailSchema = z.string()
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address");

//school validation
export const schoolSchema = z.object({
    name: z.string()
        .trim()
        .min(1, "School name is required"),

    email: emailSchema,

    address: z.string()
        .trim()
        .min(1, "School address is required")
});

//Admin validation
export const adminSchema = z.object({
    fullName: z.string()
        .trim()
        .min(1, "Admin full name is required"),

    email: emailSchema,
    password: z.string()
        .min(8, "Password must be at least 8 characters")
        .refine(value => value.trim().length > 0, {
            message: "Password cannot be empty"
        }),
    address: z.string()
        .trim()
        .optional()
        .nullable(),

    gender: z.enum(["MALE", "FEMALE"])
        .optional()
        .nullable(),
});

//Complete registration validation
export const registerSchoolSchema = z.object({
    school: schoolSchema,
    admin: adminSchema
});