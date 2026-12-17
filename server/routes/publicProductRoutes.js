
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";

const router = express.Router();

// All admin product routes require authentication
router.use(authMiddleware);

// Get all admin products
router.get("/", getProducts);

// Add product
router.post("/", addProduct);

// Update product
router.put("/:id", updateProduct);

// Delete product
router.delete("/:id", deleteProduct);

export default router;
