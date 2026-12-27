const payButton = document.getElementById("payButton");
const message = document.getElementById("message");

let pollingTimer = null;

payButton.addEventListener("click", async () => {
  payButton.disabled = true;

  message.textContent = "Creating your order...";

  try {
    // Step 1: Create an order.
    const orderResponse = await fetch("/api/orders", {
      method: "POST"
    });

    const order = await orderResponse.json();

    if (!orderResponse.ok) {
      throw new Error(order.error || "Order creation failed");
    }

    // Step 2: Create the payment.
    message.textContent = "Connecting to PayPay...";

    const paymentResponse = await fetch("/api/payments", {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        orderId: order.orderId
      })
    });

    const payment = await paymentResponse.json();

    if (!paymentResponse.ok) {
      throw new Error(payment.error || "Payment creation failed");
    }

    // Step 3: Display checkout link.
    const link = document.createElement("a");

    link.href = payment.checkoutUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Open PayPay Checkout";

    message.replaceChildren(link);

    // Step 4: Check actual payment status.
    let attempts = 0;
    const maxAttempts = 60;

    pollingTimer = setInterval(async () => {
      attempts++;

      try {
        const response = await fetch(
          `/api/payments/${encodeURIComponent(payment.paymentId)}`
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Verification failed");
        }

        if (result.status === "PAID") {
          clearInterval(pollingTimer);
          message.textContent = "Payment completed successfully!";
          return;
        }

        if (
          ["FAILED", "CANCELED", "EXPIRED"].includes(result.status)
        ) {
          clearInterval(pollingTimer);
          message.textContent = `Payment status: ${result.status}`;
          return;
        }

        if (attempts >= maxAttempts) {
          clearInterval(pollingTimer);
          message.textContent =
            "Verification timed out. Check your order status with the server.";
        }

      } catch (error) {
        clearInterval(pollingTimer);
        message.textContent = "Unable to verify payment right now.";
        console.error(error);
      }

    }, 5000);

  } catch (error) {
    message.textContent = error.message;
  } finally {
    payButton.disabled = false;
  }
});