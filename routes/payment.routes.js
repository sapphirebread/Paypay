import express from "express";

import * as paymentController from "../src/controllers/payment.controller.js";

const router = express.Router();

router.post("/", paymentController.createPayment);
router.get("/:id", paymentController.getPaymentStatus);

export default router;