import { z } from "zod";

export const createFollowUpSchema = z.object({
  note: z
    .string()
    .trim()
    .min(1, "Follow-up note is required"),

  followUpAt: z
    .string()
    .datetime()
    .optional()
    .or(z.literal("")),
    
  assignedToId: z
    .string()
    .uuid("Invalid User ID")
    .optional()
    .or(z.literal("")),
});

export type CreateFollowUpInput = z.infer<
  typeof createFollowUpSchema
>;

export const updateFollowUpSchema = z.object({
  note: z
    .string()
    .trim()
    .min(1, "Follow-up note is required")
    .optional(),

  followUpAt: z
    .string()
    .datetime()
    .optional()
    .or(z.literal("")),

  assignedToId: z
    .string()
    .uuid("Invalid User ID")
    .optional()
    .or(z.literal("")),
});

export type UpdateFollowUpInput = z.infer<
  typeof updateFollowUpSchema
>;

export const updateFollowUpStatusSchema = z.object({
  status: z.enum(["PENDING", "COMPLETED", "CANCELLED"]),
});

export type UpdateFollowUpStatusInput = z.infer<
  typeof updateFollowUpStatusSchema
>;