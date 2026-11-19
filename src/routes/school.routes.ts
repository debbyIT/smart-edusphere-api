import { Router } from "express";
import {
    registerSchool, getOneSchool, getSchools,
    updateSchool, activateSchool, deactivateSchool
} from "../controllers/school.controller";

const router = Router();

router.post("/", registerSchool);
router.get("/", getSchools);
router.get("/search", getOneSchool);
router.patch("/:id", updateSchool);
router.patch("/deactivate/:id", deactivateSchool);
router.patch("/activate/:id", activateSchool);

export default router;