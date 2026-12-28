import PAYPAY from "@paypayopa/paypayopa-sdk-node";

// The official SDK keeps one shared configuration per Node process,

function configurePayPay({ apiKey, apiSecret, environment = "STAGING" } = {}) {
  if (!apiKey || !apiSecret) {
    throw new Error(
      "PayPay API credentials are required. Set PAYPAY_API_KEY and PAYPAY_API_SECRET in .env"
    );
  }

  if (!["STAGING", "PROD"].includes(environment)) {
    throw new Error("PAYPAY_ENV must be STAGING or PROD");
  }

  PAYPAY.Configure({
    env: environment,
    clientId: apiKey,
    clientSecret: apiSecret
  });
}

function readBody(response, fallbackMessage) {
  const body = response?.BODY;

  if (body?.resultInfo?.code !== "SUCCESS") {
    throw new Error(body?.resultInfo?.message || fallbackMessage);
  }

  if (!body.data) {
    throw new Error("PayPay returned no data");
  }

  return body.data;
}

async function createQRCode(payload) {
  const response = await PAYPAY.QRCodeCreate(payload);

  return readBody(response, "PayPay payment creation failed");
}

async function getPaymentDetails(merchantPaymentId) {
  const response = await PAYPAY.GetCodePaymentDetails([merchantPaymentId]);

  return readBody(response, "PayPay status request failed");
}

export {
  configurePayPay,
  createQRCode,
  getPaymentDetails
};