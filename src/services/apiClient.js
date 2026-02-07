/**
 * ApiClient - Centralized HTTP client with automatic header injection
 * 
 * Features:
 * - Automatic X-Device-Id header on all requests
 * - Automatic Authorization header when token exists
 * - Optional X-Device-Platform and X-Device-Name headers
 * - Debug logging for all requests (in dev mode)
 */
import axios from 'axios';
import { API_BASE_URL, ENDPOINTS, DEBUG_MODE } from '../config/api';
import { getAuthToken } from './storage';
import { getOrCreateDeviceId, getDevicePlatform, getDeviceName } from './deviceId';
import { getUserIdFromJWT, getEmailFromJWT, getTokenPreview } from '../utils/jwtUtils';

// Create axios instance
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

/**
 * Get all required headers (async)
 * Injects: X-Device-Id, Authorization (if token exists), X-Device-Platform, X-Device-Name
 */
const getInjectedHeaders = async () => {
  const headers = {};
  
  // Always inject device ID
  try {
    const deviceId = await getOrCreateDeviceId();
    headers['X-Device-Id'] = deviceId;
    
    // Optional: device platform and name
    headers['X-Device-Platform'] = getDevicePlatform();
    const deviceName = await getDeviceName();
    headers['X-Device-Name'] = deviceName;
  } catch (error) {
    console.warn('⚠️ [API CLIENT] Could not get device info:', error);
  }
  
  // Inject auth token if available
  try {
    const token = await getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  } catch (error) {
    console.warn('⚠️ [API CLIENT] Could not get auth token:', error);
  }
  
  return headers;
};

/**
 * Log request details for debugging
 */
