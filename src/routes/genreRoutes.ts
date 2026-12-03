import { Router } from "express";
import { createGenre, deleteGenre, getGenreById, getGenres, updateGenre, } from "../controllers/genreController.js";
import { authenticateToken, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getGenres);
router.get("/:id", getGenreById);
router.post("/", authenticateToken, requireAdmin, createGenre);
router.put("/:id", authenticateToken, requireAdmin, updateGenre);
router.delete("/:id", authenticateToken, requireAdmin, deleteGenre);

export default router;