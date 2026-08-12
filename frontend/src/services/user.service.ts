import { apiClient } from './api';
import type { ApiResponse } from '../types/api';

export interface AssignableUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export const userService = {
  getAssignableUsers: async (): Promise<ApiResponse<AssignableUser[]>> => {
    return apiClient.get('/users/assignable');
  }
};
