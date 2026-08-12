import { apiClient } from './api';
import type { ApiResponse } from '../types/api';
import type { Product } from '../types/product';
import type { StockInInput, StockOutInput, StockMovement } from '../types/inventory';

export const inventoryService = {
  getLowStockProducts: async (): Promise<ApiResponse<Product[]>> => {
    return apiClient.get('/products/low-stock');
  },

  stockIn: async (productId: string, data: StockInInput): Promise<ApiResponse<StockMovement>> => {
    return apiClient.post(`/products/${productId}/stock-in`, data);
  },

  stockOut: async (productId: string, data: StockOutInput): Promise<ApiResponse<StockMovement>> => {
    return apiClient.post(`/products/${productId}/stock-out`, data);
  },

  getStockMovements: async (productId: string): Promise<ApiResponse<StockMovement[]>> => {
    return apiClient.get(`/products/${productId}/stock-movements`);
  }
};
