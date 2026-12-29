import crypto from "node:crypto";
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => crypto.randomUUID()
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
      enum: ["JPY"],
      default: "JPY"
    },
    description: {
      type: String,
      required: true,
      maxlength: 255
    },
    status: {
      type: String,
      enum: ["PENDING", "PAID"],
      default: "PENDING"
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

export default mongoose.model("Order", orderSchema);