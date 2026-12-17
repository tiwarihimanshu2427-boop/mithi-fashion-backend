
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
  getOrders,
  getOrderById,
  updateOrderStatus,
  updateOrderTracking,
} from "../controllers/orderController.js";

const router = express.Router();

// All admin order routes require authentication
router.use(authMiddleware);

router.get("/", getOrders);
router.get("/:id", getOrderById);
router.patch("/:id/status", updateOrderStatus);
router.patch("/:id/tracking", updateOrderTracking);

export default router;
