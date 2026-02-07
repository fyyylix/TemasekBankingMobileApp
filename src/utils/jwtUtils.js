/**
 * JWT Utilities - Decode JWT tokens for debugging
 * WARNING: This is for debugging only. Never verify tokens client-side.
 */

/**
 * Decode JWT payload (without verification - for debugging only)
 * @param {string} token - JWT token string
 * @returns {Object|null} - Decoded payload or null if invalid
 */
export const decodeJWT = (token) => {
  try {
    if (!token || typeof token !== 'string') return null;
    
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const payload = parts[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('JWT decode error:', error);
    return null;
  }
};

/**
 * Extract userId from JWT (handles multiple claim formats)
 * @param {string} token - JWT token
 * @returns {string|null} - User ID or null
 */
export const getUserIdFromJWT = (token) => {
  const payload = decodeJWT(token);
  if (!payload) return null;
  
  return (
    payload.sub ||
    payload.userId ||
    payload.NameIdentifier ||
    payload.nameid ||
    payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ||
    null
  );
};

/**
 * Extract email from JWT
 * @param {string} token - JWT token
 * @returns {string|null} - Email or null
 */
export const getEmailFromJWT = (token) => {
  const payload = decodeJWT(token);
  if (!payload) return null;
  
  return (
    payload.email ||
    payload.Email ||
    payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ||
    null
  );
};

/**
 * Get safe token preview (last 6 chars) - NEVER log full token
 * @param {string} token - JWT token
 * @returns {string} - Safe preview string
 */
export const getTokenPreview = (token) => {
  if (!token) return 'NONE';
  return `...${token.slice(-6)}`;
};

/**
 * Check if token is expired
 * @param {string} token - JWT token
 * @returns {boolean} - True if expired
 */
export const isTokenExpired = (token) => {
  const payload = decodeJWT(token);
  if (!payload || !payload.exp) return true;
  
  const now = Math.floor(Date.now() / 1000);
  return payload.exp < now;
};

/**
 * Get token expiration time
 * @param {string} token - JWT token
 * @returns {Date|null} - Expiration date or null
 */
export const getTokenExpiration = (token) => {
  const payload = decodeJWT(token);
  if (!payload || !payload.exp) return null;
  
  return new Date(payload.exp * 1000);
};
