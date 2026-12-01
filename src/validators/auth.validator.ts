import { z } from "zod";
export const loginSchema = z.object({
    email: z.string()
        .trim()
        .toLowerCase()
        .email("Please provide a valid email address"),
    password: z.string()
        .min(8, "Password must be at least 8 characters")
        .refine(value => value.trim().length > 0, {
            message: "Password cannot be empty"
        })
});

export const membershipSelectionSchema = z.object({
    selectionToken: z.string()
        .trim()
        .nonempty("Token is required"),
    membershipId: z.string()
        .uuid("Invalid membership ID")
});