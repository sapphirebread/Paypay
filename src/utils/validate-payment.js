import validateUrl from "./validate-url.js";

function validatePayment(details) {
  if (!details || typeof details !== "object") {
    throw new Error("Payment details are required");
  }

  if (
    !Number.isSafeInteger(details.amount) ||
    details.amount <= 0 ||
    details.amount > 99999999999
  ) {
    throw new Error("Invalid payment amount");
  }

  if (details.currency !== "JPY") {
    throw new Error("PayPay payments currently support JPY only");
  }

  if (
    typeof details.description !== "string" ||
    details.description.length > 255
  ) {
    throw new Error("Invalid payment description");
  }

  return {
    amount: details.amount,
    currency: details.currency,
    description: details.description,
    redirectUrl: validateUrl(details.redirectUrl)
  };
}

export default validatePayment;