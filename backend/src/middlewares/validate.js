const { AppError } = require("../lib/errors");

function validate(schema, source = "body") {
  return (request, _response, next) => {
    const parsed = schema.safeParse(request[source]);

    if (!parsed.success) {
      const errors = parsed.error.issues.map((issue) => ({
        field: issue.path.join(".") || source,
        message: issue.message,
      }));

      next(new AppError(400, "Validation failed.", errors));
      return;
    }

    request[source] = parsed.data;
    next();
  };
}

module.exports = {
  validate,
};
