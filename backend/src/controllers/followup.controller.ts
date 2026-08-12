import type { Request, Response } from "express";

import {
  createFollowUpSchema,
} from "../validators/followup.validator.js";

import {
  createFollowUp,
  getCustomerFollowUps,
} from "../services/followup.service.js";

import prisma from "../config/database.js";

// ========================================
// CREATE FOLLOW-UP
// ========================================

export const createFollowUpController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const customerId = String(req.params.customerId);

    // Check whether customer exists
    const customer = await prisma.customer.findUnique({
      where: {
        id: customerId,
      },
    });

    if (!customer) {
      res.status(404).json({
        success: false,
        message: "Customer not found",
      });

      return;
    }

    // Validate request body
    const validation = createFollowUpSchema.safeParse(
      req.body
    );

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });

      return;
    }

    const followUp = await createFollowUp(
      customerId,
      validation.data
    );

    res.status(201).json({
      success: true,
      message: "Follow-up created successfully",
      data: followUp,
    });
  } catch (error) {
    console.error("Create follow-up error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ========================================
// GET CUSTOMER FOLLOW-UPS
// ========================================

export const getCustomerFollowUpsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const customerId = String(req.params.customerId);

    // Check whether customer exists
    const customer = await prisma.customer.findUnique({
      where: {
        id: customerId,
      },
    });

    if (!customer) {
      res.status(404).json({
        success: false,
        message: "Customer not found",
      });

      return;
    }

    const followUps = await getCustomerFollowUps(
      customerId
    );

    res.status(200).json({
      success: true,
      data: followUps,
    });
  } catch (error) {
    console.error("Get follow-ups error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};