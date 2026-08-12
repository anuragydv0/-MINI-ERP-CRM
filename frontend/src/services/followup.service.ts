import { apiClient } from './api';
import type { ApiResponse } from '../types/api';
import type { 
  FollowUp, 
  CreateFollowUpInput, 
  UpdateFollowUpInput, 
  FollowUpStatus 
} from '../types/followup';

export const followupService = {
  // Global / Dashboard fetch
  getFollowUps: async (): Promise<ApiResponse<FollowUp[]>> => {
    return apiClient.get('/followups');
  },

  // Customer specific fetch
  getCustomerFollowUps: async (customerId: string): Promise<ApiResponse<FollowUp[]>> => {
    return apiClient.get(`/customers/${customerId}/follow-ups`);
  },

  getFollowUpById: async (id: string): Promise<ApiResponse<FollowUp>> => {
    return apiClient.get(`/followups/${id}`);
  },

  createFollowUp: async (customerId: string, data: CreateFollowUpInput): Promise<ApiResponse<FollowUp>> => {
    return apiClient.post(`/customers/${customerId}/follow-ups`, data);
  },

  updateFollowUp: async (id: string, data: UpdateFollowUpInput): Promise<ApiResponse<FollowUp>> => {
    return apiClient.put(`/followups/${id}`, data);
  },

  updateFollowUpStatus: async (id: string, status: FollowUpStatus): Promise<ApiResponse<FollowUp>> => {
    return apiClient.patch(`/followups/${id}/status`, { status });
  },

  deleteFollowUp: async (id: string): Promise<ApiResponse<null>> => {
    return apiClient.delete(`/followups/${id}`);
  }
};
