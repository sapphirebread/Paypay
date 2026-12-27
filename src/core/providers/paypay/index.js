const crypto = require("crypto");

const PayPayClient = require("./client");
const validatePayment = require("./validator");

class PayPayProvider {
  constructor(config) {
    this.client = new PayPayClient(config);
  }

  async createPayment(details) {
    const payment = validatePayment(details);

    // Use a unique merchant transaction ID.
    const merchantPaymentId = crypto.randomUUID();

    const payload = {
      merchantPaymentId,

      amount: {
        amount: payment.amount,
        currency: payment.currency
      },

      codeType: "ORDER_QR",
      orderDescription: payment.description,
      isAuthorization: false,
      redirectUrl: payment.redirectUrl,
      redirectType: "WEB_LINK"
    };

    const result = await this.client.createQRCode(payload);

    // The URL field must be confirmed against the actual
    // sandbox response before relying on it in production.
    const checkoutUrl = result.url;

    if (!checkoutUrl) {
      throw new Error(
        "PayPay did not return the expected checkout URL. Inspect its sandbox response."
      );
    }

    return {
      provider: "paypay",
      merchantPaymentId,
      orderId: payment.orderId,
      amount: payment.amount,
      currency: payment.currency,
      status: "PENDING",
      checkoutUrl
    };
  }

  async getPaymentStatus(merchantPaymentId) {
    if (
      typeof merchantPaymentId !== "string" ||
      merchantPaymentId.trim() === ""
    ) {
      throw new Error("Valid payment ID is required");
    }

    const result =
      await this.client.getPaymentDetails(merchantPaymentId);

    return {
      provider: "paypay",
      merchantPaymentId,
      status: result.status,
      amount: result.amount
    };
  }
}

module.exports = PayPayProvider;