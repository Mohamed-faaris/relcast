import "dotenv/config";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { devicesRoute } from "./routes/devices.js";
import { eventsRoute } from "./routes/events.js";
import { notificationsRoute } from "./routes/notifications.js";
import { dashboardRoute } from "./routes/dashboard.js";
import { runReminderSweep } from "./services/notifications.js";

const app = new Hono();
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use("/api/*", cors({
  origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
  allowHeaders: ["Content-Type", "Authorization"],
  allowMethods: ["GET", "POST", "OPTIONS"]
}));

app.route("/api", dashboardRoute);
app.route("/api", devicesRoute);
app.route("/api", notificationsRoute);
app.route("/api", eventsRoute);

app.onError((error, c) => {
  console.error("POC API error:", error);
  return c.json({ error: "Unexpected server error." }, 500);
});

const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || "0.0.0.0";

serve({ fetch: app.fetch, port, hostname: host }, (info) => {
  console.log("Relcast notification POC API listening on " + info.address + ":" + info.port);
});

let sweepActive = false;
setInterval(async () => {
  if (sweepActive) return;
  sweepActive = true;
  try {
    await runReminderSweep();
  } catch (error) {
    console.error("Reminder sweep failed:", error);
  } finally {
    sweepActive = false;
  }
}, 2000);