import { Router } from "express";
import {
    registerSchool, getOneSchool, getSchools,
    updateSchool, activateSchool, deactivateSchool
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
router.patch(
    "/deactivate/:id",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    deactivateSchool
);
router.patch("/activate/:id", activateSchool);
router.get(
    "/classrooms",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    getClassroomsBySchoolController
);
export default router;