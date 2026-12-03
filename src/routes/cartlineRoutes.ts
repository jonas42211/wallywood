import { Router } from "express";
import {
  createCartline,
  deleteCartline,
  getCartlineById,
  getCartlines,
  updateCartline,
} from "../controllers/cartlineController.js";
import { authenticateToken, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", authenticateToken, getCartlines);
router.get("/:id", authenticateToken, getCartlineById);
router.post("/", authenticateToken, requireAdmin, createCartline);
router.put("/:id", authenticateToken, requireAdmin, updateCartline);
router.delete("/:id", authenticateToken, requireAdmin, deleteCartline);

export default router;