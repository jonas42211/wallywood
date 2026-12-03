import { Router } from "express";
import { getPosterById, getPosters, createPoster, updatePoster, deletePoster } from "../controllers/postercontroller.js";
import { authenticateToken, requireAdmin } from "../middleware/authMiddleware.js";
const router = Router();

router.get("/", getPosters);
router.get("/:id", getPosterById);
router.post("/", authenticateToken, requireAdmin, createPoster);
router.put("/:id", authenticateToken, requireAdmin, updatePoster);
router.delete("/:id", authenticateToken, requireAdmin, deletePoster);
export default router;