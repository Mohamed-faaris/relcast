import {
  boolean, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid
} from "drizzle-orm/pg-core";
import { user } from "./auth.js";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

export const organizations = pgTable("organizations", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  description: text("description"),
  createdBy: text("created_by").notNull().references(() => user.id),
  createdAt: createdAt(),
  updatedAt: updatedAt()
}, (table) => [
  uniqueIndex("organizations_slug_idx").on(table.slug),
  index("organizations_created_by_idx").on(table.createdBy)
]);

export const memberships = pgTable("memberships", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("active"),
  joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: createdAt()
}, (table) => [
  uniqueIndex("memberships_org_user_idx").on(table.organizationId, table.userId),
  index("memberships_user_idx").on(table.userId),
  index("memberships_org_status_idx").on(table.organizationId, table.status)
]);

export const roles = pgTable("roles", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  permissions: jsonb("permissions").$type<string[]>().notNull().default([]),
  createdAt: createdAt()
}, (table) => [
  uniqueIndex("roles_org_name_idx").on(table.organizationId, table.name),
  index("roles_org_idx").on(table.organizationId)
]);

export const roleGrants = pgTable("role_grants", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  roleId: uuid("role_id").notNull().references(() => roles.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  scopeType: text("scope_type").notNull().default("organization"),
  scopeId: text("scope_id"),
  grantedBy: text("granted_by").references(() => user.id),
  createdAt: createdAt()
}, (table) => [
  index("role_grants_user_scope_idx").on(table.userId, table.organizationId, table.scopeType, table.scopeId),
  index("role_grants_role_idx").on(table.roleId)
]);

export const tags = pgTable("tags", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").references(() => organizations.id, { onDelete: "cascade" }),
  parentId: uuid("parent_id").references(() => tags.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  description: text("description"),
  joinPolicy: text("join_policy").notNull().default("assigned"),
  createdBy: text("created_by").references(() => user.id),
  createdAt: createdAt()
}, (table) => [
  index("tags_org_idx").on(table.organizationId),
  index("tags_parent_idx").on(table.parentId),
  uniqueIndex("tags_org_slug_idx").on(table.organizationId, table.slug)
]);

export const tagMemberships = pgTable("tag_memberships", {
  id: uuid("id").defaultRandom().primaryKey(),
  tagId: uuid("tag_id").notNull().references(() => tags.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("active"),
  source: text("source").notNull().default("assigned"),
  assignedBy: text("assigned_by").references(() => user.id),
  createdAt: createdAt()
}, (table) => [
  uniqueIndex("tag_memberships_tag_user_idx").on(table.tagId, table.userId),
  index("tag_memberships_user_idx").on(table.userId)
]);

export const groups = pgTable("groups", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  description: text("description"),
  joinPolicy: text("join_policy").notNull().default("approval"),
  status: text("status").notNull().default("active"),
  createdBy: text("created_by").notNull().references(() => user.id),
  createdAt: createdAt(),
  updatedAt: updatedAt()
}, (table) => [
  uniqueIndex("groups_org_slug_idx").on(table.organizationId, table.slug),
  index("groups_org_idx").on(table.organizationId)
]);

export const groupMemberships = pgTable("group_memberships", {
  id: uuid("id").defaultRandom().primaryKey(),
  groupId: uuid("group_id").notNull().references(() => groups.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("pending"),
  role: text("role").notNull().default("member"),
  invitedBy: text("invited_by").references(() => user.id),
  createdAt: createdAt(),
  updatedAt: updatedAt()
}, (table) => [
  uniqueIndex("group_memberships_group_user_idx").on(table.groupId, table.userId),
  index("group_memberships_user_idx").on(table.userId)
]);

export const communications = pgTable("communications", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  createdBy: text("created_by").notNull().references(() => user.id),
  title: text("title").notNull(),
  body: text("body").notNull(),
  kind: text("kind").notNull().default("announcement"),
  priority: text("priority").notNull().default("normal"),
  status: text("status").notNull().default("published"),
  audience: jsonb("audience").$type<{ tagIds?: string[]; userIds?: string[]; includeAllMembers?: boolean }>().notNull().default({}),
  publishAt: timestamp("publish_at", { withTimezone: true }).notNull().defaultNow(),
  deadlineAt: timestamp("deadline_at", { withTimezone: true }),
  createdAt: createdAt(),
  updatedAt: updatedAt()
}, (table) => [
  index("communications_org_published_idx").on(table.organizationId, table.publishAt),
  index("communications_creator_idx").on(table.createdBy)
]);

