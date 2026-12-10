import { Router } from "express";
import {
    registerSchool, 
    getOneSchool, 
    getSchools,
    updateSchool
} from "../controllers/school.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorize.middleware";
import { getClassroomsBySchoolController } from "../controllers/classroom.controller";

const router = Router();

router.post("/", registerSchool);
router.get("/", getSchools);
router.get("/search", getOneSchool);
router.patch(
    "/:id",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    updateSchool
);

export default router;