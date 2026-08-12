import type { Request, Response } from "express";
import { FollowUpStatus } from "../generated/prisma/client.js";

import {
  createFollowUpSchema,
  updateFollowUpSchema,
  updateFollowUpStatusSchema
} from "../validators/followup.validator.js";

import {
  createFollowUp,
  getCustomerFollowUps,
  getFollowUps,
  getFollowUpById,
  updateFollowUp,
  updateFollowUpStatus,
  deleteFollowUp
} from "../services/followup.service.js";

import prisma from "../config/database.js";
import { AuthenticatedRequest } from "../middleware/auth.middleware.js";
import { ROLES } from "../types/roles.js";

// ========================================
// GET ALL FOLLOW-UPS (DASHBOARD)
// ========================================
export const getFollowUpsController = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const statusQuery = req.query.status;
    const assignedToIdQuery = req.query.assignedToId;
    const customerIdQuery = req.query.customerId;

    const status = statusQuery ? String(statusQuery) : undefined;
    const assignedToId = assignedToIdQuery ? String(assignedToIdQuery) : undefined;
    const customerId = customerIdQuery ? String(customerIdQuery) : undefined;
    
    const filters: any = {};
    if (status && Object.values(FollowUpStatus).includes(status as FollowUpStatus)) {
      filters.status = status as FollowUpStatus;
    }
    if (assignedToId) filters.assignedToId = assignedToId;
    if (customerId) filters.customerId = customerId;

    // If SALES, and not asking for a specific assignee, they can still view CRM follow-ups.
    // The requirement says SALES: "View CRM follow-ups". We can just return them.

    const followUps = await getFollowUps(filters);
    res.status(200).json({ success: true, data: followUps });
  } catch (error) {
    console.error("Get all follow-ups error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// GET SINGLE FOLLOW-UP
// ========================================
export const getFollowUpByIdController = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const followUp = await getFollowUpById(id);
    if (!followUp) {
      res.status(404).json({ success: false, message: "Follow-up not found" });
      return;
    }
    res.status(200).json({ success: true, data: followUp });
  } catch (error) {
    console.error("Get follow-up error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// GET CUSTOMER FOLLOW-UPS
// ========================================
export const getCustomerFollowUpsController = async (req: Request, res: Response): Promise<void> => {
  try {
    const customerId = String(req.params.customerId);
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      res.status(404).json({ success: false, message: "Customer not found" });
      return;
    }
    const followUps = await getCustomerFollowUps(customerId);
    res.status(200).json({ success: true, data: followUps });
  } catch (error) {
    console.error("Get follow-ups error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// CREATE FOLLOW-UP
// ========================================
export const createFollowUpController = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const customerId = String(req.params.customerId);
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      res.status(404).json({ success: false, message: "Customer not found" });
      return;
    }

    const validation = createFollowUpSchema.safeParse(req.body);
    if (!validation.success) {
      res.status(400).json({ success: false, message: "Validation failed", errors: validation.error.flatten() });
      return;
    }

    let finalAssigneeId = validation.data.assignedToId || undefined;
    
    // Auto-assign to self if SALES and no assignee provided
    if (!finalAssigneeId && req.user?.role === ROLES.SALES) {
      finalAssigneeId = req.user.userId;
    }

    // Validate assignee role if provided
    if (finalAssigneeId) {
      const assigneeUser = await prisma.user.findUnique({ where: { id: finalAssigneeId } });
      if (!assigneeUser) {
        res.status(400).json({ success: false, message: "Assignee user not found" });
        return;
      }
      if (assigneeUser.role === ROLES.WAREHOUSE || assigneeUser.role === ROLES.ACCOUNTS) {
        res.status(400).json({ success: false, message: "Cannot assign follow-up to this role" });
        return;
      }
    }

    const followUp = await createFollowUp(customerId, validation.data, finalAssigneeId);
    res.status(201).json({ success: true, message: "Follow-up created successfully", data: followUp });
  } catch (error) {
    console.error("Create follow-up error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// UPDATE FOLLOW-UP
// ========================================
export const updateFollowUpController = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const existing = await getFollowUpById(id);
    if (!existing) {
      res.status(404).json({ success: false, message: "Follow-up not found" });
      return;
    }

    // RBAC: SALES can only update if assigned to themselves
    if (req.user?.role === ROLES.SALES && existing.assignedToId !== req.user.userId) {
      res.status(403).json({ success: false, message: "Forbidden: You can only update your assigned follow-ups" });
      return;
    }

    const validation = updateFollowUpSchema.safeParse(req.body);
    if (!validation.success) {
      res.status(400).json({ success: false, message: "Validation failed", errors: validation.error.flatten() });
      return;
    }
    
    // Validate new assignee if being changed
    if (validation.data.assignedToId) {
      const assigneeUser = await prisma.user.findUnique({ where: { id: validation.data.assignedToId } });
      if (!assigneeUser) {
        res.status(400).json({ success: false, message: "Assignee user not found" });
        return;
      }
      if (assigneeUser.role === ROLES.WAREHOUSE || assigneeUser.role === ROLES.ACCOUNTS) {
        res.status(400).json({ success: false, message: "Cannot assign follow-up to this role" });
        return;
      }
    }

    const updated = await updateFollowUp(id, validation.data);
    res.status(200).json({ success: true, message: "Follow-up updated", data: updated });
  } catch (error) {
    console.error("Update follow-up error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// UPDATE STATUS
// ========================================
export const updateFollowUpStatusController = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const existing = await getFollowUpById(id);
    if (!existing) {
      res.status(404).json({ success: false, message: "Follow-up not found" });
      return;
    }

    // RBAC: SALES can only update status if assigned to themselves
    if (req.user?.role === ROLES.SALES && existing.assignedToId !== req.user.userId) {
      res.status(403).json({ success: false, message: "Forbidden: You can only update your assigned follow-ups" });
      return;
    }

    const validation = updateFollowUpStatusSchema.safeParse(req.body);
    if (!validation.success) {
      res.status(400).json({ success: false, message: "Validation failed", errors: validation.error.flatten() });
      return;
    }

    const newStatus = validation.data.status;
    const oldStatus = existing.status;

    // Reject COMPLETED -> CANCELLED or CANCELLED -> COMPLETED directly
    if (
      (oldStatus === FollowUpStatus.COMPLETED && newStatus === FollowUpStatus.CANCELLED) ||
      (oldStatus === FollowUpStatus.CANCELLED && newStatus === FollowUpStatus.COMPLETED)
    ) {
      res.status(400).json({ success: false, message: "Invalid status transition. Reopen to PENDING first." });
      return;
    }

    const updated = await updateFollowUpStatus(id, newStatus as FollowUpStatus);
    res.status(200).json({ success: true, message: "Follow-up status updated", data: updated });
  } catch (error) {
    console.error("Update follow-up status error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// DELETE FOLLOW-UP
// ========================================
export const deleteFollowUpController = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    
    // Explicit safety check: only ADMIN can delete
    if (req.user?.role !== ROLES.ADMIN) {
      res.status(403).json({ success: false, message: "Forbidden: Only admins can delete follow-ups" });
      return;
    }

    const existing = await getFollowUpById(id);
    if (!existing) {
      res.status(404).json({ success: false, message: "Follow-up not found" });
      return;
    }

    await deleteFollowUp(id);
    res.status(200).json({ success: true, message: "Follow-up deleted" });
  } catch (error) {
    console.error("Delete follow-up error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};