import type { MiddlewareHandler } from "hono";
import { auth } from "../auth.js";
import type { AppEnv } from "../context.js";

export const authenticated: MiddlewareHandler<AppEnv> = async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) return c.json({ error: "Authentication required." }, 401);
  c.set("session", session);
  await next();
};
