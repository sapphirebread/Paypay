import express from "express";

import * as orderController from "../src/controllers/order.controllers.js";

const router = express.Router();

router.post("/", orderController.createOrder);
router.get("/:id", orderController.getOrder);

export default router;