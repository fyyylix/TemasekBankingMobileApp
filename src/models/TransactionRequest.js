/**
 * Transaction Request Model
 */
export default class TransactionRequest {
  constructor({ amount, currency = 'SGD', merchantName, idempotencyKey }) {
    this.amount = amount;
    this.currency = currency;
    this.merchantName = merchantName;
    this.idempotencyKey = idempotencyKey;
  }
}
