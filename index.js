const loadConfig = require("./src/config");

const PayPayProvider = require("./src/providers/paypay");
const PaymentGateway = require("./src/core/gateway");

function createPayPayGateway(options = {}) {
  const config = loadConfig(options);

  const provider = new PayPayProvider(config);

  return new PaymentGateway(provider);
}

module.exports = {
  createPayPayGateway
};