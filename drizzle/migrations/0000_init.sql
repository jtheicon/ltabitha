CREATE TYPE "public"."block_reason" AS ENUM('booking', 'buffer', 'maintenance', 'hold');--> statement-breakpoint
CREATE TYPE "public"."booking_status" AS ENUM('pending', 'confirmed', 'paid', 'picked_up', 'returned', 'completed', 'cancelled', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."contact_type" AS ENUM('mobile', 'email', 'facebook', 'instagram', 'viber', 'other');--> statement-breakpoint
CREATE TYPE "public"."deposit_status" AS ENUM('pending', 'held', 'partially_refunded', 'refunded', 'forfeited');--> statement-breakpoint
CREATE TYPE "public"."design_status" AS ENUM('draft', 'active', 'archived');--> statement-breakpoint
CREATE TYPE "public"."finding_severity" AS ENUM('minor', 'moderate', 'major');--> statement-breakpoint
CREATE TYPE "public"."finding_type" AS ENUM('stain', 'tear', 'missing_item', 'odor', 'alteration', 'other');--> statement-breakpoint
CREATE TYPE "public"."fitting_status" AS ENUM('requested', 'confirmed', 'completed', 'cancelled', 'no_show');--> statement-breakpoint
CREATE TYPE "public"."fulfillment_method" AS ENUM('lalamove', 'studio_pickup');--> statement-breakpoint
CREATE TYPE "public"."image_kind" AS ENUM('main', 'detail', 'back', 'lookbook');--> statement-breakpoint
CREATE TYPE "public"."inspection_kind" AS ENUM('post_return', 'pre_rental', 'routine');--> statement-breakpoint
CREATE TYPE "public"."inspection_outcome" AS ENUM('pass', 'needs_cleaning', 'needs_repair', 'retire');--> statement-breakpoint
CREATE TYPE "public"."maintenance_status" AS ENUM('scheduled', 'in_progress', 'completed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."maintenance_type" AS ENUM('cleaning', 'dry_cleaning', 'repair', 'alteration');--> statement-breakpoint
CREATE TYPE "public"."notification_channel" AS ENUM('in_app', 'email', 'sms');--> statement-breakpoint
CREATE TYPE "public"."notification_status" AS ENUM('queued', 'sent', 'failed', 'read');--> statement-breakpoint
CREATE TYPE "public"."payment_method" AS ENUM('gcash', 'maya', 'bank_transfer', 'cash', 'online_gateway');--> statement-breakpoint
CREATE TYPE "public"."payment_purpose" AS ENUM('rental', 'deposit', 'extension', 'late_fee', 'damage_fee');--> statement-breakpoint
CREATE TYPE "public"."payment_status" AS ENUM('pending', 'verified', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."post_status" AS ENUM('draft', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."refund_status" AS ENUM('pending', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."return_method" AS ENUM('lalamove', 'in_person');--> statement-breakpoint
CREATE TYPE "public"."review_status" AS ENUM('pending', 'published', 'hidden');--> statement-breakpoint
CREATE TYPE "public"."unit_condition" AS ENUM('new', 'excellent', 'good', 'fair');--> statement-breakpoint
CREATE TYPE "public"."unit_status" AS ENUM('in_service', 'retired', 'lost');--> statement-breakpoint
CREATE TYPE "public"."user_status" AS ENUM('invited', 'active', 'disabled');--> statement-breakpoint
CREATE TABLE "permissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"description" text NOT NULL,
	CONSTRAINT "permissions_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "role_permissions" (
	"role_id" uuid NOT NULL,
	"permission_id" uuid NOT NULL,
	CONSTRAINT "role_permissions_role_id_permission_id_pk" PRIMARY KEY("role_id","permission_id")
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "roles_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "user_roles" (
	"user_id" uuid NOT NULL,
	"role_id" uuid NOT NULL,
	"granted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"granted_by" uuid,
	CONSTRAINT "user_roles_user_id_role_id_pk" PRIMARY KEY("user_id","role_id")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"password_hash" text,
	"display_name" text NOT NULL,
	"status" "user_status" DEFAULT 'active' NOT NULL,
	"email_verified_at" timestamp with time zone,
	"last_login_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_addresses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"label" text,
	"line1" text NOT NULL,
	"line2" text,
	"barangay" text,
	"city" text NOT NULL,
	"province" text NOT NULL,
	"postal_code" text,
	"landmark" text,
	"is_default" boolean DEFAULT false NOT NULL,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_contacts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"type" "contact_type" NOT NULL,
	"value" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_measurements" (
	"customer_id" uuid PRIMARY KEY NOT NULL,
	"bust_in" numeric(4, 1),
	"waist_in" numeric(4, 1),
	"hips_in" numeric(4, 1),
	"height_cm" numeric(4, 1),
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"email" text NOT NULL,
	"mobile" text NOT NULL,
	"marketing_opt_in" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "customers_userId_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "design_images" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"design_id" uuid NOT NULL,
	"url" text NOT NULL,
	"alt" text NOT NULL,
	"kind" "image_kind" DEFAULT 'main' NOT NULL,
	"position" smallint DEFAULT 0 NOT NULL,
	"focal_point" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "design_occasions" (
	"design_id" uuid NOT NULL,
	"occasion_id" uuid NOT NULL,
	CONSTRAINT "design_occasions_design_id_occasion_id_pk" PRIMARY KEY("design_id","occasion_id")
);
--> statement-breakpoint
CREATE TABLE "dress_designs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"color" text NOT NULL,
	"description" text NOT NULL,
	"stylist_note" text,
	"rental_fee_centavos" integer NOT NULL,
	"deposit_centavos" integer,
	"status" "design_status" DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "dress_designs_slug_unique" UNIQUE("slug"),
	CONSTRAINT "dress_designs_code_unique" UNIQUE("code"),
	CONSTRAINT "dress_designs_fee_non_negative" CHECK ("dress_designs"."rental_fee_centavos" >= 0),
	CONSTRAINT "dress_designs_deposit_non_negative" CHECK ("dress_designs"."deposit_centavos" IS NULL OR "dress_designs"."deposit_centavos" >= 0)
);
--> statement-breakpoint
CREATE TABLE "dress_units" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"design_id" uuid NOT NULL,
	"size_id" uuid NOT NULL,
	"sku" text NOT NULL,
	"bust_min_in" numeric(4, 1) NOT NULL,
	"bust_max_in" numeric(4, 1) NOT NULL,
	"waist_min_in" numeric(4, 1) NOT NULL,
	"waist_max_in" numeric(4, 1) NOT NULL,
	"length_in" numeric(4, 1) NOT NULL,
	"condition" "unit_condition" DEFAULT 'excellent' NOT NULL,
	"status" "unit_status" DEFAULT 'in_service' NOT NULL,
	"acquired_on" date,
	"purchase_cost_centavos" integer,
	"retired_on" date,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "dress_units_sku_unique" UNIQUE("sku"),
	CONSTRAINT "dress_units_bust_range" CHECK ("dress_units"."bust_min_in" <= "dress_units"."bust_max_in"),
	CONSTRAINT "dress_units_waist_range" CHECK ("dress_units"."waist_min_in" <= "dress_units"."waist_max_in"),
	CONSTRAINT "dress_units_cost_non_negative" CHECK ("dress_units"."purchase_cost_centavos" IS NULL OR "dress_units"."purchase_cost_centavos" >= 0),
	CONSTRAINT "dress_units_retired_date" CHECK (("dress_units"."status" = 'in_service') = ("dress_units"."retired_on" IS NULL))
);
--> statement-breakpoint
CREATE TABLE "occasions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"sort_order" smallint DEFAULT 0 NOT NULL,
	CONSTRAINT "occasions_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "sizes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"label" text NOT NULL,
	"sort_order" smallint DEFAULT 0 NOT NULL,
	"bust_min_in" numeric(4, 1) NOT NULL,
	"bust_max_in" numeric(4, 1) NOT NULL,
	"waist_min_in" numeric(4, 1) NOT NULL,
	"waist_max_in" numeric(4, 1) NOT NULL,
	"length_min_in" numeric(4, 1) NOT NULL,
	"length_max_in" numeric(4, 1) NOT NULL,
	CONSTRAINT "sizes_code_unique" UNIQUE("code"),
	CONSTRAINT "sizes_bust_range" CHECK ("sizes"."bust_min_in" <= "sizes"."bust_max_in"),
	CONSTRAINT "sizes_waist_range" CHECK ("sizes"."waist_min_in" <= "sizes"."waist_max_in"),
	CONSTRAINT "sizes_length_range" CHECK ("sizes"."length_min_in" <= "sizes"."length_max_in")
);
--> statement-breakpoint
CREATE TABLE "booking_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"booking_id" uuid NOT NULL,
	"unit_id" uuid NOT NULL,
	"rental_fee_centavos" integer NOT NULL,
	"wearer_name" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "booking_items_bookingId_unitId_unique" UNIQUE("booking_id","unit_id"),
	CONSTRAINT "booking_items_fee_non_negative" CHECK ("booking_items"."rental_fee_centavos" >= 0)
);
--> statement-breakpoint
CREATE TABLE "booking_status_history" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"booking_id" uuid NOT NULL,
	"from_status" "booking_status",
	"to_status" "booking_status" NOT NULL,
	"changed_by" uuid,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reference" text NOT NULL,
	"customer_id" uuid NOT NULL,
	"status" "booking_status" DEFAULT 'pending' NOT NULL,
	"occasion_id" uuid,
	"event_description" text,
	"event_date" date NOT NULL,
	"pickup_date" date NOT NULL,
	"return_due_date" date NOT NULL,
	"fulfillment_method" "fulfillment_method" NOT NULL,
	"delivery_address_id" uuid,
	"preferred_payment_method" "payment_method" NOT NULL,
	"subtotal_centavos" integer NOT NULL,
	"extension_fee_centavos" integer DEFAULT 0 NOT NULL,
	"discount_centavos" integer DEFAULT 0 NOT NULL,
	"total_centavos" integer NOT NULL,
	"customer_notes" text,
	"admin_notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bookings_reference_unique" UNIQUE("reference"),
	CONSTRAINT "bookings_pickup_before_event" CHECK ("bookings"."pickup_date" <= "bookings"."event_date"),
	CONSTRAINT "bookings_return_after_event" CHECK ("bookings"."return_due_date" >= "bookings"."event_date"),
	CONSTRAINT "bookings_delivery_address" CHECK ("bookings"."fulfillment_method" <> 'lalamove' OR "bookings"."delivery_address_id" IS NOT NULL),
	CONSTRAINT "bookings_amounts_non_negative" CHECK ("bookings"."subtotal_centavos" >= 0 AND "bookings"."extension_fee_centavos" >= 0 AND "bookings"."discount_centavos" >= 0 AND "bookings"."total_centavos" >= 0),
	CONSTRAINT "bookings_total_matches" CHECK ("bookings"."total_centavos" = "bookings"."subtotal_centavos" + "bookings"."extension_fee_centavos" - "bookings"."discount_centavos")
);
--> statement-breakpoint
CREATE TABLE "unit_blocks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"unit_id" uuid NOT NULL,
	"period" daterange NOT NULL,
	"reason" "block_reason" NOT NULL,
	"booking_item_id" uuid,
	"maintenance_record_id" uuid,
	"note" text,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "unit_blocks_source" CHECK (CASE "unit_blocks"."reason"
            WHEN 'booking' THEN "unit_blocks"."booking_item_id" IS NOT NULL AND "unit_blocks"."maintenance_record_id" IS NULL
            WHEN 'buffer' THEN "unit_blocks"."booking_item_id" IS NOT NULL AND "unit_blocks"."maintenance_record_id" IS NULL
            WHEN 'maintenance' THEN "unit_blocks"."maintenance_record_id" IS NOT NULL AND "unit_blocks"."booking_item_id" IS NULL
            ELSE "unit_blocks"."booking_item_id" IS NULL AND "unit_blocks"."maintenance_record_id" IS NULL
          END)
);
--> statement-breakpoint
CREATE TABLE "deposit_deductions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"deposit_id" uuid NOT NULL,
	"inspection_finding_id" uuid,
	"reason" text NOT NULL,
	"amount_centavos" integer NOT NULL,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "deposit_deductions_amount_positive" CHECK ("deposit_deductions"."amount_centavos" > 0)
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"booking_id" uuid NOT NULL,
	"purpose" "payment_purpose" NOT NULL,
	"method" "payment_method" NOT NULL,
	"amount_centavos" integer NOT NULL,
	"status" "payment_status" DEFAULT 'pending' NOT NULL,
	"provider" text,
	"provider_reference" text,
	"proof_file_path" text,
	"paid_at" timestamp with time zone,
	"verified_by" uuid,
	"verified_at" timestamp with time zone,
	"rejection_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payments_amount_positive" CHECK ("payments"."amount_centavos" > 0),
	CONSTRAINT "payments_verified_fields" CHECK (("payments"."status" = 'verified') = ("payments"."verified_at" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "refunds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"payment_id" uuid NOT NULL,
	"deposit_id" uuid,
	"amount_centavos" integer NOT NULL,
	"method" "payment_method" NOT NULL,
	"status" "refund_status" DEFAULT 'pending' NOT NULL,
	"provider_reference" text,
	"reason" text NOT NULL,
	"processed_by" uuid,
	"refunded_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "refunds_amount_positive" CHECK ("refunds"."amount_centavos" > 0)
);
--> statement-breakpoint
CREATE TABLE "security_deposits" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"booking_id" uuid NOT NULL,
	"amount_centavos" integer NOT NULL,
	"status" "deposit_status" DEFAULT 'pending' NOT NULL,
	"settle_by" date,
	"settled_at" timestamp with time zone,
	"settled_by" uuid,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "security_deposits_bookingId_unique" UNIQUE("booking_id"),
	CONSTRAINT "security_deposits_amount_non_negative" CHECK ("security_deposits"."amount_centavos" >= 0)
);
--> statement-breakpoint
CREATE TABLE "dress_inspections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"unit_id" uuid NOT NULL,
	"return_id" uuid,
	"kind" "inspection_kind" NOT NULL,
	"outcome" "inspection_outcome" NOT NULL,
	"inspected_by" uuid,
	"inspected_at" timestamp with time zone DEFAULT now() NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "dress_inspections_return_kind" CHECK ("dress_inspections"."kind" <> 'post_return' OR "dress_inspections"."return_id" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "inspection_findings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"inspection_id" uuid NOT NULL,
	"type" "finding_type" NOT NULL,
	"severity" "finding_severity" NOT NULL,
	"description" text NOT NULL,
	"charge_centavos" integer DEFAULT 0 NOT NULL,
	"photo_path" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "inspection_findings_charge_non_negative" CHECK ("inspection_findings"."charge_centavos" >= 0)
);
--> statement-breakpoint
CREATE TABLE "maintenance_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"unit_id" uuid NOT NULL,
	"inspection_id" uuid,
	"type" "maintenance_type" NOT NULL,
	"status" "maintenance_status" DEFAULT 'scheduled' NOT NULL,
	"vendor" text,
	"cost_centavos" integer,
	"scheduled_for" date,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"notes" text,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "maintenance_records_cost_non_negative" CHECK ("maintenance_records"."cost_centavos" IS NULL OR "maintenance_records"."cost_centavos" >= 0),
	CONSTRAINT "maintenance_records_completed" CHECK (("maintenance_records"."status" = 'completed') = ("maintenance_records"."completed_at" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "rental_returns" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"booking_item_id" uuid NOT NULL,
	"received_at" timestamp with time zone NOT NULL,
	"received_by" uuid,
	"method" "return_method" NOT NULL,
	"late_days" integer DEFAULT 0 NOT NULL,
	"late_fee_centavos" integer DEFAULT 0 NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rental_returns_bookingItemId_unique" UNIQUE("booking_item_id"),
	CONSTRAINT "rental_returns_late_non_negative" CHECK ("rental_returns"."late_days" >= 0 AND "rental_returns"."late_fee_centavos" >= 0)
);
--> statement-breakpoint
CREATE TABLE "fitting_appointments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slot_id" uuid NOT NULL,
	"customer_id" uuid NOT NULL,
	"design_id" uuid,
	"unit_id" uuid,
	"status" "fitting_status" DEFAULT 'requested' NOT NULL,
	"customer_notes" text,
	"staff_notes" text,
	"confirmed_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fitting_appointments_slotId_customerId_unique" UNIQUE("slot_id","customer_id")
);
--> statement-breakpoint
CREATE TABLE "fitting_slots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"capacity" smallint DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fitting_slots_startsAt_unique" UNIQUE("starts_at"),
	CONSTRAINT "fitting_slots_order" CHECK ("fitting_slots"."ends_at" > "fitting_slots"."starts_at"),
	CONSTRAINT "fitting_slots_capacity" CHECK ("fitting_slots"."capacity" > 0)
);
--> statement-breakpoint
CREATE TABLE "blog_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"sort_order" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "blog_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "blog_posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"excerpt" text,
	"body" text NOT NULL,
	"cover_image_url" text,
	"cover_image_alt" text,
	"category_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"status" "post_status" DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"seo_title" text,
	"seo_description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "blog_posts_slug_unique" UNIQUE("slug"),
	CONSTRAINT "blog_posts_published_at" CHECK ("blog_posts"."status" <> 'published' OR "blog_posts"."published_at" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "review_images" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"review_id" uuid NOT NULL,
	"url" text NOT NULL,
	"alt" text NOT NULL,
	"position" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"design_id" uuid,
	"booking_item_id" uuid,
	"rating" smallint NOT NULL,
	"title" text,
	"body" text NOT NULL,
	"display_name" text NOT NULL,
	"status" "review_status" DEFAULT 'pending' NOT NULL,
	"moderated_by" uuid,
	"published_at" timestamp with time zone,
	"sort_order" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reviews_bookingItemId_unique" UNIQUE("booking_item_id"),
	CONSTRAINT "reviews_rating_range" CHECK ("reviews"."rating" BETWEEN 1 AND 5),
	CONSTRAINT "reviews_published_at" CHECK ("reviews"."status" <> 'published' OR "reviews"."published_at" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"actor_user_id" uuid,
	"action" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text NOT NULL,
	"changes" jsonb,
	"ip_address" "inet",
	"user_agent" text,
	"request_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"customer_id" uuid,
	"booking_id" uuid,
	"channel" "notification_channel" NOT NULL,
	"type" text NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"data" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" "notification_status" DEFAULT 'queued' NOT NULL,
	"sent_at" timestamp with time zone,
	"read_at" timestamp with time zone,
	"failure_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notifications_recipient" CHECK ("notifications"."user_id" IS NOT NULL OR "notifications"."customer_id" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"description" text,
	"updated_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_permissions_id_fk" FOREIGN KEY ("permission_id") REFERENCES "public"."permissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_granted_by_users_id_fk" FOREIGN KEY ("granted_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_addresses" ADD CONSTRAINT "customer_addresses_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_contacts" ADD CONSTRAINT "customer_contacts_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_measurements" ADD CONSTRAINT "customer_measurements_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customers" ADD CONSTRAINT "customers_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "design_images" ADD CONSTRAINT "design_images_design_id_dress_designs_id_fk" FOREIGN KEY ("design_id") REFERENCES "public"."dress_designs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "design_occasions" ADD CONSTRAINT "design_occasions_design_id_dress_designs_id_fk" FOREIGN KEY ("design_id") REFERENCES "public"."dress_designs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "design_occasions" ADD CONSTRAINT "design_occasions_occasion_id_occasions_id_fk" FOREIGN KEY ("occasion_id") REFERENCES "public"."occasions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dress_units" ADD CONSTRAINT "dress_units_design_id_dress_designs_id_fk" FOREIGN KEY ("design_id") REFERENCES "public"."dress_designs"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dress_units" ADD CONSTRAINT "dress_units_size_id_sizes_id_fk" FOREIGN KEY ("size_id") REFERENCES "public"."sizes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_items" ADD CONSTRAINT "booking_items_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_items" ADD CONSTRAINT "booking_items_unit_id_dress_units_id_fk" FOREIGN KEY ("unit_id") REFERENCES "public"."dress_units"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_status_history" ADD CONSTRAINT "booking_status_history_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_status_history" ADD CONSTRAINT "booking_status_history_changed_by_users_id_fk" FOREIGN KEY ("changed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_occasion_id_occasions_id_fk" FOREIGN KEY ("occasion_id") REFERENCES "public"."occasions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_delivery_address_id_customer_addresses_id_fk" FOREIGN KEY ("delivery_address_id") REFERENCES "public"."customer_addresses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "unit_blocks" ADD CONSTRAINT "unit_blocks_unit_id_dress_units_id_fk" FOREIGN KEY ("unit_id") REFERENCES "public"."dress_units"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "unit_blocks" ADD CONSTRAINT "unit_blocks_booking_item_id_booking_items_id_fk" FOREIGN KEY ("booking_item_id") REFERENCES "public"."booking_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "unit_blocks" ADD CONSTRAINT "unit_blocks_maintenance_record_id_maintenance_records_id_fk" FOREIGN KEY ("maintenance_record_id") REFERENCES "public"."maintenance_records"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "unit_blocks" ADD CONSTRAINT "unit_blocks_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deposit_deductions" ADD CONSTRAINT "deposit_deductions_deposit_id_security_deposits_id_fk" FOREIGN KEY ("deposit_id") REFERENCES "public"."security_deposits"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deposit_deductions" ADD CONSTRAINT "deposit_deductions_inspection_finding_id_inspection_findings_id_fk" FOREIGN KEY ("inspection_finding_id") REFERENCES "public"."inspection_findings"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deposit_deductions" ADD CONSTRAINT "deposit_deductions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_verified_by_users_id_fk" FOREIGN KEY ("verified_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_payment_id_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "public"."payments"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_deposit_id_security_deposits_id_fk" FOREIGN KEY ("deposit_id") REFERENCES "public"."security_deposits"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_processed_by_users_id_fk" FOREIGN KEY ("processed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "security_deposits" ADD CONSTRAINT "security_deposits_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "security_deposits" ADD CONSTRAINT "security_deposits_settled_by_users_id_fk" FOREIGN KEY ("settled_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dress_inspections" ADD CONSTRAINT "dress_inspections_unit_id_dress_units_id_fk" FOREIGN KEY ("unit_id") REFERENCES "public"."dress_units"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dress_inspections" ADD CONSTRAINT "dress_inspections_return_id_rental_returns_id_fk" FOREIGN KEY ("return_id") REFERENCES "public"."rental_returns"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dress_inspections" ADD CONSTRAINT "dress_inspections_inspected_by_users_id_fk" FOREIGN KEY ("inspected_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inspection_findings" ADD CONSTRAINT "inspection_findings_inspection_id_dress_inspections_id_fk" FOREIGN KEY ("inspection_id") REFERENCES "public"."dress_inspections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maintenance_records" ADD CONSTRAINT "maintenance_records_unit_id_dress_units_id_fk" FOREIGN KEY ("unit_id") REFERENCES "public"."dress_units"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maintenance_records" ADD CONSTRAINT "maintenance_records_inspection_id_dress_inspections_id_fk" FOREIGN KEY ("inspection_id") REFERENCES "public"."dress_inspections"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maintenance_records" ADD CONSTRAINT "maintenance_records_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rental_returns" ADD CONSTRAINT "rental_returns_booking_item_id_booking_items_id_fk" FOREIGN KEY ("booking_item_id") REFERENCES "public"."booking_items"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rental_returns" ADD CONSTRAINT "rental_returns_received_by_users_id_fk" FOREIGN KEY ("received_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fitting_appointments" ADD CONSTRAINT "fitting_appointments_slot_id_fitting_slots_id_fk" FOREIGN KEY ("slot_id") REFERENCES "public"."fitting_slots"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fitting_appointments" ADD CONSTRAINT "fitting_appointments_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fitting_appointments" ADD CONSTRAINT "fitting_appointments_design_id_dress_designs_id_fk" FOREIGN KEY ("design_id") REFERENCES "public"."dress_designs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fitting_appointments" ADD CONSTRAINT "fitting_appointments_unit_id_dress_units_id_fk" FOREIGN KEY ("unit_id") REFERENCES "public"."dress_units"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fitting_appointments" ADD CONSTRAINT "fitting_appointments_confirmed_by_users_id_fk" FOREIGN KEY ("confirmed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_category_id_blog_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."blog_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_images" ADD CONSTRAINT "review_images_review_id_reviews_id_fk" FOREIGN KEY ("review_id") REFERENCES "public"."reviews"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_design_id_dress_designs_id_fk" FOREIGN KEY ("design_id") REFERENCES "public"."dress_designs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_booking_item_id_booking_items_id_fk" FOREIGN KEY ("booking_item_id") REFERENCES "public"."booking_items"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_moderated_by_users_id_fk" FOREIGN KEY ("moderated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settings" ADD CONSTRAINT "settings_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "role_permissions_permission_id_index" ON "role_permissions" USING btree ("permission_id");--> statement-breakpoint
CREATE INDEX "user_roles_role_id_index" ON "user_roles" USING btree ("role_id");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_lower_unique" ON "users" USING btree (lower("email"));--> statement-breakpoint
CREATE INDEX "customer_addresses_customer_id_index" ON "customer_addresses" USING btree ("customer_id");--> statement-breakpoint
CREATE UNIQUE INDEX "customer_addresses_one_default" ON "customer_addresses" USING btree ("customer_id") WHERE "customer_addresses"."is_default" AND "customer_addresses"."archived_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "customer_contacts_customer_id_type_value_index" ON "customer_contacts" USING btree ("customer_id","type","value");--> statement-breakpoint
CREATE UNIQUE INDEX "customers_email_lower_unique" ON "customers" USING btree (lower("email"));--> statement-breakpoint
CREATE INDEX "customers_mobile_index" ON "customers" USING btree ("mobile");--> statement-breakpoint
CREATE INDEX "customers_last_name_first_name_index" ON "customers" USING btree ("last_name","first_name");--> statement-breakpoint
CREATE INDEX "design_images_design_id_position_index" ON "design_images" USING btree ("design_id","position");--> statement-breakpoint
CREATE INDEX "design_occasions_occasion_id_index" ON "design_occasions" USING btree ("occasion_id");--> statement-breakpoint
CREATE INDEX "dress_designs_status_sort_order_index" ON "dress_designs" USING btree ("status","sort_order");--> statement-breakpoint
CREATE INDEX "dress_units_design_id_size_id_status_index" ON "dress_units" USING btree ("design_id","size_id","status");--> statement-breakpoint
CREATE INDEX "booking_items_unit_id_index" ON "booking_items" USING btree ("unit_id");--> statement-breakpoint
CREATE INDEX "booking_status_history_booking_id_created_at_index" ON "booking_status_history" USING btree ("booking_id","created_at");--> statement-breakpoint
CREATE INDEX "bookings_customer_id_created_at_index" ON "bookings" USING btree ("customer_id","created_at");--> statement-breakpoint
CREATE INDEX "bookings_status_pickup_date_index" ON "bookings" USING btree ("status","pickup_date");--> statement-breakpoint
CREATE INDEX "bookings_event_date_index" ON "bookings" USING btree ("event_date");--> statement-breakpoint
CREATE INDEX "unit_blocks_booking_item_id_index" ON "unit_blocks" USING btree ("booking_item_id");--> statement-breakpoint
CREATE INDEX "unit_blocks_maintenance_record_id_index" ON "unit_blocks" USING btree ("maintenance_record_id");--> statement-breakpoint
CREATE INDEX "deposit_deductions_deposit_id_index" ON "deposit_deductions" USING btree ("deposit_id");--> statement-breakpoint
CREATE INDEX "deposit_deductions_inspection_finding_id_index" ON "deposit_deductions" USING btree ("inspection_finding_id");--> statement-breakpoint
CREATE INDEX "payments_booking_id_index" ON "payments" USING btree ("booking_id");--> statement-breakpoint
CREATE INDEX "payments_status_created_at_index" ON "payments" USING btree ("status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "payments_provider_reference_unique" ON "payments" USING btree ("provider","provider_reference") WHERE "payments"."provider_reference" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "refunds_payment_id_index" ON "refunds" USING btree ("payment_id");--> statement-breakpoint
CREATE INDEX "refunds_deposit_id_index" ON "refunds" USING btree ("deposit_id");--> statement-breakpoint
CREATE INDEX "security_deposits_status_index" ON "security_deposits" USING btree ("status");--> statement-breakpoint
CREATE INDEX "dress_inspections_unit_id_inspected_at_index" ON "dress_inspections" USING btree ("unit_id","inspected_at");--> statement-breakpoint
CREATE INDEX "dress_inspections_return_id_index" ON "dress_inspections" USING btree ("return_id");--> statement-breakpoint
CREATE INDEX "inspection_findings_inspection_id_index" ON "inspection_findings" USING btree ("inspection_id");--> statement-breakpoint
CREATE INDEX "maintenance_records_unit_id_status_index" ON "maintenance_records" USING btree ("unit_id","status");--> statement-breakpoint
CREATE INDEX "maintenance_records_inspection_id_index" ON "maintenance_records" USING btree ("inspection_id");--> statement-breakpoint
CREATE INDEX "rental_returns_received_at_index" ON "rental_returns" USING btree ("received_at");--> statement-breakpoint
CREATE INDEX "fitting_appointments_customer_id_index" ON "fitting_appointments" USING btree ("customer_id");--> statement-breakpoint
CREATE INDEX "fitting_appointments_status_index" ON "fitting_appointments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "blog_posts_status_published_at_index" ON "blog_posts" USING btree ("status","published_at");--> statement-breakpoint
CREATE INDEX "blog_posts_category_id_index" ON "blog_posts" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "blog_posts_author_id_index" ON "blog_posts" USING btree ("author_id");--> statement-breakpoint
CREATE INDEX "review_images_review_id_position_index" ON "review_images" USING btree ("review_id","position");--> statement-breakpoint
CREATE INDEX "reviews_status_sort_order_index" ON "reviews" USING btree ("status","sort_order");--> statement-breakpoint
CREATE INDEX "reviews_design_id_status_index" ON "reviews" USING btree ("design_id","status");--> statement-breakpoint
CREATE INDEX "reviews_customer_id_index" ON "reviews" USING btree ("customer_id");--> statement-breakpoint
CREATE INDEX "audit_logs_entity_type_entity_id_created_at_index" ON "audit_logs" USING btree ("entity_type","entity_id","created_at");--> statement-breakpoint
CREATE INDEX "audit_logs_actor_user_id_created_at_index" ON "audit_logs" USING btree ("actor_user_id","created_at");--> statement-breakpoint
CREATE INDEX "audit_logs_action_created_at_index" ON "audit_logs" USING btree ("action","created_at");--> statement-breakpoint
CREATE INDEX "notifications_user_id_status_created_at_index" ON "notifications" USING btree ("user_id","status","created_at");--> statement-breakpoint
CREATE INDEX "notifications_customer_id_created_at_index" ON "notifications" USING btree ("customer_id","created_at");--> statement-breakpoint
CREATE INDEX "notifications_booking_id_index" ON "notifications" USING btree ("booking_id");--> statement-breakpoint
CREATE INDEX "notifications_status_channel_index" ON "notifications" USING btree ("status","channel");