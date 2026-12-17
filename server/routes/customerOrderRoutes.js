
import express from "express";
import { createCustomerOrder } from "../controllers/orderController.js";

const router = express.Router();

// Customer checkout - public order creation
router.post("/", createCustomerOrder);

export default router;
