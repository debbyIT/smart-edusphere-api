import { z } from "zod";
export const createMembershipSchema = z.object({
    userId: z.string()
        .uuid("Invalid user ID"),
    role: z.enum(
        ["SCHOOL_ADMIN", "TEACHER", "STUDENT", "PARENT", "ACCOUNTANT"],
        {
            error: () => ({
                message: "Invalid membership role"
            })
        }
    )

});
