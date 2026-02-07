/**
 * QR Code Parser - Extract challengeId from QR code data
 * Supports multiple formats for flexibility
 */

/**
 * Parse QR code data and extract challengeId
 * Supports multiple formats:
 * 1. Plain string: "c2fa_xxx"
 * 2. JSON: {"v":1,"challengeId":"c2fa_xxx"}
 * 3. Query string: "v=1&challengeId=c2fa_xxx" or "c=c2fa_xxx"
 * 
 * @param {string} qrData - Raw QR code data
 * @returns {string|null} - Extracted challengeId or null if invalid
 */
export const parseQRCode = (qrData) => {
  if (!qrData || typeof qrData !== 'string') {
    console.log('📱 [QR PARSER] Invalid input:', typeof qrData);
    return null;
  }

  const trimmedData = qrData.trim();
  console.log('📱 [QR PARSER] Parsing:', trimmedData.substring(0, 50) + (trimmedData.length > 50 ? '...' : ''));

  // Format 1: Plain string starting with "c2fa_"
  if (trimmedData.startsWith('c2fa_')) {
    console.log('📱 [QR PARSER] Format: Plain c2fa_ string');
    return trimmedData;
  }

  // Format 2: JSON object
  if (trimmedData.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmedData);
      if (parsed.challengeId && parsed.challengeId.startsWith('c2fa_')) {
        console.log('📱 [QR PARSER] Format: JSON with challengeId');
        return parsed.challengeId;
      }
    } catch (error) {
      console.log('📱 [QR PARSER] Failed to parse as JSON:', error.message);
    }
  }

  // Format 3: Query string
  if (trimmedData.includes('=')) {
    try {
      const params = new URLSearchParams(trimmedData);
      
      // Try "challengeId" parameter
      const challengeId = params.get('challengeId');
      if (challengeId && challengeId.startsWith('c2fa_')) {
        console.log('📱 [QR PARSER] Format: Query string with challengeId param');
        return challengeId;
      }
      
      // Try "c" parameter (short form)
      const shortChallenge = params.get('c');
      if (shortChallenge && shortChallenge.startsWith('c2fa_')) {
        console.log('📱 [QR PARSER] Format: Query string with c param');
        return shortChallenge;
      }
    } catch (error) {
      console.log('📱 [QR PARSER] Failed to parse query string:', error.message);
    }
  }

  console.log('📱 [QR PARSER] No valid challengeId found');
  return null;
};

/**
 * Validate challengeId format
 * @param {string} challengeId
 * @returns {boolean}
 */
export const isValidChallengeId = (challengeId) => {
  return (
    typeof challengeId === 'string' &&
    challengeId.startsWith('c2fa_') &&
    challengeId.length > 5
  );
};
