import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import { env } from "../env.js";

let configured = false;

export function firebaseStatus() {
  return Boolean(env.FIREBASE_PROJECT_ID && env.GOOGLE_APPLICATION_CREDENTIALS);
}

function messaging() {
  if (!firebaseStatus()) throw new Error("Firebase push is not configured. Set FIREBASE_PROJECT_ID and GOOGLE_APPLICATION_CREDENTIALS.");
  if (!configured) {
    if (!getApps().length) {
      initializeApp({
        credential: applicationDefault(),
        projectId: env.FIREBASE_PROJECT_ID
      });
    }
    configured = true;
  }
  return getMessaging();
}

export async function sendPush(input: {
  fid: string;
  title: string;
  body: string;
  data: Record<string, string>;
  priority: "normal" | "important" | "urgent" | "critical";
}) {
  const high = input.priority !== "normal";
  return messaging().send({
    fid: input.fid,
    notification: { title: input.title, body: input.body },
    data: input.data,
    android: {
      priority: high ? "high" : "normal",
      notification: {
        channelId: "relcast_alerts",
        sound: "default"
      }
    },
    apns: {
      headers: { "apns-priority": "10" },
      payload: { aps: { sound: "default" } }
    },
    webpush: {
      headers: { TTL: "3600" },
      notification: { icon: "/icon.svg", requireInteraction: input.priority === "critical" }
    }
  });
}
