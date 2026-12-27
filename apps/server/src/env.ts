import { config } from "dotenv";
import { resolve } from "node:path";
import { z } from "zod";

const rootEnv = resolve(import.meta.dirname, "../../../.env");
const appEnv = resolve(import.meta.dirname, "../.env");
config({ path: rootEnv });
config({ path: appEnv, override: false });

const schema = z.object({
  DATABASE_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url(),
  TRUSTED_ORIGINS: z.string().min(1),
  SERVER_PORT: z.coerce.number().int().min(1).max(65535),
  FIREBASE_PROJECT_ID: z.string().optional(),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().optional()
});

export const env = schema.parse(process.env);
export const trustedOrigins = env.TRUSTED_ORIGINS.split(",").map((value) => value.trim()).filter(Boolean);
