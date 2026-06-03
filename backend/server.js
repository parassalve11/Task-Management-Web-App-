require("dotenv").config();

const app = require("./src/app");
const { env } = require("./src/config/env");

app.listen(env.PORT, () => {
  console.log(`Task portal API is running on http://localhost:${env.PORT}`);
});
