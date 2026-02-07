/**
 * Storage Service - Handles secure storage of auth tokens and user data
 * Uses expo-secure-store for persistent, encrypted storage
 */
import * as SecureStore from 'expo-secure-store';

const KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_ID: 'user_id',
  USER_EMAIL: 'user_email',
  TOKEN_EXPIRES_AT: 'token_expires_at',
  CACHED_CHALLENGE_ID: 'cached_challenge_id',
};

/**
 * Save auth token
 * @param {string} token - JWT token
 */
export const saveAuthToken = async (token) => {
  try {
    await SecureStore.setItemAsync(KEYS.AUTH_TOKEN, token);
    console.log('💾 [STORAGE] Auth token saved');
  } catch (error) {
    console.error('❌ [STORAGE] Error saving auth token:', error);
    throw error;
  }
};

/**
 * Get auth token
 * @returns {Promise<string|null>} - JWT token or null
 */
export const getAuthToken = async () => {
  try {
    const token = await SecureStore.getItemAsync(KEYS.AUTH_TOKEN);
    return token;
  } catch (error) {
    console.error('❌ [STORAGE] Error getting auth token:', error);
    return null;
  }
};

/**
 * Save user data after login
 * @param {Object} userData - User data object
 */
export const saveUserData = async ({ token, expiresAt, userId, email }) => {
  try {
    if (token) await SecureStore.setItemAsync(KEYS.AUTH_TOKEN, token);
    if (expiresAt) await SecureStore.setItemAsync(KEYS.TOKEN_EXPIRES_AT, expiresAt);
    if (userId) await SecureStore.setItemAsync(KEYS.USER_ID, userId);
    if (email) await SecureStore.setItemAsync(KEYS.USER_EMAIL, email);
    console.log('💾 [STORAGE] User data saved');
  } catch (error) {
    console.error('❌ [STORAGE] Error saving user data:', error);
    throw error;
  }
};

/**
 * Get user data
 * @returns {Promise<Object>} - User data object
 */
export const getUserData = async () => {
  try {
    const token = await SecureStore.getItemAsync(KEYS.AUTH_TOKEN);
    const userId = await SecureStore.getItemAsync(KEYS.USER_ID);
    const email = await SecureStore.getItemAsync(KEYS.USER_EMAIL);
    const expiresAt = await SecureStore.getItemAsync(KEYS.TOKEN_EXPIRES_AT);
    
    return {
      token,
      userId,
      email,
      expiresAt,
      isLoggedIn: !!token,
    };
  } catch (error) {
    console.error('❌ [STORAGE] Error getting user data:', error);
    return {
      token: null,
      userId: null,
      email: null,
      expiresAt: null,
      isLoggedIn: false,
    };
  }
};

/**
 * Cache challenge ID (for debugging/recovery)
 * @param {string} challengeId - Challenge ID from QR code
 */
export const cacheChallengeId = async (challengeId) => {
  try {
    await SecureStore.setItemAsync(KEYS.CACHED_CHALLENGE_ID, challengeId);
    console.log('💾 [STORAGE] Challenge ID cached');
  } catch (error) {
    console.error('❌ [STORAGE] Error caching challenge ID:', error);
  }
};

/**
 * Get cached challenge ID
 * @returns {Promise<string|null>} - Cached challenge ID or null
 */
export const getCachedChallengeId = async () => {
  try {
    return await SecureStore.getItemAsync(KEYS.CACHED_CHALLENGE_ID);
  } catch (error) {
    console.error('❌ [STORAGE] Error getting cached challenge ID:', error);
    return null;
  }
};

/**
 * Clear challenge ID cache
 */
export const clearChallengeCache = async () => {
  try {
    await SecureStore.deleteItemAsync(KEYS.CACHED_CHALLENGE_ID);
    console.log('🗑️ [STORAGE] Challenge ID cache cleared');
  } catch (error) {
    console.error('❌ [STORAGE] Error clearing challenge cache:', error);
  }
};

/**
 * Clear all stored data (logout)
 * Clears token, user data, and challenge cache
 * Note: Device ID is NOT cleared (persists across logins)
 */
export const clearStorage = async () => {
  try {
    await SecureStore.deleteItemAsync(KEYS.AUTH_TOKEN);
    await SecureStore.deleteItemAsync(KEYS.USER_ID);
    await SecureStore.deleteItemAsync(KEYS.USER_EMAIL);
    await SecureStore.deleteItemAsync(KEYS.TOKEN_EXPIRES_AT);
    await SecureStore.deleteItemAsync(KEYS.CACHED_CHALLENGE_ID);
    // Also clear old 'jwt' key if it exists (migration)
    await SecureStore.deleteItemAsync('jwt');
    console.log('🗑️ [STORAGE] All auth data cleared');
  } catch (error) {
    console.error('❌ [STORAGE] Error clearing storage:', error);
    throw error;
  }
};
