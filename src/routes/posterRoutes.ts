import { Router } from "express";
import { getPosterById, getPosters, createPoster } from "../controllers/postercontroller.js";
import { authenticateToken, requireAdmin } from "../middleware/authMiddleware.js";
const router = Router();

router.get("/", getPosters);
router.get("/:id", getPosterById);
router.post("/", authenticateToken, requireAdmin, createPoster);
export default router;