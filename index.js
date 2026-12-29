import PaymentGateway from "./src/core/gateway.js";
import loadConfig from "./src/config.js";
import PayPayProvider from "./src/providers/paypay/index.js";

function createPayPayGateway(options) {
  const config = loadConfig(options);
  return new PaymentGateway(new PayPayProvider(config));
}

export {
  createPayPayGateway
};