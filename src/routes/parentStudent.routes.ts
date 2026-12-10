import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorize.middleware";
import { linkParentToStudentController } from "../controllers/parentStudent.controller";

const router = Router();

router.post(
    "/:studentId/link",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    linkParentToStudentController
);

export default router;