import { Router } from "express";
import { createUser, deleteUser, getUserById, getUsers, updateUser } from "../controllers/userController.js";
import { authenticateToken, requireAdmin } from "../middleware/authMiddleware.js";
const router = Router();

router.get("/", getUsers);
router.get("/:id", getUserById);
router.post("/", authenticateToken, requireAdmin, createUser);
router.put("/:id", authenticateToken, requireAdmin, updateUser);
router.delete("/:id", authenticateToken, requireAdmin, deleteUser);

export default router;