# Relcast

Relcast is a multi-organization communication and action platform. The repository uses PNPM workspaces and Turborepo.

## Workspaces

    apps/
      app/            Main Relcast application starter
      client-poc/     React + Capacitor notification client
      server-poc/     Hono + Firebase notification backend
    packages/
      notification-contracts/   Shared Zod schemas and TypeScript contracts
      typescript-config/         Shared TypeScript configurations
    docs/
      PRODUCT.md
      TECHNICAL.md

The notification POC has no database. Its state is held in memory and is lost when the server restarts.

## Requirements

- Node.js 22.13+
- PNPM 12.31.0 (pinned in package.json)
- Firebase project with Cloud Messaging enabled
- Android: Android Studio/SDK and a device with Google Play services
- iOS: macOS, Xcode, Apple Developer signing, and an APNs authentication key

## Install

    npm install --global pnpm@12.31.0
    pnpm install

PNPM generates the workspace lockfile on the first install. Commit the generated pnpm-lock.yaml after dependency resolution.

## Run

    pnpm dev:app

Run both notification POC applications:

    cp apps/server-poc/.env.example apps/server-poc/.env
    cp apps/client-poc/.env.example apps/client-poc/.env
    cp apps/client-poc/public/firebase-config.example.js apps/client-poc/public/firebase-config.js

Fill in Firebase settings, then:

    pnpm dev:poc

Client: http://localhost:5173
API: http://localhost:4000

For a phone, localhost refers to the phone itself. Configure VITE_API_URL to an address reachable by the device. Web Push requires HTTPS except on localhost.

## Native projects

After configuring Firebase app IDs and native configuration files:

    pnpm --filter @relcast/client-poc cap:add:android
    pnpm --filter @relcast/client-poc cap:add:ios
    pnpm --filter @relcast/client-poc cap:sync
    pnpm --filter @relcast/client-poc cap:open:android
    pnpm --filter @relcast/client-poc cap:open:ios

Android can be developed on Linux. iOS builds require macOS and Xcode. Follow the FID setup in docs/TECHNICAL.md before registering push.

## POC scope

The POC tests device registration, FCM push, foreground/background behavior, opening, acknowledgment, and repeat reminders. It is not production-ready: no authentication, durable persistence, tenant isolation, or production-grade abuse controls.