import { Router } from "express";
import { getAssignableUsersController } from "../controllers/user.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { ROLES } from "../types/roles.js";

const router = Router();

router.get(
  "/assignable",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.SALES),
  getAssignableUsersController
);

export default router;
