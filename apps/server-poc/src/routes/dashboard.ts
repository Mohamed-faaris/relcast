import { Hono } from "hono";
import { attempts, devices, events, notifications, recipients } from "../state/memory.js";
import { isFirebaseConfigured } from "../integrations/firebase.js";

export const dashboardRoute = new Hono();

dashboardRoute.get("/health", (c) => c.json({
  ok: true,
  firebaseConfigured: isFirebaseConfigured(),
  time: new Date().toISOString()
}));

dashboardRoute.get("/dashboard", (c) => {
  const deviceRows = [...devices.values()].map((device) => ({
    userId: device.userId,
    platform: device.platform,
    active: device.active,
    permissionStatus: device.permissionStatus,
    installationSuffix: device.installationId.slice(-8),
    lastSeenAt: device.lastSeenAt
  }));

  const notificationRows = [...notifications.values()].map((notification) => {
    const matching = [...recipients.values()].filter((recipient) => recipient.notificationId === notification.id);
    return {
      id: notification.id,
      title: notification.title,
      targetUserId: notification.targetUserId,
      priority: notification.priority,
      createdAt: notification.createdAt,
      expiresAt: notification.expiresAt,
      recipients: matching.length,
      acknowledged: matching.filter((recipient) => recipient.state === "acknowledged").length,
      pending: matching.filter((recipient) => recipient.state === "pending").length
    };
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const attemptRows = attempts.slice(0, 100).map((attempt) => ({
    id: attempt.id,
    notificationId: attempt.notificationId,
    userId: attempt.userId,
    platform: attempt.platform,
    attemptNumber: attempt.attemptNumber,
    status: attempt.status,
    errorCode: attempt.errorCode,
    createdAt: attempt.createdAt
  }));

  const eventRows = events.slice(0, 100).map((event) => ({
    id: event.id,
    notificationId: event.notificationId,
    userId: event.userId,
    platform: event.platform,
    eventType: event.eventType,
    createdAt: event.createdAt
  }));

  return c.json({
    firebaseConfigured: isFirebaseConfigured(),
    devices: deviceRows,
    notifications: notificationRows,
    attempts: attemptRows,
    events: eventRows
  });
});

dashboardRoute.get("/inbox/:userId", (c) => {
  const userId = c.req.param("userId");
  const items = [...recipients.values()]
    .filter((recipient) => recipient.userId === userId)
    .map((recipient) => {
      const notification = notifications.get(recipient.notificationId);
      if (!notification) return null;
      return {
        id: notification.id,
        title: notification.title,
        body: notification.body,
        priority: notification.priority,
        state: recipient.state,
        attemptsSent: recipient.attemptsSent,
        createdAt: notification.createdAt,
        expiresAt: notification.expiresAt,
        acknowledgedAt: recipient.acknowledgedAt
      };
    })
    .filter((item) => item !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return c.json({ items });
});