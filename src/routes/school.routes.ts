import { Router } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

router.post("/", async (req, res) => {
    try {
        const { name, email } = req.body;

        if (!name || typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "School name is required"
            });
        }

        if(typeof email !== "string" || !email.trim()){
            return res.status(400).json({
                error: "School email is required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const emailRegex =  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if(!emailRegex.test(normalizedEmail)){
            return res.status(400).json({
                error: "Please provide a valid email address"
            });
        }

        const isUniqueSchool = await prisma.school.findUnique({
            where:{
                email: normalizedEmail
            }
        });

        if(isUniqueSchool){
            return res.status(400).json({
                error: "This email address is already registered"
            })
        }

        const school = await prisma.school.create({
            data: {
                name: name.trim(),
                email: normalizedEmail
            }
        });

        return res.status(201).json({
            message: "School registered successfully",
            data: school
        });
    } catch (error) {
        console.error("School registration failed:", error);

        //duplicate registration at same time
        if(typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "P2002"){
            return res.status(409).json({
                error: "This email address is already registered"
            });
        }
        return res.status(500).json({
            error: "Failed to register school",
        });
    }

});

export default router;