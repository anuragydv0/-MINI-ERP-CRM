import { apiClient } from './api';
import type { ApiResponse, PaginatedResponse } from '../types/api';
import type { Customer, CreateCustomerInput, UpdateCustomerInput, CustomerListQuery } from '../types/customer';

export const customerService = {
  getCustomers: async (params?: CustomerListQuery): Promise<PaginatedResponse<Customer>> => {
    return apiClient.get('/customers', { params });
  },

  getCustomerById: async (id: string): Promise<ApiResponse<Customer>> => {
    return apiClient.get(`/customers/${id}`);
  },

  createCustomer: async (data: CreateCustomerInput): Promise<ApiResponse<Customer>> => {
    return apiClient.post('/customers', data);
  },

  updateCustomer: async (id: string, data: UpdateCustomerInput): Promise<ApiResponse<Customer>> => {
    return apiClient.put(`/customers/${id}`, data);
  },

  deleteCustomer: async (id: string): Promise<ApiResponse<null>> => {
    return apiClient.delete(`/customers/${id}`);
  }
};
