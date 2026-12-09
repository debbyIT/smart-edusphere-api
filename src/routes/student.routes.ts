import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorize.middleware";
import {
    activateStudentController, assignStudentController, deactivateStudentController,
    getAllStudentsController, getStudentByIdController, registerStudentController,
    searchStudentController, updateStudentController
} from "../controllers/student.controller";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    registerStudentController
);

router.get(
    "/",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    getAllStudentsController
);

router.get(
    "/search",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    searchStudentController
);

router.get(
    "/:id",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    getStudentByIdController
);

router.patch(
    "/update/:id",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    updateStudentController
);

router.patch(
    "/activate/:id",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    activateStudentController
);

router.patch(
    "/deactivate/:id",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    deactivateStudentController
);

router.patch(
    "/:studentId/assign-classroom",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    assignStudentController
);

export default router;