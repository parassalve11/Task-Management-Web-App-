function buildSuccessResponse({ message, data, meta }) {
  const response = {
    success: true,
    message,
  };

  if (typeof data !== "undefined") {
    response.data = data;
  }

  if (meta) {
    response.meta = meta;
  }

  return response;
}

function sendSuccessResponse(response, { statusCode = 200, message, data, meta }) {
  return response.status(statusCode).json(
    buildSuccessResponse({
      message,
      data,
      meta,
    })
  );
}

module.exports = {
  buildSuccessResponse,
  sendSuccessResponse,
};
