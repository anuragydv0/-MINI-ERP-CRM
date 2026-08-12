import prisma from "../config/database.js";
import { Prisma, FollowUpStatus } from "../generated/prisma/client.js";

import type {
  CreateFollowUpInput,
  UpdateFollowUpInput,
  UpdateFollowUpStatusInput,
} from "../validators/followup.validator.js";

export const createFollowUp = async (
  customerId: string,
  data: CreateFollowUpInput,
  assignedToId?: string
) => {
  return prisma.followUp.create({
    data: {
      customerId,
      note: data.note,
      followUpAt: data.followUpAt
        ? new Date(data.followUpAt)
        : null,
      assignedToId: assignedToId || data.assignedToId || null,
      status: FollowUpStatus.PENDING,
    },
    include: {
      assignee: {
        select: {
          id: true,
          name: true,
          role: true,
        },
      },
    },
  });
};

export const getFollowUps = async (filters: {
  status?: FollowUpStatus;
  assignedToId?: string;
  customerId?: string;
}) => {
  const where: Prisma.FollowUpWhereInput = {};
  if (filters.status) where.status = filters.status;
  if (filters.assignedToId) where.assignedToId = filters.assignedToId;
  if (filters.customerId) where.customerId = filters.customerId;

  return prisma.followUp.findMany({
    where,
    orderBy: { followUpAt: "asc" },
    include: {
      customer: { select: { id: true, name: true, businessName: true } },
      assignee: { select: { id: true, name: true } },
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
    include: {
      assignee: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
};

export const getFollowUpById = async (id: string) => {
  return prisma.followUp.findUnique({
    where: { id },
    include: {
      assignee: { select: { id: true, name: true } },
    },
  });
};

export const updateFollowUp = async (id: string, data: UpdateFollowUpInput) => {
  const updateData: Prisma.FollowUpUncheckedUpdateInput = {};
  if (data.note !== undefined) updateData.note = data.note;
  if (data.followUpAt !== undefined) {
    updateData.followUpAt = data.followUpAt ? new Date(data.followUpAt) : null;
  }
  if (data.assignedToId !== undefined) {
    updateData.assignedToId = data.assignedToId || null;
  }

  return prisma.followUp.update({
    where: { id },
    data: updateData,
    include: {
      assignee: { select: { id: true, name: true } },
    },
  });
};

export const updateFollowUpStatus = async (id: string, status: FollowUpStatus) => {
  return prisma.followUp.update({
    where: { id },
    data: { status },
    include: {
      assignee: { select: { id: true, name: true } },
    },
  });
};

export const deleteFollowUp = async (id: string) => {
  return prisma.followUp.delete({
    where: { id },
  });
};