import Order from "../models/order.model.js";
import AppError from "../utils/app-error.js";

// POST /api/orders
async function createOrder(req, res) {
  const order = await Order.create({
    amount: 100,
    currency: "JPY",
    description: "PayPay demonstration purchase"
  });

  res.status(201).json({
    success: true,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency
  });
}

// GET /api/orders/:id
async function getOrder(req, res) {
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new AppError(404, "Order not found");
  }

  res.json({
    success: true,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    status: order.status
  });
}

export {
  createOrder,
  getOrder
};