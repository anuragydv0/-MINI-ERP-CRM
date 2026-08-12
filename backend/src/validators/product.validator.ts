import { z } from "zod";

export const createProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters"),

  sku: z
    .string()
    .trim()
    .min(1, "SKU is required"),

  category: z
    .string()
    .trim()
    .min(1, "Category is required"),

  unitPrice: z.coerce
    .number()
    .positive("Unit price must be greater than 0"),

  currentStock: z.coerce
    .number()
    .int()
    .min(0, "Current stock cannot be negative")
    .default(0),

  minimumStock: z.coerce
    .number()
    .int()
    .min(0, "Minimum stock cannot be negative")
    .default(0),

  warehouse: z
    .string()
    .trim()
    .min(1, "Warehouse is required"),
});

export const updateProductSchema =
  createProductSchema.partial();

export const productListQuerySchema = z.object({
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

  category: z
    .string()
    .trim()
    .optional(),

  warehouse: z
    .string()
    .trim()
    .optional(),
});

export type CreateProductInput =
  z.infer<typeof createProductSchema>;

export type UpdateProductInput =
  z.infer<typeof updateProductSchema>;

export type ProductListQuery =
  z.infer<typeof productListQuerySchema>;