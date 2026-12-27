require("dotenv").config();

const express = require("express");
const crypto = require("crypto");
const path = require("path");

const {
  createPayPayGateway
} = require("../index");

const app = express();

app.use(express.json({ limit: "10kb" }));

app.use(
  express.static(path.join(__dirname, "public"))
);

// Configure UniPay.
const gateway = createPayPayGateway({
  apiKey: process.env.PAYPAY_API_KEY,
  apiSecret: process.env.PAYPAY_API_SECRET,
  environment: process.env.PAYPAY_ENV || "STAGING"
});

// DEMONSTRATION STORAGE ONLY.
// Replace with a persistent database before deployment.
const orders = new Map();
const payments = new Map();

// Create a server-controlled demo order.
app.post("/api/orders", (req, res) => {
  const orderId = crypto.randomUUID();

  const order = {
    id: orderId,
    amount: 100,
    currency: "JPY",
    description: "UniPay demonstration purchase",
    status: "PENDING"
  };

  orders.set(orderId, order);

  res.status(201).json({
    success: true,
    orderId,
    amount: order.amount,
    currency: order.currency
  });
});

// Create a PayPay payment.
app.post("/api/payments", async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = orders.get(orderId);

    if (!order || order.status !== "PENDING") {
      return res.status(400).json({
        error: "Invalid or unavailable order"
      });
    }

    // Prevent creating duplicate payments for this demo order.
    if (order.paymentId) {
      return res.status(409).json({
        error: "Payment already created for this order"
      });
    }

    const payment = await gateway.createPayment({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      description: order.description,
      redirectUrl: process.env.PAYMENT_RETURN_URL
    });

    order.paymentId = payment.merchantPaymentId;

    payments.set(payment.merchantPaymentId, {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      status: "PENDING"
    });

    res.status(201).json({
      success: true,
      paymentId: payment.merchantPaymentId,
      checkoutUrl: payment.checkoutUrl
    });

  } catch (error) {
    console.error("Payment creation failed:", error.message);

    res.status(502).json({
      error: "Unable to create PayPay payment"
    });
  }
});

// Verify payment status with PayPay.
app.get("/api/payments/:id", async (req, res) => {
  try {
    const paymentId = req.params.id;
    const record = payments.get(paymentId);

    if (!record) {
      return res.status(404).json({
        error: "Payment not found"
      });
    }

    const result = await gateway.getPaymentStatus(paymentId);

    const amountMatches =
      Number(result.amount?.amount) === record.amount;

    const currencyMatches =
      result.amount?.currency === record.currency;

    if (
      result.status === "COMPLETED" &&
      amountMatches &&
      currencyMatches
    ) {
      record.status = "PAID";

      const order = orders.get(record.orderId);

      if (order) {
        order.status = "PAID";
      }
    } else if (
      ["FAILED", "CANCELED", "EXPIRED"].includes(result.status)
    ) {
      record.status = result.status;
    }

    res.json({
      success: true,
      status: record.status
    });

  } catch (error) {
    console.error("Payment verification failed:", error.message);

    res.status(502).json({
      error: "Unable to verify payment"
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`UniPay demo running on port ${PORT}`);
});