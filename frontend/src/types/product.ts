export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  unitPrice: number; // Stored as Decimal in backend, parse as number in frontend
  currentStock: number;
  minimumStock: number;
  warehouse: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductInput {
  name: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock?: number;
  minimumStock?: number;
  warehouse: string;
}

export type UpdateProductInput = Partial<CreateProductInput>;

export interface ProductListQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  warehouse?: string;
}
