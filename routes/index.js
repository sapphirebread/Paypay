import express from "express";

import orderRoutes from "./order.routes.js";
import paymentRoutes from "./payment.routes.js";

const router = express.Router();

router.use("/orders", orderRoutes);
router.use("/payments", paymentRoutes);

export default router;