export const communicationActions = pgTable("communication_actions", {
  id: uuid("id").defaultRandom().primaryKey(),
  communicationId: uuid("communication_id").notNull().references(() => communications.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  title: text("title").notNull(),
  required: boolean("required").notNull().default(false),
  position: integer("position").notNull().default(0),
  config: jsonb("config").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: createdAt()
}, (table) => [index("communication_actions_parent_idx").on(table.communicationId)]);

export const communicationRecipients = pgTable("communication_recipients", {
  id: uuid("id").defaultRandom().primaryKey(),
  communicationId: uuid("communication_id").notNull().references(() => communications.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  state: text("state").notNull().default("pending"),
  deliveredAt: timestamp("delivered_at", { withTimezone: true }),
  readAt: timestamp("read_at", { withTimezone: true }),
  acknowledgedAt: timestamp("acknowledged_at", { withTimezone: true }),
  respondedAt: timestamp("responded_at", { withTimezone: true }),
  createdAt: createdAt()
}, (table) => [
  uniqueIndex("communication_recipients_user_idx").on(table.communicationId, table.userId),
  index("communication_recipients_user_state_idx").on(table.userId, table.state)
]);

export const actionResponses = pgTable("action_responses", {
  id: uuid("id").defaultRandom().primaryKey(),
  actionId: uuid("action_id").notNull().references(() => communicationActions.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  response: jsonb("response").$type<unknown>().notNull(),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: updatedAt()
}, (table) => [
  uniqueIndex("action_responses_action_user_idx").on(table.actionId, table.userId),
  index("action_responses_user_idx").on(table.userId)
]);

export const shareLinks = pgTable("share_links", {
  id: uuid("id").defaultRandom().primaryKey(),
  communicationId: uuid("communication_id").notNull().references(() => communications.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  createdBy: text("created_by").notNull().references(() => user.id),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: createdAt()
}, (table) => [index("share_links_communication_idx").on(table.communicationId)]);

export const deviceInstallations = pgTable("device_installations", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  installationId: text("installation_id").notNull().unique(),
  platform: text("platform").notNull(),
  permissionStatus: text("permission_status").notNull().default("granted"),
  active: boolean("active").notNull().default(true),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: createdAt(),
  updatedAt: updatedAt()
}, (table) => [
  index("device_installations_user_idx").on(table.userId),
  index("device_installations_active_idx").on(table.active)
]);

export const notificationDeliveries = pgTable("notification_deliveries", {
  id: uuid("id").defaultRandom().primaryKey(),
  communicationId: uuid("communication_id").references(() => communications.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  deviceInstallationId: uuid("device_installation_id").references(() => deviceInstallations.id, { onDelete: "set null" }),
  status: text("status").notNull().default("pending"),
  attemptCount: integer("attempt_count").notNull().default(0),
  nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true }).notNull().defaultNow(),
  acknowledgedAt: timestamp("acknowledged_at", { withTimezone: true }),
  createdAt: createdAt()
}, (table) => [
  index("notification_deliveries_due_idx").on(table.status, table.nextAttemptAt),
  index("notification_deliveries_user_idx").on(table.userId)
]);

export const deliveryAttempts = pgTable("delivery_attempts", {
  id: uuid("id").defaultRandom().primaryKey(),
  deliveryId: uuid("delivery_id").notNull().references(() => notificationDeliveries.id, { onDelete: "cascade" }),
  provider: text("provider").notNull().default("fcm"),
  providerMessageId: text("provider_message_id"),
  status: text("status").notNull(),
  errorCode: text("error_code"),
  createdAt: createdAt()
}, (table) => [index("delivery_attempts_delivery_idx").on(table.deliveryId)]);

export const outboxEvents = pgTable("outbox_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventType: text("event_type").notNull(),
  aggregateId: text("aggregate_id").notNull(),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
  status: text("status").notNull().default("pending"),
  attempts: integer("attempts").notNull().default(0),
  availableAt: timestamp("available_at", { withTimezone: true }).notNull().defaultNow(),
  lockedAt: timestamp("locked_at", { withTimezone: true }),
  processedAt: timestamp("processed_at", { withTimezone: true }),
  createdAt: createdAt()
}, (table) => [
  index("outbox_events_due_idx").on(table.status, table.availableAt),
  index("outbox_events_aggregate_idx").on(table.aggregateId)
]);

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").references(() => organizations.id, { onDelete: "cascade" }),
  actorId: text("actor_id").references(() => user.id),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: createdAt()
}, (table) => [
  index("audit_logs_org_created_idx").on(table.organizationId, table.createdAt),
  index("audit_logs_actor_idx").on(table.actorId)
]);
