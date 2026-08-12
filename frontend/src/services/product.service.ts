import { apiClient } from './api';
import type { ApiResponse, PaginatedResponse } from '../types/api';
import type { Product, CreateProductInput, UpdateProductInput, ProductListQuery } from '../types/product';

export const productService = {
  getProducts: async (params?: ProductListQuery): Promise<PaginatedResponse<Product>> => {
    return apiClient.get('/products', { params });
  },

  getProductById: async (id: string): Promise<ApiResponse<Product>> => {
    return apiClient.get(`/products/${id}`);
  },

  getLowStockProducts: async (): Promise<ApiResponse<Product[]>> => {
    return apiClient.get('/products/low-stock');
  },

  createProduct: async (data: CreateProductInput): Promise<ApiResponse<Product>> => {
    return apiClient.post('/products', data);
  },

  updateProduct: async (id: string, data: UpdateProductInput): Promise<ApiResponse<Product>> => {
    return apiClient.put(`/products/${id}`, data);
  },

  deleteProduct: async (id: string): Promise<ApiResponse<null>> => {
    return apiClient.delete(`/products/${id}`);
  }
};
