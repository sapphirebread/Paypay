class UniPayError extends Error {
  constructor(message, code = "UNIPAY_ERROR") {
    super(message);

    this.name = "UniPayError";
    this.code = code;
  }
}

module.exports = {
  UniPayError
};