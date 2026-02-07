/**
 * API Configuration
 * 
 * IMPORTANT: Update API_BASE_URL based on your environment:
 * 
 * For Android Emulator:
 *   - Use 'http://10.0.2.2:5000' to connect to localhost
 * 
 * For iOS Simulator:
 *   - Use 'http://localhost:5000' to connect to localhost
 * 
 * For Physical Device:
 *   - Use your computer's local IP: 'http://192.168.x.x:5000'
 *   - Or use ngrok: 'https://your-subdomain.ngrok-free.dev'
 * 
 * Production:
 *   - Use your production API URL
 */

// TODO: Update this URL for your environment
export const API_BASE_URL = 'https://arnette-unoxidative-darin.ngrok-free.dev';

// Set to true to enable debug logging
export const DEBUG_MODE = __DEV__;

// API Endpoints
export const ENDPOINTS = {
  // Auth
  MOBILE_LOGIN: '/api/auth/mobile-login',
  
  // Device registration
  REGISTER_DEVICE: '/api/devices/register',
  
  // QR 2FA
  APPROVE_2FA: '/api/qr-2fa/approve',
  
  // Cards (if implemented)
  CARDS: '/api/cards',
  
  // Transactions (if implemented)
  TRANSACTIONS: '/api/transactions',
};

/**
 * Get environment info for diagnostics
 */
export const getEnvironmentInfo = () => {
  return {
    baseUrl: API_BASE_URL,
    debugMode: DEBUG_MODE,
    isDev: __DEV__,
  };
};
