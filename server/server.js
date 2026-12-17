
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import initializeDatabase from "./config/initDb.js";

// Routes
import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import publicProductRoutes from "./routes/publicProductRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import customerOrderRoutes from "./routes/customerOrderRoutes.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =====================================
// SERVER CONFIGURATION
// =====================================

const PORT = process.env.PORT || 5000;

// =====================================
// CORS CONFIGURATION
// =====================================

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://mithi-fashion.netlify.app",
  "https://mithi-fashion.vercel.app",
  process.env.FRONTEND_URL?.trim().replace(/\/+$/, ""),
  process.env.FRONTEND_URL_2?.trim().replace(/\/+$/, ""),
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.error("Blocked CORS origin:", origin);

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept"],
  })
);

// =====================================
// BODY PARSER
// =====================================

app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));

// =====================================
// STATIC IMAGE FILES
// =====================================

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// =====================================
// HEALTH CHECK
// =====================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Mithi Fashion API is running",
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Mithi Fashion backend is running",
    environment: process.env.NODE_ENV || "development",
  });
});

// =====================================
// PUBLIC PRODUCTS
// =====================================

// Public product listing and image retrieval
app.use("/api/products", publicProductRoutes);

// =====================================
// CUSTOMER AUTHENTICATION
// =====================================

app.use("/api/auth", authRoutes);

// =====================================
// CUSTOMER ORDERS
// =====================================

app.use("/api/orders", customerOrderRoutes);

// =====================================
// ADMIN AUTHENTICATION
// =====================================

app.use("/api/admin", adminRoutes);

// =====================================
// ADMIN PRODUCT MANAGEMENT
// =====================================

app.use("/api/admin/products", productRoutes);

// =====================================
// ADMIN ORDER MANAGEMENT
// =====================================

app.use("/api/admin/orders", orderRoutes);

// =====================================
// API NOT FOUND
// =====================================

app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
    path: req.originalUrl,
  });
});

// =====================================
// GLOBAL ERROR HANDLER
// =====================================

app.use((err, req, res, next) => {
  console.error("Backend Error:", err);

  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "Origin not allowed",
    });
  }

  return res.status(err.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
  });
});

// =====================================
// START SERVER
// =====================================

async function startServer() {
  try {
    await initializeDatabase();

    app.listen(PORT, "0.0.0.0", () => {
      console.log("======================================");
      console.log("       MITHI FASHION BACKEND");
      console.log("======================================");

      console.log("Port:", PORT);
      console.log("Environment:", process.env.NODE_ENV || "development");

      console.log("Allowed Origins:");
      allowedOrigins.forEach((origin) => console.log("-", origin));

      console.log("Database initialized successfully.");
      console.log("Health: /api/health");
      console.log("Customer Auth: /api/auth");
      console.log("Public Products: /api/products");
      console.log("Admin Login: /api/admin/login");
      console.log("Admin Products: /api/admin/products");
      console.log("Admin Orders: /api/admin/orders");

      console.log("======================================");
    });
  } catch (error) {
    console.error("Backend startup failed:", error);
    process.exit(1);
  }
}

startServer();

export default app;
