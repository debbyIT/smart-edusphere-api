import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { registerSchoolSchema } from "../validators/school.validator";

type RegisterSchoolInput = z.infer<typeof registerSchoolSchema>;

export const registerSchoolService = async (data: RegisterSchoolInput) => {
    const { school, admin } = data;

    //Check duplicate school email
    const existingSchool = await prisma.school.findUnique({
        where: { email: school.email }
    });

    if (existingSchool) {
        throw new Error("School email is already registered");
    }

    //check duplicate school admin email
    const existingAdmin = await prisma.user.findUnique({
        where: { email: admin.email }
    });

    if (existingAdmin) {
        throw new Error("Admin email is already registered");
    }

    //Hash password
    const hashedPassword = await bcrypt.hash(admin.password, 12);

    //Create school,admin and membership together
    return await prisma.$transaction(async (tx) => {

        // Create the school
        const createdSchool = await tx.school.create({
            data: school
        });

        //Create the admin user and associate with the school
        const createdAdmin = await tx.user.create({
            data: {
                fullName: admin.fullName,
                email: admin.email,
                gender: admin.gender,
                address: admin.address ?? null,
                passwordHash: hashedPassword, // Ensure you hash the password before storing it
                mustChangePassword: true,
            },
            select: { //specify the fields to return
                id: true,
                fullName: true,
                email: true,
                createdAt: true,
            }
        });

        const membership = await tx.schoolMembership.create({
            data: {
                schoolId: createdSchool.id,
                userId: createdAdmin.id,
                role: "SCHOOL_ADMIN",
            }

        });

        return {
            school: createdSchool,
            admin: createdAdmin,
            membership
        };

    });
};


