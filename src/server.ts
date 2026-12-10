import "dotenv/config";
import { prisma } from "./lib/prisma";
import express from "express";
import schoolRoutes from "./routes/school.routes";
import authRoutes from "./routes/auth.routes";
import classroomRoutes from "./routes/classroom.routes";
import studentRoutes from "./routes/student.routes";
import parentRoutes from "./routes/parent.routes";
import parentStudentRoutes from "./routes/parentStudent.routes";

const app = express();
const port = Number(process.env.PORT) || 3000;;

app.use(express.json());

app.use("/parent-students", parentStudentRoutes);
app.use("/parents", parentRoutes);
app.use("/students", studentRoutes);
app.use("/classrooms", classroomRoutes);
app.use("/schools", schoolRoutes);
app.use("/auth", authRoutes)

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        message: "Smart Edusphere API is running"
    });
});

app.get("/db-health", async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        res.status(200).json({
            status: "ok",
            message: "Database connection successful"
        });
    } catch (error) {
        console.error("Database connection failed:", error);

        res.status(500).json({
            status: "error",
            message: "Database connection failed"
        });
    }
});


app.listen(port, "0.0.0.0", () => {
    console.log(`Server is running on http://localhost:${port}`);
});