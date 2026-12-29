import mongoose from "mongoose";

import Order from "../src/models/order.model.js";
import Payment from "../src/models/payment.model.js";

async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error("MONGODB_URI is required. Set it in .env");
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });


  await Promise.all([Order.init(), Payment.init()]);

  return mongoose.connection;
}

async function disconnectDB() {
  await mongoose.disconnect();
}

export {
  connectDB,
  disconnectDB
};