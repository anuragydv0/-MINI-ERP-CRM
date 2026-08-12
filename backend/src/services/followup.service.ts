import prisma from "../config/database.js";

import type {
  CreateFollowUpInput,
} from "../validators/followup.validator.js";

export const createFollowUp = async (
  customerId: string,
  data: CreateFollowUpInput
) => {
  return prisma.followUp.create({
    data: {
      customerId,
      note: data.note,
      followUpAt: data.followUpAt
        ? new Date(data.followUpAt)
        : null,
    },
  });
};

export const getCustomerFollowUps = async (
  customerId: string
) => {
  return prisma.followUp.findMany({
    where: {
      customerId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};