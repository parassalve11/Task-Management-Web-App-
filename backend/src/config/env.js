const { z } = require("zod");

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required to connect to Neon PostgreSQL."),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Environment validation failed:", parsedEnv.error.flatten().fieldErrors);
  process.exit(1);
}

module.exports = {
  env: parsedEnv.data,
};
