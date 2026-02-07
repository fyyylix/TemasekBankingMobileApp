/**
 * Auth Service - Handles login/logout with proper token and state management
 */
import { mobileLogin as apiMobileLogin } from './apiClient';
import { saveAuthToken, saveUserData, clearStorage, clearChallengeCache } from './storage';
import { getUserIdFromJWT, getEmailFromJWT, getTokenPreview } from '../utils/jwtUtils';

/**
 * Login with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} - Login result with user info
 */
export const login = async (email, password) => {
  console.log('🔐 [AUTH] Initiating login for:', email);
  
  try {
    // Call mobile login API
    const data = await apiMobileLogin(email, password);
    
    console.log('📥 [AUTH] Login response fields:', Object.keys(data || {}));
    
    // Extract token from response (handle multiple formats)
    const token = data?.token || data?.jwt || data?.accessToken || data?.access_token;
    
    if (!token) {
      console.error('❌ [AUTH] No token in response!');
      throw new Error('Invalid response: no token received');
    }
    
    const tokenString = typeof token === 'string' ? token : String(token);
    
    // Decode token for user info
    const userId = getUserIdFromJWT(tokenString);
    const tokenEmail = getEmailFromJWT(tokenString);
    const preview = getTokenPreview(tokenString);
    
    console.log('✅ [AUTH] Login successful!', {
      email,
      tokenPreview: preview,
      decodedUserId: userId,
      decodedEmail: tokenEmail,
    });
    
    // Save token and user data
    await saveAuthToken(tokenString);
    await saveUserData({
      token: tokenString,
      userId,
      email: tokenEmail || email,
      expiresAt: data?.expiresAt,
    });
    
    // Clear any cached challenge ID from previous sessions
    await clearChallengeCache();
    
    console.log('💾 [AUTH] Token and user data saved');
    
    return {
      token: tokenString,
      userId,
      email: tokenEmail || email,
      success: true,
    };
  } catch (error) {
    console.error('❌ [AUTH] Login failed:', error.message);
    throw error;
  }
};

/**
 * Logout - Clear all auth data and challenge cache
 */
export const logout = async () => {
  console.log('🚪 [AUTH] Logging out...');
  
  try {
    // Clear all stored data (token, user data, challenge cache)
    await clearStorage();
    
    console.log('✅ [AUTH] Logout complete');
  } catch (error) {
    console.error('❌ [AUTH] Logout error:', error);
    // Still throw so UI can handle
    throw error;
  }
};
