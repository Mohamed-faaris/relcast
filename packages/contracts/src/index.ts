import { z } from "zod";

export const organizationCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional()
});

export const tagCreateSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(240).optional(),
  parentId: z.string().uuid().nullable().optional(),
  joinPolicy: z.enum(["assigned", "open", "approval", "invite"]).default("assigned")
});

export const groupCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).optional(),
  joinPolicy: z.enum(["open", "approval", "invite"]).default("approval")
});

export const actionCreateSchema = z.object({
  kind: z.enum(["acknowledgment", "poll", "form", "task", "checklist"]),
  title: z.string().trim().min(1).max(160),
  required: z.boolean().default(false),
  config: z.record(z.string(), z.unknown()).default({})
});

export const communicationCreateSchema = z.object({
  title: z.string().trim().min(3).max(180),
  body: z.string().trim().min(1).max(10000),
  kind: z.enum(["announcement", "event", "task", "feedback", "alert"]).default("announcement"),
  priority: z.enum(["normal", "important", "urgent", "critical"]).default("normal"),
  audience: z.object({
    tagIds: z.array(z.string().uuid()).default([]),
    userIds: z.array(z.string().min(1)).default([]),
    includeAllMembers: z.boolean().default(false)
  }).default({ tagIds: [], userIds: [], includeAllMembers: false }),
  deadlineAt: z.string().datetime().nullable().optional(),
  actions: z.array(actionCreateSchema).max(10).default([])
});

export const actionResponseSchema = z.object({
  response: z.unknown()
});

export const deviceRegistrationSchema = z.object({
  installationId: z.string().min(10).max(256),
  platform: z.enum(["web", "android", "ios"]),
  permissionStatus: z.enum(["granted", "denied", "prompt"])
});

export const roleCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional(),
  permissions: z.array(z.string().min(1).max(80)).max(100)
});

export type OrganizationCreateInput = z.infer<typeof organizationCreateSchema>;
export type TagCreateInput = z.infer<typeof tagCreateSchema>;
export type GroupCreateInput = z.infer<typeof groupCreateSchema>;
export type CommunicationCreateInput = z.infer<typeof communicationCreateSchema>;
export type DeviceRegistrationInput = z.infer<typeof deviceRegistrationSchema>;
