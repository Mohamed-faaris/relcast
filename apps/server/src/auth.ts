import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db } from "@relcast/database";
import { account, session, user, verification } from "@relcast/database/schema/auth";
import { env, trustedOrigins } from "./env.js";

export const auth = betterAuth({
  appName: "Relcast",
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
    transaction: true
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    minPasswordLength: 10,
    maxPasswordLength: 128
  },
  advanced: {
    useSecureCookies: env.BETTER_AUTH_URL.startsWith("https://")
  }
});

export type AuthSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;
