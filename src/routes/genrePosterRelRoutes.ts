import { Router } from "express";
import {
  createGenrePosterRel,
  deleteGenrePosterRel,
  getGenrePosterRelByIds,
  getGenrePosterRels,
  updateGenrePosterRel,
} from "../controllers/genrePosterRelController.js";
import { authenticateToken, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getGenrePosterRels);
router.get("/:genreId/:posterId", getGenrePosterRelByIds);
router.post("/", authenticateToken, requireAdmin, createGenrePosterRel);
router.put("/:genreId/:posterId", authenticateToken, requireAdmin, updateGenrePosterRel);
router.delete("/:genreId/:posterId", authenticateToken, requireAdmin, deleteGenrePosterRel);

export default router;
