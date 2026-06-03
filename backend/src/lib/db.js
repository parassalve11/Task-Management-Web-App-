const { neon } = require("@neondatabase/serverless");
const { drizzle } = require("drizzle-orm/neon-http");

const { env } = require("../config/env");
const schema = require("../db/schema");

const client = neon(env.DATABASE_URL);
const db = drizzle({ client, schema });

module.exports = {
  db,
};
