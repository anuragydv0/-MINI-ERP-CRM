import { z } from "zod";

export const createCustomerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Customer name must be at least 2 characters"),

  mobile: z
    .string()
    .trim()
    .min(10, "Mobile number must be at least 10 characters"),

  email: z
    .string()
    .trim()
    .email("Invalid email address")
    .optional()
    .or(z.literal("")),

  businessName: z
    .string()
    .trim()
    .optional(),

  gstNumber: z
    .string()
    .trim()
    .optional(),

  customerType: z.enum([
    "RETAIL",
    "WHOLESALE",
    "DISTRIBUTOR",
  ]),

  address: z
    .string()
    .trim()
    .min(5, "Address is required"),

  status: z
    .enum(["LEAD", "ACTIVE", "INACTIVE"])
    .optional(),

  followUpDate: z
    .string()
    .datetime()
    .optional()
    .or(z.literal("")),

  notes: z
    .string()
    .trim()
    .optional(),
});

export const updateCustomerSchema =
  createCustomerSchema.partial();

export type CreateCustomerInput =
  z.infer<typeof createCustomerSchema>;

export type UpdateCustomerInput =
  z.infer<typeof updateCustomerSchema>;


 export const customerListQuerySchema = z.object({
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
    .enum(["LEAD", "ACTIVE", "INACTIVE"])
    .optional(),

  customerType: z
    .enum(["RETAIL", "WHOLESALE", "DISTRIBUTOR"])
    .optional(),
});

export type CustomerListQuery = z.infer<
  typeof customerListQuerySchema
>;