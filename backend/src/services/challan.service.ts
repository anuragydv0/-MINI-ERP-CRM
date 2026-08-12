import prisma from "../config/database.js";

import type {
  CreateChallanInput,
} from "../validators/challan.validator.js";

// ========================================
// CREATE CHALLAN
// ========================================

export const createChallan = async (
  data: CreateChallanInput,
  createdBy: string
) => {
  // ----------------------------------------
  // 1. Check customer
  // ----------------------------------------

  const customer = await prisma.customer.findUnique({
    where: {
      id: data.customerId,
    },
  });

  if (!customer) {
    return {
      type: "CUSTOMER_NOT_FOUND" as const,
    };
  }

  // ----------------------------------------
  // 2. Check for duplicate products
  // ----------------------------------------

  const productIds = data.items.map(
    (item) => item.productId
  );

  const uniqueProductIds = new Set(productIds);

  if (
    uniqueProductIds.size !== productIds.length
  ) {
    return {
      type: "DUPLICATE_PRODUCT" as const,
    };
  }

  // ----------------------------------------
  // 3. Fetch products
  // ----------------------------------------

  const products = await prisma.product.findMany({
    where: {
      id: {
        in: productIds,
      },
    },
  });

  // ----------------------------------------
  // 4. Make sure every product exists
  // ----------------------------------------

  if (products.length !== productIds.length) {
    return {
      type: "PRODUCT_NOT_FOUND" as const,
    };
  }

  // ----------------------------------------
  // 5. Check stock
  // ----------------------------------------

  for (const item of data.items) {
    const product = products.find(
      (p) => p.id === item.productId
    );

    if (!product) {
      return {
        type: "PRODUCT_NOT_FOUND" as const,
      };
    }

    if (product.currentStock < item.quantity) {
      return {
        type: "INSUFFICIENT_STOCK" as const,
        productName: product.name,
        availableStock: product.currentStock,
        requestedQuantity: item.quantity,
      };
    }
  }

  // ----------------------------------------
  // 6. Generate challan number
  // ----------------------------------------

  const challanNumber = `CH-${Date.now()}`;

  // ----------------------------------------
  // 7. Prepare challan items
  // ----------------------------------------

  const challanItems = data.items.map((item) => {
    const product = products.find(
      (p) => p.id === item.productId
    )!;

    const total =
      Number(product.unitPrice) * item.quantity;

    return {
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      unitPrice: product.unitPrice,
      quantity: item.quantity,
      total,
    };
  });

  // ----------------------------------------
  // 8. Calculate total quantity
  // ----------------------------------------

  const totalQuantity = challanItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  // ----------------------------------------
  // 9. Create challan
  // ----------------------------------------

  const challan = await prisma.challan.create({
    data: {
      challanNumber,
      customerId: data.customerId,
      totalQuantity,
      status: "DRAFT",
      createdBy,

      items: {
        create: challanItems,
      },
    },

    include: {
      customer: true,
      items: true,
    },
  });

  return {
    type: "SUCCESS" as const,
    challan,
  };
};

// ========================================
// GET CHALLAN BY ID
// ========================================

export const getChallanById = async (
  id: string
) => {
  const challan = await prisma.challan.findUnique({
    where: {
      id,
    },
    include: {
      customer: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
              unitPrice: true,
              currentStock: true,
            },
          },
        },
      },
    },
  });

  return challan;
};


// ========================================
// CONFIRM CHALLAN
// ========================================

