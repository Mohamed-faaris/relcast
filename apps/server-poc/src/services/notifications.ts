import { randomUUID } from "node:crypto";
import type { CreateNotificationInput } from "@relcast/notification-contracts";
import { sendToFid } from "../integrations/firebase.js";
import {
  addAttempt,
  devices,
  notifications,
  recipients,
  recipientKey,
  type DeviceRecord,
  type NotificationRecord,
  type RecipientRecord
} from "../state/memory.js";

const dispatching = new Set<string>();

export async function dispatchRecipient(notificationId: string, userId: string): Promise<void> {
  const key = recipientKey(notificationId, userId);
  if (dispatching.has(key)) return;

  const notification = notifications.get(notificationId);
  const recipient = recipients.get(key);
  if (!notification || !recipient || recipient.state !== "pending") return;

  dispatching.add(key);
  try {
    const now = new Date();
    if (now.getTime() >= Date.parse(notification.expiresAt)) {
      recipient.state = "expired";
      recipient.nextAttemptAt = null;
      return;
    }

    if (recipient.attemptsSent >= notification.maxAttempts) {
      recipient.nextAttemptAt = null;
      return;
    }

    const activeDevices = [...devices.values()].filter((device) =>
      device.userId === userId &&
      device.active &&
      device.permissionStatus === "granted"
    );

    if (activeDevices.length === 0) {
      recipient.nextAttemptAt = new Date(
        now.getTime() + notification.reminderIntervalSeconds * 1000
      ).toISOString();
      return;
    }

    const attemptNumber = recipient.attemptsSent + 1;
    for (const device of activeDevices) {
      await dispatchToDevice(notification, recipient, device, attemptNumber);
    }

    recipient.attemptsSent = attemptNumber;
    recipient.nextAttemptAt = attemptNumber < notification.maxAttempts
      ? new Date(now.getTime() + notification.reminderIntervalSeconds * 1000).toISOString()
      : null;
  } finally {
    dispatching.delete(key);
  }
}

async function dispatchToDevice(
  notification: NotificationRecord,
  recipient: RecipientRecord,
  device: DeviceRecord,
  attemptNumber: number
): Promise<void> {
  try {
    const providerMessageId = await sendToFid({
      installationId: device.installationId,
      notificationId: notification.id,
      title: notification.title,
      body: notification.body,
      priority: notification.priority
    });

    addAttempt({
      notificationId: notification.id,
      userId: recipient.userId,
      installationId: device.installationId,
      platform: device.platform,
      attemptNumber,
      status: "provider_accepted",
      providerMessageId,
      errorCode: null,
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    const errorCode = typeof error === "object" && error !== null && "code" in error
      ? String(error.code)
      : "send-failed";

    addAttempt({
      notificationId: notification.id,
      userId: recipient.userId,
      installationId: device.installationId,
      platform: device.platform,
      attemptNumber,
      status: "failed",
      providerMessageId: null,
      errorCode,
      createdAt: new Date().toISOString()
    });
  }
}

export async function createNotification(input: CreateNotificationInput): Promise<{
  id: string;
  recipients: number;
}> {
  const targetUserIds = input.targetUserId === "*"
    ? [...new Set([...devices.values()]
        .filter((device) => device.active && device.permissionStatus === "granted")
        .map((device) => device.userId))]
    : [input.targetUserId];

  if (targetUserIds.length === 0) {
    throw new Error("No active registered test users match this target.");
  }

  const now = new Date();
  const record: NotificationRecord = {
    id: randomUUID(),
    title: input.title,
    body: input.body,
    targetUserId: input.targetUserId,
    priority: input.priority,
    reminderIntervalSeconds: input.reminderIntervalSeconds,
    maxAttempts: input.maxAttempts,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + input.expiresInMinutes * 60_000).toISOString()
  };

  notifications.set(record.id, record);

  for (const userId of targetUserIds) {
    recipients.set(recipientKey(record.id, userId), {
      notificationId: record.id,
      userId,
      state: "pending",
      attemptsSent: 0,
      nextAttemptAt: now.toISOString(),
      openedAt: null,
      acknowledgedAt: null
    });
  }

  for (const userId of targetUserIds) {
    await dispatchRecipient(record.id, userId);
  }

  return { id: record.id, recipients: targetUserIds.length };
}

export async function runReminderSweep(): Promise<void> {
  const now = Date.now();

  for (const recipient of recipients.values()) {
    if (recipient.state !== "pending") continue;

    const notification = notifications.get(recipient.notificationId);
    if (!notification) continue;

    if (Date.parse(notification.expiresAt) <= now) {
      recipient.state = "expired";
      recipient.nextAttemptAt = null;
      continue;
    }

    if (recipient.nextAttemptAt && Date.parse(recipient.nextAttemptAt) <= now) {
      await dispatchRecipient(recipient.notificationId, recipient.userId);
    }
  }
}