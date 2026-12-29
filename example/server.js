import "dotenv/config";

import app from "../app.js";
import { connectDB } from "../databases/db.js";
import { configurePayPay } from "../src/utils/paypay.js";

async function start() {
  configurePayPay({
    apiKey: process.env.PAYPAY_API_KEY,
    apiSecret: process.env.PAYPAY_API_SECRET,
    environment: process.env.PAYPAY_ENV || "STAGING"
  });

  await connectDB();
  console.log("MongoDB connected");

  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`PayPay server running on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error("Startup failed:", error.message);
  process.exit(1);
});