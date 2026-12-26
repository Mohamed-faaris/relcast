import "dotenv/config";
import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import type { Priority } from "@relcast/notification-contracts";

let initialized = false;

export function isFirebaseConfigured(): boolean {
  return Boolean(process.env.FIREBASE_PROJECT_ID && process.env.GOOGLE_APPLICATION_CREDENTIALS);
}

function messaging() {
  if (!isFirebaseConfigured()) {
    throw new Error("Set FIREBASE_PROJECT_ID and GOOGLE_APPLICATION_CREDENTIALS.");
  }

  if (!initialized) {
    if (getApps().length === 0) {
      initializeApp({
        credential: applicationDefault(),
        projectId: process.env.FIREBASE_PROJECT_ID
      });
    }
    initialized = true;
  }

  return getMessaging();
}

export async function sendToFid(input: {
  installationId: string;
  notificationId: string;
  title: string;
  body: string;
  priority: Priority;
}): Promise<string> {
  const highPriority = input.priority !== "normal";

  return messaging().send({
    fid: input.installationId,
    notification: { title: input.title, body: input.body },
    data: {
      notificationId: input.notificationId,
      kind: "relcast-poc"
    },
    android: {
      priority: highPriority ? "high" : "normal",
      notification: {
        channelId: "relcast_alerts",
        sound: "default",
        tag: input.notificationId
      }
    },
    apns: {
      headers: { "apns-priority": "10" },
      payload: {
        aps: { sound: "default", "thread-id": "relcast-alerts" }
      }
    },
    webpush: {
      headers: { TTL: "3600" },
      notification: {
        icon: "/icon.svg",
        tag: input.notificationId,
        requireInteraction: highPriority
      }
    }
  });
}