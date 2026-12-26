/// <reference types="@capacitor-firebase/messaging" />

import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.relcast.clientpoc",
  appName: "Relcast Notification POC",
  webDir: "dist",
  plugins: {
    FirebaseMessaging: {
      presentationOptions: ["alert", "badge", "sound"]
    }
  }
};

export default config;