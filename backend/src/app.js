const cors = require("cors");
const express = require("express");

const { env } = require("./config/env");
const { buildSuccessResponse } = require("./lib/apiResponse");
const { errorHandler } = require("./middlewares/errorHandler");
const { notFound } = require("./middlewares/notFound");
const routes = require("./routes");

const app = express();

const allowedOrigins = env.CORS_ORIGIN.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("This origin is not allowed by CORS."));
    },
  })
);

app.use(express.json());

app.get("/api/health", (_request, response) => {
  response.status(200).json(
    buildSuccessResponse({
      message: "API is healthy.",
      data: { status: "ok" },
    })
  );
});

app.use("/api", routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
