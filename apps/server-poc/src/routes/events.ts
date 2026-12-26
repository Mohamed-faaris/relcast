import { Hono } from "hono";
import { acknowledgeSchema, clientEventSchema } from "@relcast/notification-contracts";
import { addEvent, devices, recipients, recipientKey } from "../state/memory.js";

export const eventsRoute = new Hono();

eventsRoute.post("/events", async (c) => {
  const parsed = clientEventSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);

  const input = parsed.data;
  const device = devices.get(input.installationId);
  if (!device || !device.active || device.userId !== input.userId) {
    return c.json({ error: "Active installation not found for this test user." }, 403);
  }

  if (input.notificationId) {
    const recipient = recipients.get(recipientKey(input.notificationId, input.userId));
    if (!recipient) return c.json({ error: "Notification does not belong to this test user." }, 403);
    if (input.eventType === "opened" && !recipient.openedAt) {
      recipient.openedAt = new Date().toISOString();
    }
  }

  device.lastSeenAt = new Date().toISOString();
  addEvent({
    notificationId: input.notificationId || null,
    userId: input.userId,
    installationId: input.installationId,
    platform: device.platform,
    eventType: input.eventType,
    createdAt: new Date().toISOString()
  });

  return c.json({ ok: true });
});

eventsRoute.post("/notifications/:notificationId/acknowledge", async (c) => {
  const parsed = acknowledgeSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);

  const input = parsed.data;
  const notificationId = c.req.param("notificationId");
  const device = devices.get(input.installationId);

  if (!device || !device.active || device.userId !== input.userId) {
    return c.json({ error: "Active installation not found for this test user." }, 403);
  }

  const recipient = recipients.get(recipientKey(notificationId, input.userId));
  if (!recipient) return c.json({ error: "Notification not found for this test user." }, 404);

  if (recipient.state === "pending") {
    recipient.state = "acknowledged";
    recipient.acknowledgedAt = new Date().toISOString();
    recipient.nextAttemptAt = null;

    addEvent({
      notificationId,
      userId: input.userId,
      installationId: input.installationId,
      platform: device.platform,
      eventType: "acknowledged",
      createdAt: recipient.acknowledgedAt
    });
  }

  return c.json({ ok: true, state: recipient.state });
});