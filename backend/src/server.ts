import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import prisma from "./config/database.js";
import authRoutes from "./routes/auth.routes.js";
import { ROLES } from "./types/roles.js";
import { authorize } from "./middleware/role.middleware.js";

import customerRoutes from "./routes/customer.routes.js";
import userRoutes from "./routes/user.routes.js";

import followupRoutes from "./routes/followup.routes.js";
import productRoutes from "./routes/product.routes.js";
import {
  authenticate,
  type AuthenticatedRequest,
} from "./middleware/auth.middleware.js";

import challanRoutes from "./routes/challan.routes.js";

const app = express();

const PORT = process.env.PORT || 5000;

// ========================
// Global Middleware
// ========================

app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

app.use(morgan("dev"));


// ========================
// Routes
// ========================
// ========================
// Routes
// ========================

app.use("/api/auth", authRoutes);

app.use("/api/customers", customerRoutes);
app.use("/api", followupRoutes); // Mount at /api so it handles both /api/followups and /api/customers/:id/follow-ups
app.use("/api/products", productRoutes);
app.use("/api/challans", challanRoutes);
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.get(
  "/api/protected-test",
  authenticate,
  (req: AuthenticatedRequest, res) => {
    res.status(200).json({
      success: true,
      message: "You accessed a protected route",
      user: req.user,
    });
  }
);
// ========================
// Admin Test Route
// ========================
app.get(
  "/api/admin-test",
  authenticate,
  authorize(ROLES.ADMIN),
  (req: AuthenticatedRequest, res) => {
    res.status(200).json({
      success: true,
      message: "Admin access granted",
      user: req.user,
    });
  }
);
// ========================
// Health Check
// ========================

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "Mini ERP CRM API is running",
      database: "connected",
    });
  } catch (error) {
    console.error("Database connection error:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// ========================
// Start Server
// ========================

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});