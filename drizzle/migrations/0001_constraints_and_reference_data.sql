-- ---------------------------------------------------------------------------
-- 1. Double-booking protection (Drizzle can't express EXCLUDE constraints)
--    Two blocks on the same physical unit may never overlap in time. Holds for
--    bookings, cleaning buffers, maintenance and holds alike, including when two
--    booking requests arrive at the same moment.
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS btree_gist;
--> statement-breakpoint
ALTER TABLE "unit_blocks"
  ADD CONSTRAINT "unit_blocks_no_overlap"
  EXCLUDE USING gist ("unit_id" WITH =, "period" WITH &&);
--> statement-breakpoint
ALTER TABLE "unit_blocks"
  ADD CONSTRAINT "unit_blocks_period_bounded"
  CHECK (NOT isempty("period") AND NOT lower_inf("period") AND NOT upper_inf("period"));
--> statement-breakpoint

-- ---------------------------------------------------------------------------
-- 2. Reference data required in every environment (including production).
--    Sample content lives in the development-only seed, not here.
-- ---------------------------------------------------------------------------

-- Size chart (inches), matching the site's Size Guide.
INSERT INTO "sizes" ("code", "label", "sort_order", "bust_min_in", "bust_max_in", "waist_min_in", "waist_max_in", "length_min_in", "length_max_in") VALUES
  ('small',  'Small',  1, 32, 34, 24, 27, 56, 58),
  ('medium', 'Medium', 2, 34, 36, 27, 29, 57, 59),
  ('large',  'Large',  3, 36, 38, 29, 31, 58, 60)
ON CONFLICT ("code") DO NOTHING;
--> statement-breakpoint

INSERT INTO "occasions" ("slug", "name", "sort_order") VALUES
  ('debut', 'Debut', 1),
  ('wedding-guest', 'Wedding Guest', 2),
  ('prom', 'Prom', 3),
  ('gala', 'Gala', 4),
  ('photoshoot', 'Photoshoot', 5),
  ('birthday', 'Birthday', 6)
ON CONFLICT ("slug") DO NOTHING;
--> statement-breakpoint

INSERT INTO "permissions" ("key", "description") VALUES
  ('bookings.read',        'View bookings and their history'),
  ('bookings.manage',      'Confirm, reject, cancel and update bookings'),
  ('payments.verify',      'Verify or reject customer payments'),
  ('deposits.settle',      'Refund, deduct from or forfeit security deposits'),
  ('returns.process',      'Record dress returns'),
  ('inspections.record',   'Record dress inspections and findings'),
  ('maintenance.manage',   'Schedule and complete cleaning and repairs'),
  ('inventory.manage',     'Add, edit and retire physical dress units'),
  ('catalogue.manage',     'Edit dress designs, photos and prices'),
  ('fittings.manage',      'Manage fitting slots and appointments'),
  ('customers.read',       'View customer records'),
  ('customers.manage',     'Edit customer records'),
  ('content.manage',       'Write and publish blog posts'),
  ('reviews.moderate',     'Publish or hide customer reviews'),
  ('notifications.send',   'Send notifications to customers'),
  ('settings.manage',      'Change business rules (fees, deposits, rental length)'),
  ('users.manage',         'Invite staff and assign roles'),
  ('audit.read',           'View the admin audit log')
ON CONFLICT ("key") DO NOTHING;
--> statement-breakpoint

INSERT INTO "roles" ("key", "name", "description") VALUES
  ('owner',   'Owner',   'Full access, including staff accounts and settings'),
  ('manager', 'Manager', 'Runs day-to-day operations and money, but not staff accounts'),
  ('staff',   'Staff',   'Handles bookings, returns, inspections and fittings'),
  ('editor',  'Editor',  'Manages blog posts and reviews')
ON CONFLICT ("key") DO NOTHING;
--> statement-breakpoint

INSERT INTO "role_permissions" ("role_id", "permission_id")
SELECT r.id, p.id
FROM "roles" r
JOIN "permissions" p ON
     r.key = 'owner'
  OR (r.key = 'manager' AND p.key NOT IN ('users.manage'))
  OR (r.key = 'staff' AND p.key IN (
        'bookings.read', 'bookings.manage', 'returns.process', 'inspections.record',
        'maintenance.manage', 'fittings.manage', 'customers.read'))
  OR (r.key = 'editor' AND p.key IN ('content.manage', 'reviews.moderate'))
ON CONFLICT DO NOTHING;
