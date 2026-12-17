
import express from "express";
import multer from "multer";
import authMiddleware from "../middleware/authMiddleware.js";

import {
  getProducts,
  getPublicProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
  getProductImage,
} from "../controllers/productController.js";

const router = express.Router();

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 30,
    fileSize: 8 * 1024 * 1024,
  },
  fileFilter: (req, file, callback) => {
    if (!file.mimetype?.startsWith("image/")) {
      return callback(new Error("Only image files are allowed."));
    }

    callback(null, true);
  },
});

// Public routes
router.get("/public", getPublicProducts);
router.get("/images/:imageId", getProductImage);

// Admin authentication
router.use(authMiddleware);

// Upload images to Neon
router.post(
  "/upload-images",
  (req, res, next) => {
    imageUpload.array("images", 30)(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.message || "Image upload failed.",
        });
      }

      next();
    });
  },
  uploadProductImages
);

// Product CRUD
router.get("/", getProducts);
router.post("/", addProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;
