import test from "node:test";
import assert from "node:assert/strict";

import { createPayPayGateway } from "../index.js";
import PaymentGateway from "../src/core/gateway.js";
import app from "../app.js";

test("Gateway creates a payment", async () => {

  const fakeProvider = {

    async createPayment(details) {
      return {
        paymentId: "TEST_001",
        orderId: details.orderId,
        status: "PENDING"
      };
    },

    async getPaymentStatus(paymentId) {
      return {
        paymentId,
        status: "COMPLETED"
      };
    }

  };

  const gateway = new PaymentGateway(fakeProvider);

  const payment = await gateway.createPayment({
    orderId: "ORDER_001"
  });

  assert.equal(payment.paymentId, "TEST_001");

  assert.equal(payment.status, "PENDING");

  const result = await gateway.getPaymentStatus("TEST_001");

  assert.equal(result.status, "COMPLETED");

});

test("Gateway requires a provider", () => {

  assert.throws(
    () => new PaymentGateway(),
    /Payment provider is required/
  );

});

test("Express app and routes load", () => {
  assert.equal(typeof app, "function");
});

test("PayPay gateway factory validates credentials", () => {
  assert.throws(
    () => createPayPayGateway(),
    /PayPay API credentials are required/
  );
});