importScripts("/firebase-config.js");
importScripts("https://www.gstatic.com/firebasejs/12.5.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.5.0/firebase-messaging-compat.js");

if (!self.__RELCAST_FIREBASE_CONFIG__ || self.__RELCAST_FIREBASE_CONFIG__.apiKey === "REPLACE_ME") {
  throw new Error("Configure public/firebase-config.js before enabling Web Push.");
}

firebase.initializeApp(self.__RELCAST_FIREBASE_CONFIG__);
firebase.messaging();

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const data = event.notification.data || {};
  const fcmData = data.FCM_MSG && data.FCM_MSG.data ? data.FCM_MSG.data : {};
  const notificationId = data.notificationId || fcmData.notificationId || "";
  const target = new URL("/", self.location.origin);
  if (notificationId) target.searchParams.set("notificationId", notificationId);

  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if ("focus" in client) {
        await client.navigate(target.href);
        return client.focus();
      }
    }
    return clients.openWindow(target.href);
  })());
});