import prisma from "../config/database.js";

import type {
  CreateCustomerInput,
  UpdateCustomerInput,
  CustomerListQuery,
} from "../validators/customer.validator.js";

export const createCustomer = async (
  data: CreateCustomerInput
) => {
  return prisma.customer.create({
    data: {
      name: data.name,
      mobile: data.mobile,
      email: data.email || null,
      businessName: data.businessName || null,
      gstNumber: data.gstNumber || null,
      customerType: data.customerType,
      address: data.address,
      status: data.status || "LEAD",
      followUpDate: data.followUpDate
        ? new Date(data.followUpDate)
        : null,
      notes: data.notes || null,
    },
  });
};

export const getCustomers = async (
  query: CustomerListQuery
) => {
  const {
    page,
    limit,
    search,
    status,
    customerType,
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
              mobile: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              email: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              businessName: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),

    ...(status ? { status } : {}),

    ...(customerType ? { customerType } : {}),
  };

  const customers = await prisma.customer.findMany({
    where,
    skip,
    take: limit,
    orderBy: {
      createdAt: "desc",
    },
  });

  const total = await prisma.customer.count({
    where,
  });

  return {
    customers,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

export const getCustomerById = async (id: string) => {
  return prisma.customer.findUnique({
    where: {
      id,
    },
    include: {
      followUps: {
        orderBy: {
          createdAt: "desc",
        },
      },
      challans: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });
};

export const updateCustomer = async (
  id: string,
  data: UpdateCustomerInput
) => {
  return prisma.customer.update({
    where: {
      id,
    },
    data: {
      ...(data.name !== undefined && {
        name: data.name,
      }),

      ...(data.mobile !== undefined && {
        mobile: data.mobile,
      }),

      ...(data.email !== undefined && {
        email: data.email || null,
      }),

      ...(data.businessName !== undefined && {
        businessName: data.businessName || null,
      }),

      ...(data.gstNumber !== undefined && {
        gstNumber: data.gstNumber || null,
      }),

      ...(data.customerType !== undefined && {
        customerType: data.customerType,
      }),

      ...(data.address !== undefined && {
        address: data.address,
      }),

      ...(data.status !== undefined && {
        status: data.status,
      }),

      ...(data.followUpDate !== undefined && {
        followUpDate: data.followUpDate
          ? new Date(data.followUpDate)
          : null,
      }),

      ...(data.notes !== undefined && {
        notes: data.notes || null,
      }),
    },
  });
};

export const deleteCustomer = async (id: string) => {
  return prisma.customer.delete({
    where: {
      id,
    },
  });
};