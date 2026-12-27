class PaymentGateway {
  constructor(provider) {
    if (!provider) {
      throw new Error("Payment provider is required");
    }

    this.provider = provider;
  }

  async createPayment(details) {
    return this.provider.createPayment(details);
  }

  async getPaymentStatus(paymentId) {
    return this.provider.getPaymentStatus(paymentId);
  }
}

module.exports = PaymentGateway;