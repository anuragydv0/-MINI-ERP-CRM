import { Router } from "express";

import {
  createFollowUpController,
  getCustomerFollowUpsController,
} from "../controllers/followup.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { ROLES } from "../types/roles.js";

const router = Router();

// Every follow-up route requires authentication
router.use(authenticate);

// Everyone can view follow-ups
router.get(
  "/:customerId/follow-ups",
  getCustomerFollowUpsController
);

// Only ADMIN and SALES can create follow-ups
router.post(
  "/:customerId/follow-ups",
  authorize(ROLES.ADMIN, ROLES.SALES),
  createFollowUpController
);

export default router;