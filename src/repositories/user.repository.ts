import { Gender } from "../../generated/prisma/enums";
import { prisma } from "../lib/prisma";
import { Prisma } from "../../generated/prisma/client";

export const findUserByEmail = (email: string) => {
    return prisma.user.findUnique({
        where: { email }
    });
};

export const findUserByUsername = (username: string) => {
    return prisma.user.findUnique({
        where: { username }
    });
};

export const createUser = (
    fullName: string,
    email: string,
    username: string | null,
    passwordHash: string,
    address: string | null,
    gender: Gender | null,
    tx?: Prisma.TransactionClient
) => {
    const db = tx ?? prisma
    return db.user.create({
        data: {
            fullName,
            email,
            username,
            passwordHash,
            address,
            gender,
            mustChangePassword: true,
            isActive: true
        }

    });
};

export const findAllUsers = () => {
    return prisma.user.findMany();
};

export const findUserById = (id: string) => {
    return prisma.user.findFirst()
};

export const searchUser = (

) => {
    return prisma.user.findMany({
        where: {

        }
    })
}