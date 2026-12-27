# UniPay - PayPay Payment Gateway

A reusable Node.js SDK for integrating PayPay payments
into websites and applications.

## Features

- Reusable payment gateway interface
- PayPay QR payment integration
- Payment creation
- Checkout URL generation
- Payment status verification
- Sandbox configuration
- Express integration example

## Requirements

- Node.js 20 or later
- PayPay merchant/developer API credentials
- HTTPS redirect URL

## Installation

npm install unipay-paypay

## Configuration

const {
  createPayPayGateway
} = require("unipay-paypay");

const gateway = createPayPayGateway({
  apiKey: process.env.PAYPAY_API_KEY,
  apiSecret: process.env.PAYPAY_API_SECRET,
  environment: "STAGING"
});

## Create Payment

const payment = await gateway.createPayment({
  orderId: "ORDER_001",
  amount: 500,
  currency: "JPY",
  description: "Website purchase",
  redirectUrl: "https://example.com/payment-return"
});

console.log(payment.checkoutUrl);

## Verify Payment

const result = await gateway.getPaymentStatus(
  payment.merchantPaymentId
);

console.log(result.status);

## Security

- Never expose API credentials in frontend JavaScript.
- Use HTTPS.
- Validate order amounts on the server.
- Store payment records in a persistent database.
- Verify payments directly with PayPay.
- Implement authenticated webhook processing.
- Add idempotency and access controls.
- Never trust frontend payment success messages.

## Current limitations

The initial SDK supports one merchant configuration
per Node.js process.

The Express example uses in-memory storage and is
not production-ready.

Webhook verification and multi-merchant support
must be implemented before production deployment.