import { z } from "zod";

export const platformSchema = z.enum(["web", "android", "ios"]);
export const prioritySchema = z.enum(["normal", "urgent", "critical"]);

export const registerDeviceSchema = z.object({
  userId: z.string().trim().min(1).max(100),
  installationId: z.string().trim().min(10).max(256),
  platform: platformSchema,
  permissionStatus: z.enum(["granted", "denied", "prompt"]).default("granted")
});

export const unregisterDeviceSchema = z.object({
  userId: z.string().trim().min(1).max(100),
  installationId: z.string().trim().min(10).max(256)
});

export const createNotificationSchema = z.object({
  targetUserId: z.string().trim().min(1).max(100).default("*"),
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(500),
  priority: prioritySchema.default("normal"),
  reminderIntervalSeconds: z.number().int().min(5).max(3600).default(30),
  maxAttempts: z.number().int().min(1).max(10).default(3),
  expiresInMinutes: z.number().int().min(1).max(1440).default(10)
});

export const clientEventSchema = z.object({
  userId: z.string().trim().min(1).max(100),
  installationId: z.string().trim().min(10).max(256),
  eventType: z.enum(["received", "opened"]),
  notificationId: z.string().uuid().optional()
});

export const acknowledgeSchema = z.object({
  userId: z.string().trim().min(1).max(100),
  installationId: z.string().trim().min(10).max(256)
});

export type Platform = z.infer<typeof platformSchema>;
export type Priority = z.infer<typeof prioritySchema>;
export type RegisterDeviceInput = z.infer<typeof registerDeviceSchema>;
export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;
export type ClientEventInput = z.infer<typeof clientEventSchema>;