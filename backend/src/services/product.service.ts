import prisma from "../config/database.js";

import type {
  CreateProductInput,
  UpdateProductInput,
  ProductListQuery,
} from "../validators/product.validator.js";

// ========================================
// CREATE PRODUCT
// ========================================

export const createProduct = async (
  data: CreateProductInput
) => {
  return prisma.product.create({
    data: {
      name: data.name,
      sku: data.sku,
      category: data.category,
      unitPrice: data.unitPrice,
      currentStock: data.currentStock,
      minimumStock: data.minimumStock,
      warehouse: data.warehouse,
    },
  });
};

// ========================================
// GET PRODUCTS
// ========================================

export const getProducts = async (
  query: ProductListQuery
) => {
  const {
    page,
    limit,
    search,
    category,
    warehouse,
  } = query;

  const skip = (page - 1) * limit;

  const where = {
    ...(search
      ? {
          OR: [
            {
              name: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              sku: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),

    ...(category ? { category } : {}),

    ...(warehouse ? { warehouse } : {}),
  };

  const products = await prisma.product.findMany({
    where,
    skip,
    take: limit,
    orderBy: {
      createdAt: "desc",
    },
  });

  const total = await prisma.product.count({
    where,
  });

  return {
    products,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

// ========================================
// GET PRODUCT BY ID
// ========================================

export const getProductById = async (
  id: string
) => {
  return prisma.product.findUnique({
    where: {
      id,
    },
    include: {
      stockMovements: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });
};

// ========================================
// UPDATE PRODUCT
// ========================================

export const updateProduct = async (
  id: string,
  data: UpdateProductInput
) => {
  return prisma.product.update({
    where: {
      id,
    },

    data: {
      ...(data.name !== undefined && {
        name: data.name,
      }),

      ...(data.sku !== undefined && {
        sku: data.sku,
      }),

      ...(data.category !== undefined && {
        category: data.category,
      }),

      ...(data.unitPrice !== undefined && {
        unitPrice: data.unitPrice,
      }),

      ...(data.currentStock !== undefined && {
        currentStock: data.currentStock,
      }),

      ...(data.minimumStock !== undefined && {
        minimumStock: data.minimumStock,
      }),

      ...(data.warehouse !== undefined && {
        warehouse: data.warehouse,
      }),
    },
  });
};

// ========================================
// DELETE PRODUCT
// ========================================

export const deleteProduct = async (
  id: string
) => {
  return prisma.product.delete({
    where: {
      id,
    },
  });
};

// ========================================
// GET LOW STOCK PRODUCTS
// ========================================

export const getLowStockProducts = async () => {
  const products = await prisma.product.findMany({
    where: {
      currentStock: {
        lte: prisma.product.fields.minimumStock,
      },
    },
    orderBy: {
      currentStock: "asc",
    },
  });

  return products;
};