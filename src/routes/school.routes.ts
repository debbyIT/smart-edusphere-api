import { Router } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

router.post("/", async (req, res) => {
    try {
        const { name, email } = req.body;

        if (!name || typeof name !== "string" || !name.trim()) {
            res.status(400).json({
                message: "School name is required"
            });
            return;
        }

        const school = await prisma.school.create({
            data: {
                name: name.trim(),
                email: email || null
            }
        });

        res.status(201).json({
            message: "School registered successfully",
            data: school
        });
    } catch (error) {
        console.error("School registration failed:", error);
        res.status(500).json({
            message: "Failed to register school",
        });
    }

});

export default router;