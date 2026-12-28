import AppError from "./app-error.js";

function notFound(req, res) {
  res.status(404).json({ error: "Not found" });
}


function errorHandler(error, req, res, next) {
  if (error instanceof AppError) {
    return res.status(error.status).json({ error: error.message });
  }


  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: "Bad request" });
  }

  console.error(error);

  res.status(500).json({ error: "Internal server error" });
}

export {
  notFound,
  errorHandler
};