const logRequest = async (method, url, body, headers) => {
  if (!DEBUG_MODE) return;
  
  const token = await getAuthToken();
  const deviceId = headers['X-Device-Id'] || 'NOT SET';
  const hasAuth = !!headers['Authorization'];
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`📤 [API REQUEST] ${method.toUpperCase()} ${url}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔗 Full URL:', `${API_BASE_URL}${url}`);
  console.log('🆔 Device ID:', deviceId);
  console.log('🔐 Authorization:', hasAuth ? 'YES' : 'NO');
  
  if (hasAuth && token) {
    console.log('🎫 Token preview:', getTokenPreview(token));
    console.log('👤 Token userId:', getUserIdFromJWT(token) || 'NOT FOUND');
    console.log('📧 Token email:', getEmailFromJWT(token) || 'NOT FOUND');
  }
  
  if (body) {
    // Log body but mask sensitive fields
    const safeBody = { ...body };
    if (safeBody.password) safeBody.password = '***';
    console.log('📦 Body:', JSON.stringify(safeBody, null, 2));
  }
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
};

/**
 * Log response details for debugging
 */
const logResponse = (method, url, status, data, error = null) => {
  if (!DEBUG_MODE) return;
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  if (error) {
    console.log(`❌ [API RESPONSE] ${method.toUpperCase()} ${url}`);
    console.log('⚠️ Status:', status || 'NETWORK ERROR');
    console.log('❌ Error:', data?.message || data?.error || error.message);
    if (data) console.log('📦 Response:', JSON.stringify(data, null, 2));
  } else {
    console.log(`✅ [API RESPONSE] ${method.toUpperCase()} ${url}`);
    console.log('✓ Status:', status);
    console.log('📦 Response:', JSON.stringify(data, null, 2));
  }
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
};

/**
 * Make an authenticated API request
 * @param {string} endpoint - API endpoint (e.g., '/api/cards')
 * @param {string} method - HTTP method
 * @param {Object} body - Request body (for POST/PUT)
 * @param {Object} customHeaders - Additional headers
 * @returns {Promise<Object>} - Response data
 */
export const apiRequest = async (endpoint, method = 'GET', body = null, customHeaders = {}) => {
  // Get injected headers
  const injectedHeaders = await getInjectedHeaders();
  
  // Merge headers (custom headers can override)
  const headers = {
    ...injectedHeaders,
    ...customHeaders,
  };
  
  // Log request
  await logRequest(method, endpoint, body, headers);
  
  try {
    const config = {
      method,
      url: endpoint,
      headers,
    };
    
    if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      config.data = body;
    }
    
    const response = await axiosInstance(config);
    
    // Log success
    logResponse(method, endpoint, response.status, response.data);
    
    return response.data;
  } catch (error) {
    const status = error.response?.status;
    const data = error.response?.data;
    
    // Log error
    logResponse(method, endpoint, status, data, error);
    
    // Re-throw with enhanced error
    throw handleApiError(error, `${method} ${endpoint} failed`);
  }
};

/**
 * Handle API errors consistently
 */
const handleApiError = (error, defaultMessage) => {
  if (error.response) {
    const status = error.response.status;
    const message = error.response.data?.message || error.response.data?.error;
    
    switch (status) {
      case 400:
        return new Error(message || 'Invalid request. Please check your input.');
      case 401:
        return new Error(message || 'Authentication failed. Please login again.');
      case 403:
        return new Error(message || 'Access denied.');
      case 404:
        return new Error(message || 'Resource not found.');
      case 409:
        return new Error(message || 'Conflict - resource already exists or was modified.');
      case 500:
        return new Error(message || 'Server error. Please try again later.');
      default:
        return new Error(message || defaultMessage);
    }
  } else if (error.request) {
    return new Error('Network error. Please check your connection.');
  }
  return new Error(defaultMessage);
};

// ============================================
// SPECIFIC API METHODS
// ============================================

/**
 * Mobile login - does NOT send device headers (login endpoint)
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} - { token, expiresAt, userId, email }
 */
export const mobileLogin = async (email, password) => {
  // For login, we still want device ID for registration
  const deviceId = await getOrCreateDeviceId();
  const platform = getDevicePlatform();
  const deviceName = await getDeviceName();
  
  console.log('🔐 [LOGIN] Attempting login for:', email);
  console.log('🆔 [LOGIN] Device ID:', deviceId);
  
  const headers = {
    'X-Device-Id': deviceId,
    'X-Device-Platform': platform,
    'X-Device-Name': deviceName,
    // No Authorization header for login
  };
  
  await logRequest('POST', ENDPOINTS.MOBILE_LOGIN, { email, password: '***' }, headers);
  
  try {
    const response = await axiosInstance.post(ENDPOINTS.MOBILE_LOGIN, {
      email,
      password,
    }, { headers });
    
    logResponse('POST', ENDPOINTS.MOBILE_LOGIN, response.status, response.data);
    return response.data;
  } catch (error) {
    const status = error.response?.status;
    const data = error.response?.data;
    logResponse('POST', ENDPOINTS.MOBILE_LOGIN, status, data, error);
    throw handleApiError(error, 'Login failed');
  }
};

/**
 * Approve 2FA challenge - MAIN QR APPROVAL ENDPOINT
 * @param {string} challengeId - Challenge ID from QR code
 * @returns {Promise<Object>} - Approval result
 */
export const approve2FA = async (challengeId) => {
  console.log('🔐 [APPROVE 2FA] Starting approval for challenge:', challengeId);
  
  // Get device ID for the request body (some backends want it in body too)
  const deviceId = await getOrCreateDeviceId();
  
  // Make the request (headers are auto-injected)
  return await apiRequest(ENDPOINTS.APPROVE_2FA, 'POST', {
    challengeId,
    deviceId, // Also send in body for compatibility
  });
};

/**
 * Register device with backend
 * @returns {Promise<Object>} - Registration result
 */
export const registerDevice = async () => {
  const deviceId = await getOrCreateDeviceId();
  const platform = getDevicePlatform();
  const deviceName = await getDeviceName();
  
  return await apiRequest(ENDPOINTS.REGISTER_DEVICE, 'POST', {
    deviceId,
    deviceName,
    platform,
  });
};

/**
 * Fetch user's cards
 * @returns {Promise<Array>} - List of cards
 */
export const fetchCards = async () => {
  return await apiRequest(ENDPOINTS.CARDS, 'GET');
};

/**
 * Get diagnostics info for debugging
 */
export const getDiagnosticsInfo = async () => {
  const deviceId = await getOrCreateDeviceId();
  const token = await getAuthToken();
  const platform = getDevicePlatform();
  const deviceName = await getDeviceName();
  
  return {
    baseUrl: API_BASE_URL,
    deviceId,
    devicePlatform: platform,
    deviceName,
    tokenPresent: !!token,
    tokenPreview: token ? getTokenPreview(token) : 'NONE',
    tokenUserId: token ? getUserIdFromJWT(token) : null,
    tokenEmail: token ? getEmailFromJWT(token) : null,
    debugMode: DEBUG_MODE,
  };
};

export default {
  apiRequest,
  mobileLogin,
  approve2FA,
  registerDevice,
  fetchCards,
  getDiagnosticsInfo,
};
