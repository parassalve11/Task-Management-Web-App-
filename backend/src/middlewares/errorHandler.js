const { normalizeDatabaseError } = require("../lib/databaseError");

function errorHandler(error, _request, response, _next) {
  if (error?.type === "entity.parse.failed") {
    response.status(400).json({
      success: false,
      message: "Request body must be valid JSON.",
    });
    return;
  }

  const databaseError = normalizeDatabaseError(error);
  const statusCode = databaseError?.statusCode || error.statusCode || 500;
  const message = databaseError?.message || error.message || "Something went wrong.";

  if (statusCode >= 500) {
    console.error(error);
  }

  const payload = {
    success: false,
    message,
  };

  const fieldErrors = databaseError?.errors || error.errors;

  if (Array.isArray(fieldErrors) && fieldErrors.length > 0) {
    payload.errors = fieldErrors;
  }

  if (process.env.NODE_ENV !== "production" && statusCode >= 500) {
    payload.stack = error.stack;
  }

  response.status(statusCode).json(payload);
}

module.exports = {
  errorHandler,
};
