CREATE TABLE "user" (
  "id" text PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "email" text NOT NULL UNIQUE,
  "email_verified" boolean DEFAULT false NOT NULL,
  "image" text,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
  "id" text PRIMARY KEY NOT NULL,
  "expires_at" timestamptz NOT NULL,
  "token" text NOT NULL UNIQUE,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL,
  "ip_address" text,
  "user_agent" text,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE "account" (
  "id" text PRIMARY KEY NOT NULL,
  "account_id" text NOT NULL,
  "provider_id" text NOT NULL,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "access_token" text,
  "refresh_token" text,
  "id_token" text,
  "access_token_expires_at" timestamptz,
  "refresh_token_expires_at" timestamptz,
  "scope" text,
  "password" text,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification" (
  "id" text PRIMARY KEY NOT NULL,
  "identifier" text NOT NULL,
  "value" text NOT NULL,
  "expires_at" timestamptz NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "organizations" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "slug" text NOT NULL,
  "description" text,
  "created_by" text NOT NULL REFERENCES "user"("id"),
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "organizations_slug_idx" ON "organizations" ("slug");
CREATE INDEX "organizations_created_by_idx" ON "organizations" ("created_by");
--> statement-breakpoint
CREATE TABLE "memberships" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "status" text NOT NULL DEFAULT 'active',
  "joined_at" timestamptz DEFAULT now() NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "memberships_org_user_idx" ON "memberships" ("organization_id", "user_id");
CREATE INDEX "memberships_user_idx" ON "memberships" ("user_id");
CREATE INDEX "memberships_org_status_idx" ON "memberships" ("organization_id", "status");
--> statement-breakpoint
CREATE TABLE "roles" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "name" text NOT NULL,
  "description" text,
  "permissions" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "roles_org_name_idx" ON "roles" ("organization_id", "name");
CREATE INDEX "roles_org_idx" ON "roles" ("organization_id");
--> statement-breakpoint
CREATE TABLE "role_grants" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "role_id" uuid NOT NULL REFERENCES "roles"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "scope_type" text NOT NULL DEFAULT 'organization',
  "scope_id" text,
  "granted_by" text REFERENCES "user"("id"),
  "created_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "role_grants_user_scope_idx" ON "role_grants" ("user_id", "organization_id", "scope_type", "scope_id");
CREATE INDEX "role_grants_role_idx" ON "role_grants" ("role_id");
--> statement-breakpoint
CREATE TABLE "tags" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid REFERENCES "organizations"("id") ON DELETE CASCADE,
  "parent_id" uuid REFERENCES "tags"("id") ON DELETE SET NULL,
  "name" text NOT NULL,
  "slug" text NOT NULL,
  "description" text,
  "join_policy" text NOT NULL DEFAULT 'assigned',
  "created_by" text REFERENCES "user"("id"),
  "created_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "tags_org_idx" ON "tags" ("organization_id");
CREATE INDEX "tags_parent_idx" ON "tags" ("parent_id");
CREATE UNIQUE INDEX "tags_org_slug_idx" ON "tags" ("organization_id", "slug");
--> statement-breakpoint
CREATE TABLE "tag_memberships" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "tag_id" uuid NOT NULL REFERENCES "tags"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "status" text NOT NULL DEFAULT 'active',
  "source" text NOT NULL DEFAULT 'assigned',
  "assigned_by" text REFERENCES "user"("id"),
  "created_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "tag_memberships_tag_user_idx" ON "tag_memberships" ("tag_id", "user_id");
CREATE INDEX "tag_memberships_user_idx" ON "tag_memberships" ("user_id");
--> statement-breakpoint
CREATE TABLE "groups" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "name" text NOT NULL,
  "slug" text NOT NULL,
  "description" text,
  "join_policy" text NOT NULL DEFAULT 'approval',
  "status" text NOT NULL DEFAULT 'active',
  "created_by" text NOT NULL REFERENCES "user"("id"),
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "groups_org_slug_idx" ON "groups" ("organization_id", "slug");
CREATE INDEX "groups_org_idx" ON "groups" ("organization_id");
--> statement-breakpoint
CREATE TABLE "group_memberships" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "group_id" uuid NOT NULL REFERENCES "groups"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "status" text NOT NULL DEFAULT 'pending',
  "role" text NOT NULL DEFAULT 'member',
  "invited_by" text REFERENCES "user"("id"),
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "group_memberships_group_user_idx" ON "group_memberships" ("group_id", "user_id");
CREATE INDEX "group_memberships_user_idx" ON "group_memberships" ("user_id");
--> statement-breakpoint
CREATE TABLE "communications" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "created_by" text NOT NULL REFERENCES "user"("id"),
  "title" text NOT NULL,
  "body" text NOT NULL,
  "kind" text NOT NULL DEFAULT 'announcement',
  "priority" text NOT NULL DEFAULT 'normal',
  "status" text NOT NULL DEFAULT 'published',
  "audience" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "publish_at" timestamptz DEFAULT now() NOT NULL,
  "deadline_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "communications_org_published_idx" ON "communications" ("organization_id", "publish_at");
CREATE INDEX "communications_creator_idx" ON "communications" ("created_by");
--> statement-breakpoint
CREATE TABLE "communication_actions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "communication_id" uuid NOT NULL REFERENCES "communications"("id") ON DELETE CASCADE,
  "kind" text NOT NULL,
  "title" text NOT NULL,
  "required" boolean DEFAULT false NOT NULL,
  "position" integer DEFAULT 0 NOT NULL,
  "config" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "communication_actions_parent_idx" ON "communication_actions" ("communication_id");
--> statement-breakpoint
CREATE TABLE "communication_recipients" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "communication_id" uuid NOT NULL REFERENCES "communications"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "state" text NOT NULL DEFAULT 'pending',
  "delivered_at" timestamptz,
  "read_at" timestamptz,
  "acknowledged_at" timestamptz,
  "responded_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "communication_recipients_user_idx" ON "communication_recipients" ("communication_id", "user_id");
CREATE INDEX "communication_recipients_user_state_idx" ON "communication_recipients" ("user_id", "state");
--> statement-breakpoint
CREATE TABLE "action_responses" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "action_id" uuid NOT NULL REFERENCES "communication_actions"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "response" jsonb NOT NULL,
  "submitted_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "action_responses_action_user_idx" ON "action_responses" ("action_id", "user_id");
CREATE INDEX "action_responses_user_idx" ON "action_responses" ("user_id");
--> statement-breakpoint
CREATE TABLE "share_links" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "communication_id" uuid NOT NULL REFERENCES "communications"("id") ON DELETE CASCADE,
  "token" text NOT NULL UNIQUE,
  "created_by" text NOT NULL REFERENCES "user"("id"),
  "expires_at" timestamptz,
  "revoked_at" timestamptz,
  "view_count" integer DEFAULT 0 NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "share_links_communication_idx" ON "share_links" ("communication_id");
--> statement-breakpoint
CREATE TABLE "device_installations" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "installation_id" text NOT NULL UNIQUE,
  "platform" text NOT NULL,
  "permission_status" text NOT NULL DEFAULT 'granted',
  "active" boolean DEFAULT true NOT NULL,
  "last_seen_at" timestamptz DEFAULT now() NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "device_installations_user_idx" ON "device_installations" ("user_id");
CREATE INDEX "device_installations_active_idx" ON "device_installations" ("active");
--> statement-breakpoint
CREATE TABLE "notification_deliveries" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "communication_id" uuid REFERENCES "communications"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "device_installation_id" uuid REFERENCES "device_installations"("id") ON DELETE SET NULL,
  "status" text NOT NULL DEFAULT 'pending',
  "attempt_count" integer DEFAULT 0 NOT NULL,
  "next_attempt_at" timestamptz DEFAULT now() NOT NULL,
  "acknowledged_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "notification_deliveries_due_idx" ON "notification_deliveries" ("status", "next_attempt_at");
CREATE INDEX "notification_deliveries_user_idx" ON "notification_deliveries" ("user_id");
--> statement-breakpoint
CREATE TABLE "delivery_attempts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "delivery_id" uuid NOT NULL REFERENCES "notification_deliveries"("id") ON DELETE CASCADE,
  "provider" text DEFAULT 'fcm' NOT NULL,
  "provider_message_id" text,
  "status" text NOT NULL,
  "error_code" text,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "delivery_attempts_delivery_idx" ON "delivery_attempts" ("delivery_id");
--> statement-breakpoint
CREATE TABLE "outbox_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "event_type" text NOT NULL,
  "aggregate_id" text NOT NULL,
  "payload" jsonb NOT NULL,
  "status" text DEFAULT 'pending' NOT NULL,
  "attempts" integer DEFAULT 0 NOT NULL,
  "available_at" timestamptz DEFAULT now() NOT NULL,
  "locked_at" timestamptz,
  "processed_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "outbox_events_due_idx" ON "outbox_events" ("status", "available_at");
CREATE INDEX "outbox_events_aggregate_idx" ON "outbox_events" ("aggregate_id");
--> statement-breakpoint
CREATE TABLE "audit_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid REFERENCES "organizations"("id") ON DELETE CASCADE,
  "actor_id" text REFERENCES "user"("id"),
  "action" text NOT NULL,
  "entity_type" text NOT NULL,
  "entity_id" text,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "audit_logs_org_created_idx" ON "audit_logs" ("organization_id", "created_at");
CREATE INDEX "audit_logs_actor_idx" ON "audit_logs" ("actor_id");