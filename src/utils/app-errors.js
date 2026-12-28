// An error whose message is safe to send to the client.
class AppError extends Error {
  constructor(status, message) {
    super(message);

    this.name = "AppError";
    this.status = status;
  }
}

export default AppError;