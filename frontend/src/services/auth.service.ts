import { apiClient } from './api';
import type { AuthResponse, AuthUser, LoginInput } from '../types/auth';
import type { ApiResponse } from '../types/api';

export const authService = {
  login: async (credentials: LoginInput): Promise<ApiResponse<AuthResponse>> => {
    return apiClient.post('/auth/login', credentials);
  },

  getCurrentUser: async (): Promise<ApiResponse<AuthUser>> => {
    return apiClient.get('/auth/me', {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
  }
};
