
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  adminLogin,
  getDashboard,
} from "../controllers/adminController.js";

const router = express.Router();

router.post("/login", adminLogin);
router.get("/dashboard", authMiddleware, getDashboard);

export default router;
