import { Router } from "express";
import { getPosters } from "../controllers/postercontroller.js";

const router = Router();

router.get("/", getPosters);

export default router;