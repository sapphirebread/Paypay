import crypto from "node:crypto";

import Order from "../models/order.model.js";
import Payment from "../models/payment.model.js";
import * as paypay from "../utils/paypay.js";
import validatePayment from "../utils/validate-payment.js";
import AppError from "../utils/app-error.js";

const FINAL_STATUSES = ["PAID", "FAILED", "CANCELED", "EXPIRED"];
const DUPLICATE_KEY = 11000;

// POST /api/payments
async function createPayment(req, res) {
  const orderId = req.body?.orderId;

  const order =
    typeof orderId === "string" ? await Order.findById(orderId) : null;

  if (!order || order.status !== "PENDING") {
    throw new AppError(400, "Invalid or unavailable order");
  }

  if (await Payment.exists({ order: order.id })) {
    throw new AppError(409, "Payment already created for this order");
  }

  const details = validatePayment({
    amount: order.amount,
    currency: order.currency,
    description: order.description,
    redirectUrl: process.env.PAYMENT_RETURN_URL
  });

  const merchantPaymentId = crypto.randomUUID();

  let payment;

  try {
    payment = await Payment.create({
      _id: merchantPaymentId,
      order: order.id,
      amount: details.amount,
      currency: details.currency
    });
  } catch (error) {
    // Two requests at once: the unique index lets only one through.
    if (error.code === DUPLICATE_KEY) {
      throw new AppError(409, "Payment already created for this order");
    }

    throw error;
  }

  let data;

  try {
    data = await paypay.createQRCode({
      merchantPaymentId,
      amount: {
        amount: details.amount,
        currency: details.currency
      },
      codeType: "ORDER_QR",
      orderDescription: details.description,
      isAuthorization: false,
      redirectUrl: details.redirectUrl,
      redirectType: "WEB_LINK"
    });

    if (!data.url) {
      throw new Error("PayPay did not return a checkout URL");
    }
  } catch (error) {
    await Payment.deleteOne({ _id: merchantPaymentId });

    console.error("Payment creation failed:", error.message);

    throw new AppError(502, "Unable to create PayPay payment");
  }

  payment.checkoutUrl = data.url;
  await payment.save();

  res.status(201).json({
    success: true,
    paymentId: merchantPaymentId,
    checkoutUrl: data.url
  });
}

// GET /api/payments/:id
async function getPaymentStatus(req, res) {
  const payment = await Payment.findById(req.params.id);

  if (!payment) {
    throw new AppError(404, "Payment not found");
  }

  if (FINAL_STATUSES.includes(payment.status)) {
    return res.json({ success: true, status: payment.status });
  }

  let result;

  try {
    result = await paypay.getPaymentDetails(payment.id);
  } catch (error) {
    console.error("Payment verification failed:", error.message);

    throw new AppError(502, "Unable to verify payment");
  }

  const amountMatches =
    Number(result.amount?.amount) === payment.amount;

  const currencyMatches =
    result.amount?.currency === payment.currency;

  if (result.status === "COMPLETED") {
    if (amountMatches && currencyMatches) {
      // Order first: if the second write fails, the payment is still
      // PENDING and the next status check repeats both.
      await Order.updateOne({ _id: payment.order }, { status: "PAID" });

      payment.status = "PAID";
      await payment.save();
    } else {
      console.error(
        `Amount mismatch on payment ${payment.id}: expected ` +
        `${payment.amount} ${payment.currency}, PayPay reported ` +
        `${result.amount?.amount} ${result.amount?.currency}`
      );
    }
  } else if (["FAILED", "CANCELED", "EXPIRED"].includes(result.status)) {
    payment.status = result.status;
    await payment.save();
  }

  res.json({ success: true, status: payment.status });
}

export {
  createPayment,
  getPaymentStatus
};