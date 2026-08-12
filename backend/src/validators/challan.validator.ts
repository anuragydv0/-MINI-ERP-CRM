import { z } from "zod";

// ========================================
// CREATE CHALLAN
// ========================================

export const createChallanSchema = z.object({
  customerId: z
    .string()
    .uuid("Invalid customer ID"),

  items: z
    .array(
      z.object({
        productId: z
          .string()
          .uuid("Invalid product ID"),

        quantity: z.coerce
          .number()
          .int()
          .positive(
            "Quantity must be greater than 0"
          ),
      })
    )
    .min(1, "At least one product is required"),
});

export type CreateChallanInput = z.infer<
  typeof createChallanSchema
>;

// ========================================
// CHALLAN LIST QUERY
// ========================================

export const challanListQuerySchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(10),

  search: z
    .string()
    .trim()
    .optional(),

  status: z
    .enum([
      "DRAFT",
      "CONFIRMED",
      "CANCELLED",
    ])
    .optional(),
});

export type ChallanListQuery = z.infer<
  typeof challanListQuerySchema
>;