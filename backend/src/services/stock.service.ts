import prisma from "../config/database.js";


import type {
  StockInInput,
  StockOutInput,
} from "../validators/stock.validator.js";
// ========================================
// STOCK IN
// ========================================

export const stockIn = async (
  productId: string,
  data: StockInInput,
  createdBy: string
) => {
  const product = await prisma.product.findUnique({
    where: {
      id: productId,
    },
  });

  if (!product) {
    return null;
  }

  const updatedProduct = await prisma.product.update({
    where: {
      id: productId,
    },
    data: {
      currentStock:
        product.currentStock + data.quantity,
    },
  });

  await prisma.stockMovement.create({
    data: {
      productId,
      quantity: data.quantity,
      type: "IN",
      reason: data.reason,
      createdBy,
    },
  });

  return updatedProduct;
};
// ========================================
// STOCK OUT
// ========================================

export const stockOut = async (
  productId: string,
  data: StockOutInput,
  createdBy: string
) => {
  const product = await prisma.product.findUnique({
    where: {
      id: productId,
    },
  });

  if (!product) {
    return {
      type: "NOT_FOUND" as const,
    };
  }

  if (product.currentStock < data.quantity) {
    return {
      type: "INSUFFICIENT_STOCK" as const,
      currentStock: product.currentStock,
    };
  }

  const updatedProduct =
    await prisma.product.update({
      where: {
        id: productId,
      },
      data: {
        currentStock:
          product.currentStock - data.quantity,
      },
    });

  await prisma.stockMovement.create({
    data: {
      productId,
      quantity: data.quantity,
      type: "OUT",
      reason: data.reason,
      createdBy,
    },
  });

  return {
    type: "SUCCESS" as const,
    product: updatedProduct,
  };
};


// ========================================
// GET STOCK MOVEMENT HISTORY
// ========================================

export const getStockMovements = async (
  productId: string
) => {
  const product = await prisma.product.findUnique({
    where: {
      id: productId,
    },
  });

  if (!product) {
    return null;
  }

  const movements = await prisma.stockMovement.findMany({
    where: {
      productId,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return movements;
};