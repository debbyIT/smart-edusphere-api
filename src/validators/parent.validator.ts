import { z } from "zod";
import { createUserSchema } from "./school.validator";

export const registerParentSchema = createUserSchema.omit({
    password: true
}).extend({
    username: z.string()
        .trim()
        .min(3, "Username must be at least 3 characters")
});