import { z } from "zod";

export const createClassroomSchema = z.object({
    name: z.string().trim().min(2).max(50),
    academicYear: z.string().trim().min(4).max(12)
});

export const findClassroomSchema = z.object({
    name: z.string().trim().min(2).optional(),
    academicYear: z.string().trim().min(4).optional()
}).refine(
    data => data.name || data.academicYear,
    { message: "Provide a classroom name or academic year to search" }
);

export const updateClassroomSchema = createClassroomSchema
    .partial()
    .refine(
        data => Object.keys(data).length > 0,
        { message: "Provide at least one field to update" }
    );