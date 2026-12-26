import { Hono } from "hono";
import { registerDeviceSchema, unregisterDeviceSchema } from "@relcast/notification-contracts";
import { addEvent, devices } from "../state/memory.js";

export const devicesRoute = new Hono();

devicesRoute.post("/devices/register", async (c) => {
  const parsed = registerDeviceSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);

  const input = parsed.data;
  const existing = devices.get(input.installationId);
  const now = new Date().toISOString();

  devices.set(input.installationId, {
    installationId: input.installationId,
    userId: input.userId,
    platform: input.platform,
    permissionStatus: input.permissionStatus,
    active: true,
    createdAt: existing?.createdAt || now,
    lastSeenAt: now
  });

  addEvent({
    notificationId: null,
    userId: input.userId,
    installationId: input.installationId,
    platform: input.platform,
    eventType: "device_registered",
    createdAt: now
  });

  return c.json({ ok: true });
});

devicesRoute.post("/devices/unregister", async (c) => {
  const parsed = unregisterDeviceSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);

  const input = parsed.data;
  const device = devices.get(input.installationId);
  if (!device || device.userId !== input.userId) {
    return c.json({ error: "Installation was not found for this test user." }, 404);
  }

  device.active = false;
  device.lastSeenAt = new Date().toISOString();

  addEvent({
    notificationId: null,
    userId: input.userId,
    installationId: input.installationId,
    platform: device.platform,
    eventType: "device_unregistered",
    createdAt: device.lastSeenAt
  });

  return c.json({ ok: true });
});