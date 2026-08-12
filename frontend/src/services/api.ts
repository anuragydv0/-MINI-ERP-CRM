import axios, { AxiosError, type InternalAxiosRequestConfig, type AxiosResponse } from 'axios';
import type { ApiError } from '../types/api';
import { getToken, removeToken } from '../utils/token';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request Interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // We will retrieve the token from localStorage directly for now.
    const token = getToken();
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response.data; // Only return the actual data payload
  },
  (error: AxiosError) => {
    const customError: ApiError = {
      message: 'An unexpected error occurred',
      status: error.response?.status,
    };

    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      const data = error.response.data as Record<string, unknown>;
      customError.message = typeof data?.message === 'string' ? data.message : customError.message;
      customError.errors = data?.errors;

      // Handle specific status codes if needed
      switch (error.response.status) {
        case 401:
          // Token expired or invalid. Notify AuthContext.
          removeToken();
          window.dispatchEvent(new Event('auth:unauthorized'));
          break;
        case 403:
          customError.message = 'You do not have permission to perform this action.';
          break;
        case 404:
          customError.message = customError.message !== 'An unexpected error occurred' 
            ? customError.message 
            : 'The requested resource was not found.';
          break;
        case 422:
          customError.message = 'Validation failed. Please check your inputs.';
          break;
        case 500:
          customError.message = 'Server error. Please try again later.';
          break;
      }
    } else if (error.request) {
      // The request was made but no response was received
      customError.message = 'No response from server. Please check your network connection.';
    }

    return Promise.reject(customError);
  }
);
