import { Capacitor } from "@capacitor/core";
import { FirebaseMessaging } from "@capacitor-firebase/messaging";
import { getApps, initializeApp } from "firebase/app";
import type { Platform } from "@relcast/notification-contracts";
import { api } from "./api";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ""
};

type EventCallback = (type: "received" | "opened", notificationId: string) => void;
let listenersReady = false;
let currentUserId = "";
let registeredCallback: ((fid: string) => void) | undefined;
let eventCallback: EventCallback | undefined;

export function getPlatform(): Platform {
  if (!Capacitor.isNativePlatform()) return "web";
  return Capacitor.getPlatform() === "ios" ? "ios" : "android";
}

export function getStoredInstallationId(): string {
  return localStorage.getItem("relcast:poc:fid") || "";
}

function initializeWebFirebase(): void {
  if (Object.values(firebaseConfig).some((value) => !value)) {
    throw new Error("Set all VITE_FIREBASE_* values in apps/client-poc/.env.");
  }
  if (getApps().length === 0) initializeApp(firebaseConfig);
}

async function setupListeners(
  userId: string,
  onRegistered: (fid: string) => void,
  onEvent: EventCallback
): Promise<void> {
  currentUserId = userId;
  registeredCallback = onRegistered;
  eventCallback = onEvent;

  if (listenersReady) return;

  await FirebaseMessaging.addListener("registered", (event) => {
    localStorage.setItem("relcast:poc:fid", event.installationId);
    registeredCallback?.(event.installationId);
  });

  await FirebaseMessaging.addListener("unregistered", async (event) => {
    if (getStoredInstallationId() === event.installationId) {
      localStorage.removeItem("relcast:poc:fid");
      await api.unregisterDevice({
        userId: currentUserId,
        installationId: event.installationId
      }).catch(() => undefined);
    }
  });

  await FirebaseMessaging.addListener("notificationReceived", (event) => {
    const data = (event.notification.data || {}) as Record<string, unknown>;
    eventCallback?.("received", String(data.notificationId || ""));
  });

  if (Capacitor.isNativePlatform()) {
    await FirebaseMessaging.addListener("notificationActionPerformed", (event) => {
      const data = (event.notification.data || {}) as Record<string, unknown>;
      eventCallback?.("opened", String(data.notificationId || ""));
    });
  }

  listenersReady = true;
}

export async function registerForPush(
  userId: string,
  onRegistered: (fid: string) => void,
  onEvent: EventCallback
): Promise<void> {
  await setupListeners(userId, onRegistered, onEvent);

  if (Capacitor.isNativePlatform()) {
    const current = await FirebaseMessaging.checkPermissions();
    const permission = current.receive === "granted"
      ? current
      : await FirebaseMessaging.requestPermissions();

    if (permission.receive !== "granted") {
      throw new Error("Notification permission was not granted.");
    }

    await FirebaseMessaging.register();
    return;
  }

  if (!window.isSecureContext) throw new Error("Web Push requires HTTPS, except on localhost.");
  if (!("serviceWorker" in navigator) || !("Notification" in window)) {
    throw new Error("This browser does not support Web Push.");
  }

  initializeWebFirebase();

  if (Notification.permission === "denied") {
    throw new Error("Notifications are blocked by this browser. Change the site permission in browser settings.");
  }
  if (Notification.permission !== "granted") {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") throw new Error("Notification permission was not granted.");
  }

  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
  if (!vapidKey) throw new Error("Set VITE_FIREBASE_VAPID_KEY in apps/client-poc/.env.");

  const serviceWorkerRegistration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
  await FirebaseMessaging.register({ vapidKey, serviceWorkerRegistration });
}

export async function unregisterPush(): Promise<void> {
  await FirebaseMessaging.unregister();
}