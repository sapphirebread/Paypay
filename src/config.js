function loadConfig(options = {}) {
  const apiKey = options.apiKey;
  const apiSecret = options.apiSecret;

  const environment = options.environment || "STAGING";

  if (!apiKey || !apiSecret) {
    throw new Error("PayPay API credentials are required");
  }

  if (!["STAGING", "PROD"].includes(environment)) {
    throw new Error("Environment must be STAGING or PROD");
  }

  return Object.freeze({
    apiKey,
    apiSecret,
    environment
  });
}

module.exports = loadConfig;