import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    // The merchantPaymentId sent to PayPay.
    _id: {
      type: String,
      required: true
    },
    // Unique: an order can never have two payments.
    order: {
      type: String,
      ref: "Order",
      required: true,
      unique: true
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "amount must be a whole number"
      }
    },
    currency: {
      type: String,
      required: true,
      enum: ["JPY"]
    },
    status: {
      type: String,
      enum: ["PENDING", "PAID", "FAILED", "CANCELED", "EXPIRED"],
      default: "PENDING"
    },
    checkoutUrl: {
      type: String
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

export default mongoose.model("Payment", paymentSchema);