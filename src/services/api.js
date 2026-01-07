import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Base URL for API - Update this with your actual backend URL
const API_BASE_URL = 'https://your-banking-api.com/api';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          // Token expired or invalid
          return Promise.reject({
            code: 'UNAUTHORIZED',
            message: data.message || 'Session expired. Please login again.',
          });
        case 403:
          return Promise.reject({
            code: 'FORBIDDEN',
            message: data.message || 'Access denied.',
          });
        case 404:
          return Promise.reject({
            code: 'NOT_FOUND',
            message: data.message || 'Resource not found.',
          });
        case 410:
          // Token expired (QR code expired)
          return Promise.reject({
            code: 'TOKEN_EXPIRED',
            message: data.message || 'QR code has expired. Please generate a new one.',
          });
        case 422:
          return Promise.reject({
            code: 'VALIDATION_ERROR',
            message: data.message || 'Invalid data provided.',
          });
        case 500:
          return Promise.reject({
            code: 'SERVER_ERROR',
            message: 'Server error. Please try again later.',
          });
        default:
          return Promise.reject({
            code: 'ERROR',
            message: data.message || 'An error occurred.',
          });
      }
    } else if (error.request) {
      // Request made but no response
      return Promise.reject({
        code: 'NETWORK_ERROR',
        message: 'Network error. Please check your connection.',
      });
    } else {
      return Promise.reject({
        code: 'REQUEST_ERROR',
        message: error.message || 'Failed to make request.',
      });
    }
  }
);

// API Service methods
const ApiService = {
  /**
   * Verify QR code token with backend
   * @param {string} qrToken - The token extracted from QR code
   * @returns {Promise<Object>} - User data and auth token
   */
  verifyQRToken: async (qrToken) => {
    try {
      const response = await apiClient.post('/auth/qr-verify', {
        token: qrToken,
        timestamp: Date.now(),
      });
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error,
      };
    }
  },

  /**
   * Get user profile information
   * @returns {Promise<Object>} - User profile data
   */
  getUserProfile: async () => {
    try {
      const response = await apiClient.get('/user/profile');
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error,
      };
    }
  },

  /**
   * Get user account information
   * @returns {Promise<Object>} - Account data
   */
  getAccountInfo: async () => {
    try {
      const response = await apiClient.get('/user/account');
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error,
      };
    }
  },

  /**
   * Get recent transactions
   * @param {number} limit - Number of transactions to fetch
   * @returns {Promise<Object>} - Transaction list
   */
  getTransactions: async (limit = 10) => {
    try {
      const response = await apiClient.get(`/user/transactions?limit=${limit}`);
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error,
      };
    }
  },

  /**
   * Logout user and invalidate session
   * @returns {Promise<Object>} - Logout status
   */
  logout: async () => {
    try {
      const response = await apiClient.post('/auth/logout');
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      // Still return success for logout to clear local data
      return {
        success: true,
        data: null,
      };
    }
  },

  /**
   * Refresh authentication token
   * @returns {Promise<Object>} - New token
   */
  refreshToken: async () => {
    try {
      const response = await apiClient.post('/auth/refresh');
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error,
      };
    }
  },
};

export default ApiService;
