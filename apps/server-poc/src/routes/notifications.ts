import { Hono } from "hono";
import { createNotificationSchema } from "@relcast/notification-contracts";
import { isFirebaseConfigured } from "../integrations/firebase.js";
import { createNotification } from "../services/notifications.js";

export const notificationsRoute = new Hono();

function isAdminAuthorized(header: string | undefined): boolean {
  const expected = process.env.POC_ADMIN_TOKEN;
  return Boolean(expected && header === "Bearer " + expected);
}

notificationsRoute.post("/notifications", async (c) => {
  if (!isAdminAuthorized(c.req.header("Authorization"))) {
    return c.json({ error: "A valid POC admin bearer token is required." }, 401);
  }

  if (!isFirebaseConfigured()) {
    return c.json({
      error: "Firebase is not configured. Set FIREBASE_PROJECT_ID and GOOGLE_APPLICATION_CREDENTIALS."
    }, 503);
  }

  const parsed = createNotificationSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);

  try {
    return c.json(await createNotification(parsed.data));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create notification.";
    return c.json({ error: message }, 422);
  }
});