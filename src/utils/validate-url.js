function validateUrl(value) {
  let parsed;

  try {
    parsed = new URL(value);
  } catch {
        throw new Error("Invalid redirect URL. Set PAYMENT_RETURN_URL in .env");
  }

  if (parsed.protocol !== "https:") {
    throw new Error("Redirect URL must use HTTPS");
  }

  return parsed.toString();
}

export default validateUrl;