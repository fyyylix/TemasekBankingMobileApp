/**
 * DeviceIdProvider - Generates and stores a stable device ID (UUID v4)
 * The device ID persists across app restarts and is used to identify the device
 * for 2FA authentication with the backend.
 */
import * as SecureStore from 'expo-secure-store';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import { Platform } from 'react-native';
import * as Device from 'expo-device';

const DEVICE_ID_KEY = 'stable_device_id';

/**
 * Generate a UUID v4 device ID
 */
const generateDeviceId = () => {
  return uuidv4();
};

/**
 * Get or create a stable device ID
 * - On first call: generates UUID v4 and stores it
 * - On subsequent calls: returns the stored ID
 * @returns {Promise<string>} The device ID
 */
export const getOrCreateDeviceId = async () => {
  try {
    // Try to get existing device ID
    let deviceId = await SecureStore.getItemAsync(DEVICE_ID_KEY);
    
    if (!deviceId) {
      // Generate new UUID v4
      deviceId = generateDeviceId();
      console.log('🆔 [DEVICE ID] Generated new device ID:', deviceId);
      
      // Store it persistently
      await SecureStore.setItemAsync(DEVICE_ID_KEY, deviceId);
      console.log('💾 [DEVICE ID] Stored new device ID');
    } else {
      console.log('🆔 [DEVICE ID] Using existing device ID:', deviceId);
    }
    
    return deviceId;
  } catch (error) {
    console.error('❌ [DEVICE ID] Error getting/creating device ID:', error);
    // Fallback: generate a new one but don't persist (will be regenerated next time)
    const fallbackId = generateDeviceId();
    console.warn('⚠️ [DEVICE ID] Using fallback ID (not persisted):', fallbackId);
    return fallbackId;
  }
};

/**
 * Get device platform (ios/android)
 */
export const getDevicePlatform = () => {
  return Platform.OS;
};

/**
 * Get device name for registration
 */
export const getDeviceName = async () => {
  try {
    const deviceName = Device.deviceName || `${Device.brand || 'Unknown'} ${Device.modelName || 'Device'}`;
    return deviceName;
  } catch (error) {
    console.warn('⚠️ [DEVICE] Could not get device name:', error);
    return Platform.OS === 'ios' ? 'iOS Device' : 'Android Device';
  }
};

/**
 * Get all device info for debugging
 */
export const getDeviceInfo = async () => {
  const deviceId = await getOrCreateDeviceId();
  const deviceName = await getDeviceName();
  const platform = getDevicePlatform();
  
  return {
    deviceId,
    deviceName,
    platform,
    osVersion: Platform.Version,
  };
};

/**
 * Clear device ID (use carefully - only for debugging/reset)
 */
export const clearDeviceId = async () => {
  try {
    await SecureStore.deleteItemAsync(DEVICE_ID_KEY);
    console.log('🗑️ [DEVICE ID] Cleared device ID');
  } catch (error) {
    console.error('❌ [DEVICE ID] Error clearing device ID:', error);
  }
};

export default {
  getOrCreateDeviceId,
  getDevicePlatform,
  getDeviceName,
  getDeviceInfo,
  clearDeviceId,
};
