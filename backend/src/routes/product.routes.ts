import { Router } from "express";

import {
  createProductController,
  getProductsController,
  getProductByIdController,
  updateProductController,
  deleteProductController,
  getLowStockProductsController,
} from "../controllers/product.controller.js";

import {
  stockInController,
  stockOutController,
  getStockMovementsController,
} from "../controllers/stock.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { ROLES } from "../types/roles.js";

const router = Router();

// ========================================
// AUTHENTICATION
// ========================================

router.use(authenticate);

// ========================================
// GET PRODUCTS
// Everyone authenticated can view
// ========================================

router.get("/", getProductsController);
// ========================================
// LOW STOCK PRODUCTS
// All authenticated users can view
// ========================================

router.get(
  "/low-stock",
  getLowStockProductsController
);

router.get("/:id", getProductByIdController);


// ========================================
// STOCK IN
// ADMIN + WAREHOUSE
// ========================================

router.post(
  "/:productId/stock-in",
  authorize(ROLES.ADMIN, ROLES.WAREHOUSE),
  stockInController
);

// ========================================
// STOCK OUT
// ADMIN + WAREHOUSE
// ========================================

router.post(
  "/:productId/stock-out",
  authorize(ROLES.ADMIN, ROLES.WAREHOUSE),
  stockOutController
);


// ========================================
// STOCK MOVEMENT HISTORY
// All authenticated users can view
// ========================================

router.get(
  "/:productId/stock-movements",
  getStockMovementsController
);
// ========================================
// CREATE PRODUCT
// ADMIN + WAREHOUSE
// ========================================

router.post(
  "/",
  authorize(ROLES.ADMIN, ROLES.WAREHOUSE),
  createProductController
);

// ========================================
// UPDATE PRODUCT
// ADMIN + WAREHOUSE
// ========================================

router.put(
  "/:id",
  authorize(ROLES.ADMIN, ROLES.WAREHOUSE),
  updateProductController
);

// ========================================
// DELETE PRODUCT
// ADMIN ONLY
// ========================================

router.delete(
  "/:id",
  authorize(ROLES.ADMIN),
  deleteProductController
);

export default router;