/**
 * Transaction Service - Handle payment transactions
 */
import { apiRequest } from './apiClient';
import TransactionRequest from '../models/TransactionRequest';
import TransactionResult from '../models/TransactionResult';

/**
 * Submit a payment transaction
 * @param {string} cardId - Card ID to charge
 * @param {number} amount - Amount in SGD
 * @param {string} merchantName - Merchant name
 * @param {string} idempotencyKey - Unique key to prevent duplicate transactions
 * @returns {Promise<TransactionResult>}
 */
export async function submitTransaction(cardId, amount, merchantName, idempotencyKey) {
  console.log('💳 [TRANSACTION] Submitting payment:', {
    cardId,
    amount,
    merchantName,
    idempotencyKey,
  });

  const req = new TransactionRequest({
    amount,
    currency: 'SGD',
    merchantName,
    idempotencyKey,
  });

  try {
    const data = await apiRequest(`/api/cards/${cardId}/transactions`, 'POST', req);
    
    console.log('✅ [TRANSACTION] Payment approved:', data);
    
    return new TransactionResult({
      approved: true,
      message: data?.message || 'Payment approved',
      transactionId: data?.transactionId,
    });
  } catch (error) {
    console.error('❌ [TRANSACTION] Payment failed:', error.message);
    
    // Re-throw 401 errors for session handling
    if (error.message === '401' || error.message.includes('Authentication')) {
      throw error;
    }
    
    return new TransactionResult({
      approved: false,
      message: error.message || 'Payment failed',
    });
  }
}

/**
 * Get transaction history for a card
 * @param {string} cardId - Card ID
 * @returns {Promise<Array>}
 */
export async function getTransactionHistory(cardId) {
  try {
    const data = await apiRequest(`/api/cards/${cardId}/transactions`, 'GET');
    return data || [];
  } catch (error) {
    console.error('❌ [TRANSACTION] Failed to fetch history:', error.message);
    return [];
  }
}
