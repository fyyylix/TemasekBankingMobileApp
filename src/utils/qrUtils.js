/**
 * QR Code Token Utilities
 * Handles QR code data parsing, validation, and token management
 */

// Token expiry time in minutes
const TOKEN_EXPIRY_MINUTES = 5;

/**
 * Parse QR code data
 * @param {string} rawData - Raw QR code data
 * @returns {Object} Parsed QR data
 */
export const parseQRCode = (rawData) => {
  try {
    // Try to parse as JSON first
    const parsed = JSON.parse(rawData);
    return {
      success: true,
      data: {
        token: parsed.token || parsed.t,
        expiresAt: parsed.expiresAt || parsed.exp,
        issuedAt: parsed.issuedAt || parsed.iat,
        sessionId: parsed.sessionId || parsed.sid,
        bankCode: parsed.bankCode || 'DEFAULT',
      },
    };
  } catch (e) {
    // If not JSON, check if it's a valid token string
    if (rawData && rawData.length > 10) {
      return {
        success: true,
        data: {
          token: rawData,
          expiresAt: null,
          issuedAt: null,
          sessionId: null,
          bankCode: 'DEFAULT',
        },
      };
    }
    return {
      success: false,
      error: 'Invalid QR code format',
    };
  }
};

/**
 * Validate token expiry
 * @param {string} expiresAt - Expiry timestamp
 * @returns {Object} Validation result
 */
export const validateTokenExpiry = (expiresAt) => {
  if (!expiresAt) {
    // No expiry set, assume valid
    return { valid: true };
  }

  const expiryTime = new Date(expiresAt).getTime();
  const now = Date.now();

  if (now > expiryTime) {
    const expiredMinutesAgo = Math.floor((now - expiryTime) / 60000);
    return {
      valid: false,
      expired: true,
      message: `QR code expired ${expiredMinutesAgo} minute(s) ago`,
    };
  }

  const remainingSeconds = Math.floor((expiryTime - now) / 1000);
  return {
    valid: true,
    remainingSeconds,
    message: `QR code valid for ${remainingSeconds} seconds`,
  };
};

/**
 * Generate a mock QR code token for testing
 * @returns {Object} Mock QR data
 */
export const generateMockQRToken = () => {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + TOKEN_EXPIRY_MINUTES * 60000);
  
  return {
    token: `MOCK_TOKEN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    issuedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    sessionId: `SESSION_${Math.random().toString(36).substr(2, 9)}`,
    bankCode: 'SECUREBANK',
  };
};

/**
 * Validate QR code data structure
 * @param {Object} qrData - Parsed QR data
 * @returns {Object} Validation result
 */
export const validateQRStructure = (qrData) => {
  const errors = [];

  if (!qrData.token) {
    errors.push('Missing token');
  }

  if (qrData.token && qrData.token.length < 10) {
    errors.push('Token too short');
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
    };
  }

  return { valid: true };
};

/**
 * Get formatted remaining time
 * @param {number} seconds - Remaining seconds
 * @returns {string} Formatted time string
 */
export const formatRemainingTime = (seconds) => {
  if (seconds <= 0) return 'Expired';
  
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }
  return `${remainingSeconds}s`;
};

export default {
  parseQRCode,
  validateTokenExpiry,
  generateMockQRToken,
  validateQRStructure,
  formatRemainingTime,
};
