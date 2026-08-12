import { apiClient } from './api';
import type { ApiResponse, PaginatedResponse } from '../types/api';
import type { Challan, CreateChallanInput, ChallanListQuery, ChallanSummary } from '../types/challan';

export const challanService = {
  getChallans: async (params?: ChallanListQuery): Promise<PaginatedResponse<Challan>> => {
    return apiClient.get('/challans', { params });
  },

  getChallanSummary: async (): Promise<ApiResponse<ChallanSummary>> => {
    return apiClient.get('/challans/summary');
  },

  getChallanById: async (id: string): Promise<ApiResponse<Challan>> => {
    return apiClient.get(`/challans/${id}`);
  },

  createChallan: async (data: CreateChallanInput): Promise<ApiResponse<Challan>> => {
    return apiClient.post('/challans', data);
  },

  confirmChallan: async (id: string): Promise<ApiResponse<Challan>> => {
    return apiClient.post(`/challans/${id}/confirm`);
  },

  cancelChallan: async (id: string): Promise<ApiResponse<Challan>> => {
    return apiClient.post(`/challans/${id}/cancel`);
  }
};
