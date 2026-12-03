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

        //create default roles for the school
        const defaultRoles = await tx.role.createMany({
            data: [
                {
                    schoolId: createdSchool.id,
                    code: "SCHOOL_ADMIN",
                    name: "School Administrator",
                    isSystem: true
                },
                {
                    schoolId: createdSchool.id,
                    code: "TEACHER",
                    name: "Teacher",
                    isSystem: true
                },
                {
                    schoolId: createdSchool.id,
                    code: "STUDENT",
                    name: "Student",
                    isSystem: true
                },
                {
                    schoolId: createdSchool.id,
                    code: "PARENT",
                    name: "Parent",
                    isSystem: true
                },
                {
                    schoolId: createdSchool.id,
                    code: "ACCOUNTANT",
                    name: "Accountant",
                    isSystem: true
                },
            ],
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

        const adminRole = await tx.role.findUnique({
            where: {
                schoolId_code: {
                    schoolId: createdSchool.id,
                    code: "SCHOOL_ADMIN"
                },
            },
        });

        if (!adminRole) {
            throw new Error("Default school administrator role was not created");
        }

        //creating the school membership for the admin user
        const membership = await tx.schoolMembership.create({
            data: {
                schoolId: createdSchool.id,
                userId: createdAdmin.id,
                roleId: adminRole.id,
            }

        });

        return {
            school: createdSchool,
            admin: createdAdmin,
            membership
        };

    });
};


