import type { Platform, Priority } from "@relcast/notification-contracts";

export interface DeviceRecord {
  installationId: string;
  userId: string;
  platform: Platform;
  permissionStatus: string;
  active: boolean;
  createdAt: string;
  lastSeenAt: string;
}

export interface NotificationRecord {
  id: string;
  title: string;
  body: string;
  targetUserId: string;
  priority: Priority;
  reminderIntervalSeconds: number;
  maxAttempts: number;
  createdAt: string;
  expiresAt: string;
}

export interface RecipientRecord {
  notificationId: string;
  userId: string;
  state: "pending" | "acknowledged" | "expired";
  attemptsSent: number;
  nextAttemptAt: string | null;
  openedAt: string | null;
  acknowledgedAt: string | null;
}

export interface DeliveryAttempt {
  id: number;
  notificationId: string;
  userId: string;
  installationId: string;
  platform: Platform;
  attemptNumber: number;
  status: "provider_accepted" | "failed";
  providerMessageId: string | null;
  errorCode: string | null;
  createdAt: string;
}

export interface ClientEvent {
  id: number;
  notificationId: string | null;
  userId: string;
  installationId: string;
  platform: Platform;
  eventType: string;
  createdAt: string;
}

export const devices = new Map<string, DeviceRecord>();
export const notifications = new Map<string, NotificationRecord>();
export const recipients = new Map<string, RecipientRecord>();
export const attempts: DeliveryAttempt[] = [];
export const events: ClientEvent[] = [];

let nextAttemptId = 1;
let nextEventId = 1;

export function recipientKey(notificationId: string, userId: string): string {
  return notificationId + ":" + userId;
}

export function addAttempt(attempt: Omit<DeliveryAttempt, "id">): void {
  attempts.unshift({ ...attempt, id: nextAttemptId++ });
  if (attempts.length > 300) attempts.length = 300;
}

export function addEvent(event: Omit<ClientEvent, "id">): void {
  events.unshift({ ...event, id: nextEventId++ });
  if (events.length > 500) events.length = 500;
}