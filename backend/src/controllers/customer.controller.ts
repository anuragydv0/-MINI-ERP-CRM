import type { Request, Response } from "express";

import {
  createCustomerSchema,
  updateCustomerSchema,
  customerListQuerySchema,
} from "../validators/customer.validator.js";

import {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} from "../services/customer.service.js";

// ========================================
// CREATE CUSTOMER
// ========================================

export const createCustomerController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validation = createCustomerSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });

      return;
    }

    const customer = await createCustomer(validation.data);

    res.status(201).json({
      success: true,
      message: "Customer created successfully",
      data: customer,
    });
  } catch (error) {
    console.error("Create customer error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ========================================
// GET ALL CUSTOMERS
// ========================================

export const getCustomersController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validation = customerListQuerySchema.safeParse(
      req.query
    );

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid pagination/search parameters",
        errors: validation.error.flatten(),
      });

      return;
    }

    const result = await getCustomers(validation.data);

    res.status(200).json({
      success: true,
      data: result.customers,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    console.error("Get customers error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ========================================
// GET CUSTOMER BY ID
// ========================================

export const getCustomerByIdController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    const customer = await getCustomerById(id);

    if (!customer) {
      res.status(404).json({
        success: false,
        message: "Customer not found",
      });

      return;
    }

    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    console.error("Get customer error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ========================================
// UPDATE CUSTOMER
// ========================================

export const updateCustomerController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    const validation = updateCustomerSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });

      return;
    }

    const existingCustomer = await getCustomerById(id);

    if (!existingCustomer) {
      res.status(404).json({
        success: false,
        message: "Customer not found",
      });

      return;
    }

    const customer = await updateCustomer(
      id,
      validation.data
    );

    res.status(200).json({
      success: true,
      message: "Customer updated successfully",
      data: customer,
    });
  } catch (error) {
    console.error("Update customer error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ========================================
// DELETE CUSTOMER
// ========================================

export const deleteCustomerController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    const existingCustomer = await getCustomerById(id);

    if (!existingCustomer) {
      res.status(404).json({
        success: false,
        message: "Customer not found",
      });

      return;
    }

    await deleteCustomer(id);

    res.status(200).json({
      success: true,
      message: "Customer deleted successfully",
    });
  } catch (error) {
    console.error("Delete customer error:", error);

    res.status(500).json({
      success: false,
      message:
        "Customer cannot be deleted because it may have existing records",
    });
  }
};