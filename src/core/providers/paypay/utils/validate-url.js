function validateUrl(value) {
  let parsed;

  try {
    parsed = new URL(value);
  } catch {
    throw new Error("Invalid redirect URL");
  }

  if (parsed.protocol !== "https:") {
    throw new Error("Redirect URL must use HTTPS");
  }

  return parsed.toString();
}

module.exports = validateUrl;