import { Router } from "express";
import { activateParentController, deactivateParentController, getParentByIdController, getParentsController, registerParentController, updateParentController } from "../controllers/parent.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorize.middleware";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    registerParentController
);

router.get(
    "/",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    getParentsController
);

router.get(
    "/:id",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    getParentByIdController
);

router.patch(
    "/:id",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    updateParentController
);
router.patch(
    "/deactivate/:id",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    deactivateParentController
);

router.patch(
    "/activate/:id",
    authenticate,
    authorize("SCHOOL_ADMIN"),
    activateParentController
);
export default router;