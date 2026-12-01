import { Router } from "express";
import { getPosterById, getPosters } from "../controllers/postercontroller.js";

const router = Router();

router.get("/", getPosters);
router.get("/:id", getPosterById);

export default router;