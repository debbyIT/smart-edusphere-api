import { Router } from "express";
import { registerParentController } from "../controllers/parent.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorize.middleware";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    registerParentController
);

export default router;