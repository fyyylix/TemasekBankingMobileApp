/**
 * Card Service - Fetch and manage cards
 */
import { apiRequest } from './apiClient';
import CardModel from '../models/CardModel';

/**
 * Fetch all cards for the logged-in user
 * @returns {Promise<CardModel[]>}
 */
export async function fetchCards() {
  console.log('💳 [CARDS] Fetching cards...');
  
  try {
    const data = await apiRequest('/api/cards', 'GET');
    
    const cards = (data || []).map(card => new CardModel({
      id: card.id,
      cardName: card.cardName,
      last4: card.last4,
      isLocked: card.isLocked,
    }));
    
    console.log('✅ [CARDS] Fetched', cards.length, 'cards');
    return cards;
  } catch (error) {
    console.error('❌ [CARDS] Failed to fetch cards:', error.message);
    throw error;
  }
}

/**
 * Lock a card
 * @param {string} cardId - Card ID
 * @returns {Promise<Object>}
 */
export async function lockCard(cardId) {
  return await apiRequest(`/api/cards/${cardId}/lock`, 'POST');
}

/**
 * Unlock a card
 * @param {string} cardId - Card ID
 * @returns {Promise<Object>}
 */
export async function unlockCard(cardId) {
  return await apiRequest(`/api/cards/${cardId}/unlock`, 'POST');
}
