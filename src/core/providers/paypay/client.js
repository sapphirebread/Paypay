const PAYPAY = require("@paypayopa/paypayopa-sdk-node");

class PayPayClient {
  constructor(config) {
    // The official SDK uses shared process-level configuration.
    // This initial version supports one merchant per Node process.

    if (PayPayClient.configured) {
      throw new Error(
        "PayPay SDK is already configured in this process"
      );
    }

    PAYPAY.Configure({
      env: config.environment,
      clientId: config.apiKey,
      clientSecret: config.apiSecret
    });

    PayPayClient.configured = true;
    this.sdk = PAYPAY;
  }

  async createQRCode(payload) {
    const response = await this.sdk.QRCodeCreate(payload);
    const body = response?.BODY;

    if (body?.resultInfo?.code !== "SUCCESS") {
      throw new Error(
        body?.resultInfo?.message || "PayPay payment creation failed"
      );
    }

    if (!body.data) {
      throw new Error("PayPay returned no payment data");
    }

    return body.data;
  }

  async getPaymentDetails(merchantPaymentId) {
    const response = await this.sdk.GetCodePaymentDetails([
      merchantPaymentId
    ]);

    const body = response?.BODY;

    if (body?.resultInfo?.code !== "SUCCESS") {
      throw new Error(
        body?.resultInfo?.message || "PayPay status request failed"
      );
    }

    return body.data;
  }
}

PayPayClient.configured = false;

module.exports = PayPayClient;