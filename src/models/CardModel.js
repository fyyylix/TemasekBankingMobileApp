/**
 * Card Model
 */
export default class CardModel {
  constructor({ id, cardName, last4, isLocked }) {
    this.id = id;
    this.cardName = cardName;
    this.last4 = last4;
    this.isLocked = isLocked || false;
  }
}
