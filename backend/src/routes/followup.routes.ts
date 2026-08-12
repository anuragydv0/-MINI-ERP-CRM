import { Router } from "express";

import {
  createFollowUpController,
  getCustomerFollowUpsController,
  getFollowUpsController,
  getFollowUpByIdController,
  updateFollowUpController,
  updateFollowUpStatusController,
  deleteFollowUpController
} from "../controllers/followup.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { ROLES } from "../types/roles.js";

const router = Router();

// ========================================
// GLOBAL FOLLOW-UPS (DASHBOARD)
// ========================================
router.get(
  "/followups",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.SALES),
  getFollowUpsController
);

router.get(
  "/followups/:id",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.SALES),
  getFollowUpByIdController
);

router.put(
  "/followups/:id",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.SALES),
  updateFollowUpController
);

router.patch(
  "/followups/:id/status",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.SALES),
  updateFollowUpStatusController
);

router.delete(
  "/followups/:id",
  authenticate,
  authorize(ROLES.ADMIN),
  deleteFollowUpController
);

// ========================================
// CUSTOMER-SPECIFIC FOLLOW-UPS
// ========================================
router.get(
  "/customers/:customerId/follow-ups",
  authenticate,
  getCustomerFollowUpsController
);

router.post(
  "/customers/:customerId/follow-ups",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.SALES),
  createFollowUpController
);

export default router;