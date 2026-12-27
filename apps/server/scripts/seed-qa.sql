\set ON_ERROR_STOP on
\if :{?qa_email}
\else
  \echo 'Pass -v qa_email=the-registered-qa-email'
  \quit 2
\endif

BEGIN;

SELECT id AS qa_user_id FROM "user" WHERE email = :'qa_email' \gset
\if :{?qa_user_id}
\else
  \echo 'QA user not found. Register this account through the Relcast web UI first.'
  ROLLBACK;
  \quit 2
\endif

-- Refuse to reuse the workspace slug if it belongs to an unrelated organization.
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM organizations WHERE slug = 'relcast-qa-demo' AND id <> 'a1000000-0000-4000-8000-000000000001'::uuid) THEN
    RAISE EXCEPTION 'relcast-qa-demo already exists with a different organization ID';
  END IF;
END $$;

-- Additional directory-only users intentionally have no login accounts.
INSERT INTO "user" (id, name, email, email_verified)
VALUES
  ('relcast-qa-member-01', 'Aarav Kumar', 'aarav.kumar@example.test', true),
  ('relcast-qa-member-02', 'Nila Raman', 'nila.raman@example.test', true),
  ('relcast-qa-member-03', 'Dev Shah', 'dev.shah@example.test', true),
  ('relcast-qa-member-04', 'Mira Joseph', 'mira.joseph@example.test', true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email;

INSERT INTO organizations (id, name, slug, created_by)
VALUES ('a1000000-0000-4000-8000-000000000001', 'Relcast QA Workspace', 'relcast-qa-demo', :'qa_user_id')
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, created_by = EXCLUDED.created_by
RETURNING id \gset

INSERT INTO memberships (organization_id, user_id, status)
SELECT 'a1000000-0000-4000-8000-000000000001', member_id, 'active'
FROM unnest(ARRAY[:'qa_user_id', 'relcast-qa-member-01', 'relcast-qa-member-02', 'relcast-qa-member-03', 'relcast-qa-member-04']) AS members(member_id)
ON CONFLICT (organization_id, user_id) DO UPDATE SET status = 'active';

INSERT INTO roles (id, organization_id, name, permissions)
VALUES ('a2000000-0000-4000-8000-000000000001', 'a1000000-0000-4000-8000-000000000001', 'QA Workspace Owner', '["organization.manage","tags.manage","groups.manage","communications.publish","communications.monitor","roles.manage"]'::jsonb)
ON CONFLICT (id) DO UPDATE SET permissions = EXCLUDED.permissions;
INSERT INTO role_grants (role_id, user_id, scope_type, scope_id, granted_by)
SELECT 'a2000000-0000-4000-8000-000000000001', :'qa_user_id', 'organization', 'a1000000-0000-4000-8000-000000000001', :'qa_user_id'
WHERE NOT EXISTS (SELECT 1 FROM role_grants WHERE role_id = 'a2000000-0000-4000-8000-000000000001' AND user_id = :'qa_user_id' AND scope_type = 'organization' AND scope_id = 'a1000000-0000-4000-8000-000000000001');

INSERT INTO tags (id, organization_id, name, description, join_policy, created_by)
VALUES
 ('a3000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','Computer Science','CSE department members','open',:'qa_user_id'),
 ('a3000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000001','Announcements','General workspace announcements','assigned',:'qa_user_id'),
 ('a3000000-0000-4000-8000-000000000003','a1000000-0000-4000-8000-000000000001','Final Year','Final-year student cohort','approval',:'qa_user_id')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description;

INSERT INTO tag_memberships (tag_id, user_id, status, assigned_by)
SELECT tag_id, member_id, 'active', :'qa_user_id'
FROM (VALUES
 ('a3000000-0000-4000-8000-000000000001'::uuid, :'qa_user_id'),
 ('a3000000-0000-4000-8000-000000000001'::uuid, 'relcast-qa-member-01'),
 ('a3000000-0000-4000-8000-000000000002'::uuid, :'qa_user_id'),
 ('a3000000-0000-4000-8000-000000000002'::uuid, 'relcast-qa-member-02'),
 ('a3000000-0000-4000-8000-000000000003'::uuid, 'relcast-qa-member-03')
) AS seeded(tag_id, member_id)
ON CONFLICT (tag_id, user_id) DO UPDATE SET status = 'active';

INSERT INTO groups (id, organization_id, name, description, join_policy, status, created_by)
VALUES
 ('a4000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','Robotics Club','Build nights, demos and robotics discussions.','approval','active',:'qa_user_id'),
 ('a4000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000001','Hackathon Team','Planning group for the campus hackathon.','invite','pending_approval',:'qa_user_id'),
 ('a4000000-0000-4000-8000-000000000003','a1000000-0000-4000-8000-000000000001','Open Source Circle','Peer learning and open-source contributions.','open','active',:'qa_user_id')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, status = EXCLUDED.status;
INSERT INTO group_memberships (group_id, user_id, status, role)
VALUES
 ('a4000000-0000-4000-8000-000000000001',:'qa_user_id','active','owner'),
 ('a4000000-0000-4000-8000-000000000001','relcast-qa-member-01','active','member'),
 ('a4000000-0000-4000-8000-000000000002',:'qa_user_id','pending','owner'),
 ('a4000000-0000-4000-8000-000000000003',:'qa_user_id','active','owner')
ON CONFLICT (group_id, user_id) DO UPDATE SET status = EXCLUDED.status, role = EXCLUDED.role;

INSERT INTO communications (id, organization_id, author_id, title, body, priority, status)
VALUES
 ('a5000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001',:'qa_user_id','Updated CSE timetable','The revised timetable is available. Please review the lab and lecture changes before Monday.','important','published'),
 ('a5000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000001',:'qa_user_id','Project review registration','Register your project team for the next review slot by Friday.','urgent','published'),
 ('a5000000-0000-4000-8000-000000000003','a1000000-0000-4000-8000-000000000001',:'qa_user_id','Campus maintenance notice','The main computer lab will be unavailable during scheduled maintenance.','normal','published')
ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, body = EXCLUDED.body, priority = EXCLUDED.priority;

INSERT INTO communication_recipients (communication_id, user_id, source, viewed_at, acknowledged_at)
SELECT comm_id, member_id, '["qa-seed"]'::jsonb, CASE WHEN comm_id = 'a5000000-0000-4000-8000-000000000003'::uuid THEN now() ELSE NULL END,
       CASE WHEN comm_id = 'a5000000-0000-4000-8000-000000000003'::uuid THEN now() ELSE NULL END
FROM unnest(ARRAY['a5000000-0000-4000-8000-000000000001','a5000000-0000-4000-8000-000000000002','a5000000-0000-4000-8000-000000000003']::uuid[]) AS comms(comm_id)
CROSS JOIN unnest(ARRAY[:'qa_user_id','relcast-qa-member-01','relcast-qa-member-02','relcast-qa-member-03','relcast-qa-member-04']) AS members(member_id)
ON CONFLICT (communication_id, user_id) DO UPDATE SET source = EXCLUDED.source;

INSERT INTO communication_actions (id, communication_id, type, title, config)
VALUES
 ('a6000000-0000-4000-8000-000000000001','a5000000-0000-4000-8000-000000000001','acknowledgment','Acknowledge timetable update','{}'::jsonb),
 ('a6000000-0000-4000-8000-000000000002','a5000000-0000-4000-8000-000000000002','task','Register project review slot','{"description":"Submit your team and preferred review slot."}'::jsonb)
ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, config = EXCLUDED.config;

INSERT INTO action_responses (action_id, user_id, value)
VALUES ('a6000000-0000-4000-8000-000000000001', :'qa_user_id', '{"acknowledged":true}'::jsonb)
ON CONFLICT (action_id, user_id) DO UPDATE SET value = EXCLUDED.value, updated_at = now();

INSERT INTO communication_events (id, communication_id, user_id, event_type, metadata)
VALUES
 ('a7000000-0000-4000-8000-000000000001','a5000000-0000-4000-8000-000000000001',:'qa_user_id','viewed','{"source":"qa-seed"}'::jsonb),
 ('a7000000-0000-4000-8000-000000000002','a5000000-0000-4000-8000-000000000001',:'qa_user_id','acknowledged','{"source":"qa-seed"}'::jsonb),
 ('a7000000-0000-4000-8000-000000000003','a5000000-0000-4000-8000-000000000002','relcast-qa-member-01','viewed','{"source":"qa-seed"}'::jsonb)
ON CONFLICT (id) DO NOTHING;

COMMIT;
\echo 'QA seed completed for organization relcast-qa-demo.'