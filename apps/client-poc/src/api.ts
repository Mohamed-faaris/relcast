import type { CreateNotificationInput, Platform, Priority } from "@relcast/notification-contracts";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/$/, "");

export interface InboxItem {
  id: string;
  title: string;
  body: string;
  priority: Priority;
  state: "pending" | "acknowledged" | "expired";
  attemptsSent: number;
  createdAt: string;
  expiresAt: string;
  acknowledgedAt: string | null;
}

export interface DashboardData {
  firebaseConfigured: boolean;
  devices: Array<{
    userId: string;
    platform: Platform;
    active: boolean;
    permissionStatus: string;
    installationSuffix: string;
    lastSeenAt: string;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    targetUserId: string;
    priority: Priority;
    createdAt: string;
    expiresAt: string;
    recipients: number;
    acknowledged: number;
    pending: number;
  }>;
  attempts: Array<{
    id: number;
    notificationId: string;
    userId: string;
    platform: Platform;
    attemptNumber: number;
    status: string;
    errorCode: string | null;
    createdAt: string;
  }>;
  events: Array<{
    id: number;
    notificationId: string | null;
    userId: string;
    platform: Platform;
    eventType: string;
    createdAt: string;
  }>;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(API_URL + path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers || {})
    }
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "Request failed: " + response.status);
  return payload as T;
}

export const api = {
  registerDevice: (input: {
    userId: string;
    installationId: string;
    platform: Platform;
    permissionStatus: string;
  }) => request<{ ok: boolean }>("/api/devices/register", {
    method: "POST",
    body: JSON.stringify(input)
  }),

  unregisterDevice: (input: { userId: string; installationId: string }) =>
    request<{ ok: boolean }>("/api/devices/unregister", {
      method: "POST",
      body: JSON.stringify(input)
    }),

  dashboard: () => request<DashboardData>("/api/dashboard"),

  inbox: (userId: string) =>
    request<{ items: InboxItem[] }>("/api/inbox/" + encodeURIComponent(userId)),

  recordEvent: (input: {
    userId: string;
    installationId: string;
    eventType: "received" | "opened";
    notificationId?: string;
  }) => request<{ ok: boolean }>("/api/events", {
    method: "POST",
    body: JSON.stringify(input)
  }),

  acknowledge: (notificationId: string, input: { userId: string; installationId: string }) =>
    request<{ ok: boolean; state: string }>("/api/notifications/" + notificationId + "/acknowledge", {
      method: "POST",
      body: JSON.stringify(input)
    }),

  send: (adminToken: string, input: CreateNotificationInput) =>
    request<{ id: string; recipients: number }>("/api/notifications", {
      method: "POST",
      headers: { Authorization: "Bearer " + adminToken },
      body: JSON.stringify(input)
    })
};