export const confirmChallan = async (
  challanId: string
) => {
  const challan = await prisma.challan.findUnique({
    where: {
      id: challanId,
    },
    include: {
      items: true,
    },
  });

  if (!challan) {
    return {
      type: "NOT_FOUND" as const,
    };
  }

  // ----------------------------------------
  // Challan must be DRAFT
  // ----------------------------------------

  if (challan.status !== "DRAFT") {
    return {
      type: "INVALID_STATUS" as const,
      status: challan.status,
    };
  }

  // ----------------------------------------
  // Check stock for every item
  // ----------------------------------------

  for (const item of challan.items) {
    const product = await prisma.product.findUnique({
      where: {
        id: item.productId,
      },
    });

    if (!product) {
      return {
        type: "PRODUCT_NOT_FOUND" as const,
        productId: item.productId,
      };
    }

    if (product.currentStock < item.quantity) {
      return {
        type: "INSUFFICIENT_STOCK" as const,
        productName: product.name,
        availableStock: product.currentStock,
        requestedQuantity: item.quantity,
      };
    }
  }

  // ----------------------------------------
  // Deduct stock
  // ----------------------------------------

  for (const item of challan.items) {
    const product = await prisma.product.findUnique({
      where: {
        id: item.productId,
      },
    });

    if (!product) {
      return {
        type: "PRODUCT_NOT_FOUND" as const,
        productId: item.productId,
      };
    }

    await prisma.product.update({
      where: {
        id: item.productId,
      },
      data: {
        currentStock:
          product.currentStock - item.quantity,
      },
    });

    await prisma.stockMovement.create({
      data: {
        productId: item.productId,
        quantity: item.quantity,
        type: "OUT",
        reason: `Challan ${challan.challanNumber}`,
        createdBy: challan.createdBy,
      },
    });
  }

  // ----------------------------------------
  // Confirm challan
  // ----------------------------------------

  const confirmedChallan =
    await prisma.challan.update({
      where: {
        id: challanId,
      },
      data: {
        status: "CONFIRMED",
      },
      include: {
        customer: true,
        items: true,
      },
    });

  return {
    type: "SUCCESS" as const,
    challan: confirmedChallan,
  };
};


// ========================================
// CANCEL CHALLAN
// ========================================

export const cancelChallan = async (
  challanId: string
) => {
  const challan = await prisma.challan.findUnique({
    where: {
      id: challanId,
    },
  });

  if (!challan) {
    return {
      type: "NOT_FOUND" as const,
    };
  }

  if (challan.status !== "DRAFT") {
    return {
      type: "INVALID_STATUS" as const,
      status: challan.status,
    };
  }

  const cancelledChallan =
    await prisma.challan.update({
      where: {
        id: challanId,
      },
      data: {
        status: "CANCELLED",
      },
      include: {
        customer: true,
        items: true,
      },
    });

  return {
    type: "SUCCESS" as const,
    challan: cancelledChallan,
  };
};

// ========================================
// GET ALL CHALLANS
// ========================================

export const getChallans = async (
  page: number,
  limit: number,
  search?: string,
  status?: "DRAFT" | "CONFIRMED" | "CANCELLED"
) => {
  const skip = (page - 1) * limit;

  const where = {
    ...(status ? { status } : {}),
    ...(search
      ? {
          challanNumber: {
            contains: search,
            mode: "insensitive" as const,
          },
        }
      : {}),
  };

  const [challans, total] = await prisma.$transaction([
    prisma.challan.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            businessName: true,
            mobile: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        items: {
          select: {
            id: true,
            productName: true,
            sku: true,
            quantity: true,
            unitPrice: true,
            total: true,
          },
        },
      },
    }),

    prisma.challan.count({
      where,
    }),
  ]);

  return {
    challans,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
};

// ========================================
// GET CHALLAN SUMMARY
// ========================================

export const getChallanSummary = async () => {
  const [
    total,
    draft,
    confirmed,
    cancelled,
    quantityResult,
  ] = await prisma.$transaction([
    prisma.challan.count(),

    prisma.challan.count({
      where: {
        status: "DRAFT",
      },
    }),

    prisma.challan.count({
      where: {
        status: "CONFIRMED",
      },
    }),

    prisma.challan.count({
      where: {
        status: "CANCELLED",
      },
    }),

    prisma.challan.aggregate({
      _sum: {
        totalQuantity: true,
      },
    }),
  ]);

  return {
    total,
    draft,
    confirmed,
    cancelled,
    totalQuantity:
      quantityResult._sum.totalQuantity ?? 0,
  };
};