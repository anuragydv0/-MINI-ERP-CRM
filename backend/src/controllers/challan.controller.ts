import type { Request, Response } from "express";

import {
  createChallanSchema,
  challanListQuerySchema,
} from "../validators/challan.validator.js";


import {
  createChallan,
  getChallanById,
  confirmChallan,
  cancelChallan,
  getChallans,
  getChallanSummary,
} from "../services/challan.service.js";
// ========================================
// CREATE CHALLAN
// ========================================

export const createChallanController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // ----------------------------------------
    // Authentication check
    // ----------------------------------------

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });

      return;
    }

    // ----------------------------------------
    // Validate request body
    // ----------------------------------------

    const validation =
      createChallanSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });

      return;
    }

    // ----------------------------------------
    // Create challan
    // ----------------------------------------

    const result = await createChallan(
      validation.data,
      req.user.userId
    );

    // ----------------------------------------
    // Customer not found
    // ----------------------------------------

    if (result.type === "CUSTOMER_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Customer not found",
      });

      return;
    }

    // ----------------------------------------
    // Duplicate product
    // ----------------------------------------

    if (result.type === "DUPLICATE_PRODUCT") {
      res.status(400).json({
        success: false,
        message:
          "The same product cannot be added more than once",
      });

      return;
    }

    // ----------------------------------------
    // Product not found
    // ----------------------------------------

    if (result.type === "PRODUCT_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "One or more products not found",
      });

      return;
    }

    // ----------------------------------------
    // Insufficient stock
    // ----------------------------------------

    if (result.type === "INSUFFICIENT_STOCK") {
      res.status(400).json({
        success: false,
        message: "Insufficient stock",
        productName: result.productName,
        availableStock: result.availableStock,
        requestedQuantity: result.requestedQuantity,
      });

      return;
    }

    // ----------------------------------------
    // Success
    // ----------------------------------------

    res.status(201).json({
      success: true,
      message: "Challan created successfully",
      data: result.challan,
    });
  } catch (error) {
    console.error("Create challan error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ========================================
// GET CHALLAN BY ID
// ========================================

export const getChallanByIdController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });

      return;
    }

    const id = String(req.params.id);

    const challan = await getChallanById(id);

    if (!challan) {
      res.status(404).json({
        success: false,
        message: "Challan not found",
      });

      return;
    }

    res.status(200).json({
      success: true,
      data: challan,
    });
  } catch (error) {
    console.error("Get challan error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ========================================
// CONFIRM CHALLAN
// ========================================

export const confirmChallanController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });

      return;
    }

    const id = String(req.params.id);

    const result = await confirmChallan(id);

    // ----------------------------------------
    // Challan not found
    // ----------------------------------------

    if (result.type === "NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Challan not found",
      });

      return;
    }

    // ----------------------------------------
    // Invalid status
    // ----------------------------------------

    if (result.type === "INVALID_STATUS") {
      res.status(400).json({
        success: false,
        message: "Only DRAFT challans can be confirmed",
        currentStatus: result.status,
      });

      return;
    }

    // ----------------------------------------
    // Product not found
    // ----------------------------------------

    if (result.type === "PRODUCT_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Product not found",
        productId: result.productId,
      });

      return;
    }

    // ----------------------------------------
    // Insufficient stock
    // ----------------------------------------

    if (result.type === "INSUFFICIENT_STOCK") {
      res.status(400).json({
        success: false,
        message: "Insufficient stock",
        productName: result.productName,
        availableStock: result.availableStock,
        requestedQuantity: result.requestedQuantity,
      });

      return;
    }

    // ----------------------------------------
    // Success
    // ----------------------------------------

    res.status(200).json({
      success: true,
      message: "Challan confirmed successfully",
      data: result.challan,
    });
  } catch (error) {
    console.error("Confirm challan error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// ========================================
// CANCEL CHALLAN
// ========================================

export const cancelChallanController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });

      return;
    }

    const id = String(req.params.id);

    const result = await cancelChallan(id);

    // ----------------------------------------
    // Challan not found
    // ----------------------------------------

    if (result.type === "NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Challan not found",
      });

      return;
    }

    // ----------------------------------------
    // Invalid status
    // ----------------------------------------

    if (result.type === "INVALID_STATUS") {
      res.status(400).json({
        success: false,
        message: "Only DRAFT challans can be cancelled",
        currentStatus: result.status,
      });

      return;
    }

    // ----------------------------------------
    // Success
    // ----------------------------------------

    res.status(200).json({
      success: true,
      message: "Challan cancelled successfully",
      data: result.challan,
    });
  } catch (error) {
    console.error("Cancel challan error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// ========================================
// GET ALL CHALLANS
// ========================================

export const getChallansController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });

      return;
    }

    const validation =
      challanListQuerySchema.safeParse(req.query);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: validation.error.flatten(),
      });

      return;
    }

    const {
      page,
      limit,
      search,
      status,
    } = validation.data;

    const result = await getChallans(
      page,
      limit,
      search,
      status
    );

    res.status(200).json({
      success: true,
      data: result.challans,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    console.error("Get challans error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// ========================================
// GET CHALLAN SUMMARY
// ========================================

export const getChallanSummaryController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });

      return;
    }

    const summary = await getChallanSummary();

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    console.error("Get challan summary error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};