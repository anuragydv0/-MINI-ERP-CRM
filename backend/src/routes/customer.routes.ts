import { Router } from "express";

import {
  createCustomerController,
  getCustomersController,
  getCustomerByIdController,
  updateCustomerController,
  deleteCustomerController,
} from "../controllers/customer.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { ROLES } from "../types/roles.js";

const router = Router();

// Every customer route requires login
router.use(authenticate);

// Everyone can view customers
router.get("/", getCustomersController);

router.get("/:id", getCustomerByIdController);

// Only ADMIN and SALES can create
router.post(
  "/",
  authorize(ROLES.ADMIN, ROLES.SALES),
  createCustomerController
);

// Only ADMIN and SALES can update
router.put(
  "/:id",
  authorize(ROLES.ADMIN, ROLES.SALES),
  updateCustomerController
);

// Only ADMIN can delete
router.delete(
  "/:id",
  authorize(ROLES.ADMIN),
  deleteCustomerController
);

export default router;