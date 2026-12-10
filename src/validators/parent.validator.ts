import { z } from "zod";
import { createUserSchema } from "./school.validator";
import { ParentRelationship } from "../../generated/prisma/enums";

export const registerParentSchema = createUserSchema.omit({
    password: true
}).extend({
    username: z.string()
        .trim()
        .min(3, "Username must be at least 3 characters")
});

export const linkParentStudentSchema = z.object({
    parentId: z.string().uuid("Invalid parent ID"),
    studentId: z.string().uuid("Invalid student ID"),
    relation: z.enum(ParentRelationship)
});

export const updateParentSchema = registerParentSchema
    .partial()
    .refine(
        data => Object.keys(data).length > 0,
        "At least one field must be provided"
    );