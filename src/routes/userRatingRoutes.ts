import { Router } from "express";
import {
  createUserRating,
  deleteUserRating,
  getUserRatingById,
  getUserRatings,
  updateUserRating,
} from "../controllers/userRatingController.js";
import { authenticateToken, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", authenticateToken, getUserRatings);
router.get("/:id", authenticateToken, getUserRatingById);
router.post("/", authenticateToken, requireAdmin, createUserRating);
router.put("/:id", authenticateToken, requireAdmin, updateUserRating);
router.delete("/:id", authenticateToken, requireAdmin, deleteUserRating);

export default router;
