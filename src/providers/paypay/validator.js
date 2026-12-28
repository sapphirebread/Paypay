const validateUrl = require("../../utils/validate-url");

function validatePayment(details) {
  if (!details || typeof details !== "object") {
    throw new Error("Payment details are required");
  }

  if (
    typeof details.orderId !== "string" ||
    details.orderId.trim().length === 0 ||
    details.orderId.length > 64
  ) {
    throw new Error("Invalid order ID");
  }

  if (
    !Number.isSafeInteger(details.amount) ||
    details.amount <= 0 ||
    details.amount > 99999999999
  ) {
    throw new Error("Invalid payment amount");
  }

  if (details.currency !== "JPY") {
    throw new Error("This PayPay adapter currently supports JPY");
  }

  if (
    typeof details.description !== "string" ||
    details.description.length > 255
  ) {
    throw new Error("Invalid payment description");
  }

  return {
    orderId: details.orderId,
    amount: details.amount,
    currency: details.currency,
    description: details.description,
    redirectUrl: validateUrl(details.redirectUrl)
  };
}

module.exports = validatePayment;