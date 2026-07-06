import { Router } from "express";
import presetController from "../controllers/preset.controller.js";

const router = Router();

router.get("/", presetController.getPresets);

export default router;