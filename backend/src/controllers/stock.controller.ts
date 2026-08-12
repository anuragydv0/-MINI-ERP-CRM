import type { Request, Response } from "express";


import {
  stockInSchema,
  stockOutSchema,
} from "../validators/stock.validator.js";

import {
  stockIn,
  stockOut,
  getStockMovements,
} from "../services/stock.service.js";

// ========================================
// STOCK IN
// ========================================

export const stockInController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const productId = String(req.params.productId);

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });

      return;
    }

    const validation = stockInSchema.safeParse(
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

    const product = await stockIn(
      productId,
      validation.data,
      req.user.userId
    );

    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });

      return;
    }

    res.status(200).json({
      success: true,
      message: "Stock added successfully",
      data: product,
    });
  } catch (error) {
    console.error("Stock IN error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// ========================================
// STOCK OUT
// ========================================

export const stockOutController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const productId = String(req.params.productId);

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });

      return;
    }

    const validation = stockOutSchema.safeParse(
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

    const result = await stockOut(
      productId,
      validation.data,
      req.user.userId
    );

    if (result.type === "NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });

      return;
    }

    if (result.type === "INSUFFICIENT_STOCK") {
      res.status(400).json({
        success: false,
        message: "Insufficient stock",
        currentStock: result.currentStock,
        requestedQuantity: validation.data.quantity,
      });

      return;
    }

    res.status(200).json({
      success: true,
      message: "Stock removed successfully",
      data: result.product,
    });
  } catch (error) {
    console.error("Stock OUT error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ========================================
// GET STOCK MOVEMENT HISTORY
// ========================================

export const getStockMovementsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const productId = String(req.params.productId);

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });

      return;
    }

    const movements = await getStockMovements(
      productId
    );

    if (!movements) {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });

      return;
    }

    res.status(200).json({
      success: true,
      data: movements,
    });
  } catch (error) {
    console.error(
      "Get stock movements error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};