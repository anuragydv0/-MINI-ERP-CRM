import type { Request, Response } from "express";

import {
  createProductSchema,
  updateProductSchema,
  productListQuerySchema,
} from "../validators/product.validator.js";

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
} from "../services/product.service.js";
// ========================================
// CREATE PRODUCT
// ========================================

export const createProductController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validation = createProductSchema.safeParse(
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

    const product = await createProduct(validation.data);

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    console.error("Create product error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ========================================
// GET ALL PRODUCTS
// ========================================

export const getProductsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validation = productListQuerySchema.safeParse(
      req.query
    );

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid product query parameters",
        errors: validation.error.flatten(),
      });

      return;
    }

    const result = await getProducts(validation.data);

    res.status(200).json({
      success: true,
      data: result.products,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    console.error("Get products error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ========================================
// GET PRODUCT BY ID
// ========================================

export const getProductByIdController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    const product = await getProductById(id);

    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });

      return;
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("Get product error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ========================================
// UPDATE PRODUCT
// ========================================

export const updateProductController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    const validation = updateProductSchema.safeParse(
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

    const existingProduct = await getProductById(id);

    if (!existingProduct) {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });

      return;
    }

    const product = await updateProduct(
      id,
      validation.data
    );

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    console.error("Update product error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ========================================
// DELETE PRODUCT
// ========================================

export const deleteProductController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    const existingProduct = await getProductById(id);

    if (!existingProduct) {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });

      return;
    }

    await deleteProduct(id);

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);

    res.status(500).json({
      success: false,
      message:
        "Product cannot be deleted because it may have existing records",
    });
  }
};

// ========================================
// GET LOW STOCK PRODUCTS
// ========================================

export const getLowStockProductsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const products = await getLowStockProducts();

    res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error("Get low stock products error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};