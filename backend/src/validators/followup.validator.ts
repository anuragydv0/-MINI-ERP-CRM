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
});

export type CreateFollowUpInput = z.infer<
  typeof createFollowUpSchema
>;