import { z } from "zod";

export const stockInSchema = z.object({
  quantity: z.coerce
    .number()
    .int()
    .positive("Quantity must be greater than 0"),

  reason: z
    .string()
    .trim()
    .min(1, "Reason is required"),
});

export type StockInInput = z.infer<
  typeof stockInSchema
>;
export const stockOutSchema = z.object({
  quantity: z.coerce
    .number()
    .int()
    .positive("Quantity must be greater than 0"),

  reason: z
    .string()
    .trim()
    .min(1, "Reason is required"),
});

export type StockOutInput = z.infer<
  typeof stockOutSchema
>;