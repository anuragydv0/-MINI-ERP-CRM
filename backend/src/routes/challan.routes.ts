import { Router } from "express";

import {
  createChallanController,
  getChallanByIdController,
  confirmChallanController,
  cancelChallanController,
  getChallansController,
  getChallanSummaryController,
} from "../controllers/challan.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { ROLES } from "../types/roles.js";

const router = Router();

// ========================================
// AUTHENTICATION
// ========================================

router.use(authenticate);

// ========================================
// CREATE CHALLAN
// ADMIN + SALES
// ========================================

router.post(
  "/",
  authorize(ROLES.ADMIN, ROLES.SALES),
  createChallanController
);

// ========================================
// GET ALL CHALLANS
// ALL AUTHENTICATED USERS
// ========================================

router.get(
  "/",
  getChallansController
);
// ========================================
// GET CHALLAN BY ID
// All authenticated users can view
// ========================================


// ========================================
// GET CHALLAN SUMMARY
// ALL AUTHENTICATED USERS
// ========================================

router.get(
  "/summary",
  getChallanSummaryController
);


router.get(
  "/:id",
  getChallanByIdController
);


// ========================================
// CONFIRM CHALLAN
// ADMIN + SALES
// ========================================

router.post(
  "/:id/confirm",
  authorize(ROLES.ADMIN, ROLES.SALES),
  confirmChallanController
);

// ========================================
// CANCEL CHALLAN
// ADMIN + SALES
// ========================================

router.post(
  "/:id/cancel",
  authorize(ROLES.ADMIN, ROLES.SALES),
  cancelChallanController
);

export default router;