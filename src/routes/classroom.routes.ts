import {
    activateClassroomController,
    createClassroomController,
    getClassroomByIdController,
    updateClassroomController,
    deactivateClassroomController,
    searchClassroomByNameAcademicYearController,
    getClassroomsBySchoolController
} from "../controllers/classroom.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorize.middleware";
import { Router } from "express";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    createClassroomController
);

router.get(
    "/",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    getClassroomsBySchoolController
);
router.get(
    "/search",
    authenticate,
    authorize("SCHOOL_ADMIN", "TEACHER", "STUDENT"),
    searchClassroomByNameAcademicYearController
);

router.get(
    "/:id",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    getClassroomByIdController
);

router.patch(
    "/update/:id",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    updateClassroomController
);

router.patch(
    "/activate/:id",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    activateClassroomController
);

router.patch(
    "/deactivate/:id",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    deactivateClassroomController
);

export default router;