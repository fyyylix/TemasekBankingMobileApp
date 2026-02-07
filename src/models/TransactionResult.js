/**
 * Transaction Result Model
 */
export default class TransactionResult {
  constructor({ approved, message, transactionId }) {
    this.approved = approved;
    this.message = message;
    this.transactionId = transactionId;
  }
}
