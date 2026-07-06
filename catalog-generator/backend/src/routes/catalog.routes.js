import { Router } from "express";
import catalogController from "../controllers/catalog.controller.js";

const router = Router();

router.post("/", catalogController.createCatalog);

router.get("/", catalogController.getCatalogs);

router.get("/:id", catalogController.getCatalog);

router.put("/:id", catalogController.updateCatalog);

router.delete("/:id", catalogController.deleteCatalog);

router.get("/:id/download", catalogController.downloadCatalog);

export default router;