import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as MethodNotAllowedError } from "./errors_C7hi7ZM_.mjs";
import { a as getDatabaseConfig, i as env, r as logger } from "./response_B7AYJxDz.mjs";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { bigserial, boolean, check, customType, date, index, integer, jsonb, numeric, pgEnum, pgTable, primaryKey, smallint, text, timestamp, unique, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
// src/server/http/route.ts
/**
* Use as `export const ALL = methodNotAllowed(["GET"])` in an API route so
* unsupported HTTP methods return a 405 in the standard error format.
*/
function methodNotAllowed(allowed) {
	return () => {
		throw new MethodNotAllowedError(allowed);
	};
}
// src/server/db/schema/enums.ts
var userStatus = pgEnum("user_status", [
	"invited",
	"active",
	"disabled"
]);
var contactType = pgEnum("contact_type", [
	"mobile",
	"email",
	"facebook",
	"instagram",
	"viber",
	"other"
]);
var designStatus = pgEnum("design_status", [
	"draft",
	"active",
	"archived"
]);
var imageKind = pgEnum("image_kind", [
	"main",
	"detail",
	"back",
	"lookbook"
]);
var unitStatus = pgEnum("unit_status", [
	"in_service",
	"retired",
	"lost"
]);
var unitCondition = pgEnum("unit_condition", [
	"new",
	"excellent",
	"good",
	"fair"
]);
var blockReason = pgEnum("block_reason", [
	"booking",
	"buffer",
	"maintenance",
	"hold"
]);
var bookingStatus = pgEnum("booking_status", [
	"pending",
	"confirmed",
	"paid",
	"picked_up",
	"returned",
	"completed",
	"cancelled",
	"rejected"
]);
var fulfillmentMethod = pgEnum("fulfillment_method", ["lalamove", "studio_pickup"]);
var paymentMethod = pgEnum("payment_method", [
	"gcash",
	"maya",
	"bank_transfer",
	"cash",
	"online_gateway"
]);
var paymentPurpose = pgEnum("payment_purpose", [
	"rental",
	"deposit",
	"extension",
	"late_fee",
	"damage_fee"
]);
var paymentStatus = pgEnum("payment_status", [
	"pending",
	"verified",
	"rejected"
]);
var depositStatus = pgEnum("deposit_status", [
	"pending",
	"held",
	"partially_refunded",
	"refunded",
	"forfeited"
]);
var refundStatus = pgEnum("refund_status", [
	"pending",
	"completed",
	"failed"
]);
var returnMethod = pgEnum("return_method", ["lalamove", "in_person"]);
var inspectionKind = pgEnum("inspection_kind", [
	"post_return",
	"pre_rental",
	"routine"
]);
var inspectionOutcome = pgEnum("inspection_outcome", [
	"pass",
	"needs_cleaning",
	"needs_repair",
	"retire"
]);
var findingType = pgEnum("finding_type", [
	"stain",
	"tear",
	"missing_item",
	"odor",
	"alteration",
	"other"
]);
var findingSeverity = pgEnum("finding_severity", [
	"minor",
	"moderate",
	"major"
]);
var maintenanceType = pgEnum("maintenance_type", [
	"cleaning",
	"dry_cleaning",
	"repair",
	"alteration"
]);
var maintenanceStatus = pgEnum("maintenance_status", [
	"scheduled",
	"in_progress",
	"completed",
	"cancelled"
]);
var fittingStatus = pgEnum("fitting_status", [
	"requested",
	"confirmed",
	"completed",
	"cancelled",
	"no_show"
]);
var postStatus = pgEnum("post_status", [
	"draft",
	"published",
	"archived"
]);
var reviewStatus = pgEnum("review_status", [
	"pending",
	"published",
	"hidden"
]);
var notificationChannel = pgEnum("notification_channel", [
	"in_app",
	"email",
	"sms"
]);
var notificationStatus = pgEnum("notification_status", [
	"queued",
	"sent",
	"failed",
	"read"
]);
// src/server/db/schema/columns.ts
/** Surrogate primary key used by every entity table. */
var id = () => uuid().primaryKey().defaultRandom();
/** created_at / updated_at pair used by most tables. */
var timestamps = {
	createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
	updatedAt: timestamp({ withTimezone: true }).defaultNow().notNull().$onUpdate(() => /* @__PURE__ */ new Date())
};
/** A point in time (always stored with time zone). */
var instant = () => timestamp({ withTimezone: true });
/**
* Money: whole centavos (₱2,800.00 = 280000). Integer arithmetic is exact,
* unlike floats, and unlike Postgres `money` it doesn't depend on locale.
* Pair with `nonNegative()` in the table's checks.
*/
var centavos = () => integer();
/** CHECK helper: column >= 0. */
var nonNegative = (column) => sql`${column} >= 0`;
/** numeric(4,1) options for body/garment measurements, e.g. 34.5 (inches) or 165.0 (cm). */
var measurement = {
	precision: 4,
	scale: 1,
	mode: "number"
};
/**
* PostgreSQL `daterange`, read/written as range literals,
* e.g. "[2026-02-14,2026-02-18)" (inclusive start, exclusive end).
*/
var daterange = customType({ dataType() {
	return "daterange";
} });
/** PostgreSQL `inet` (IP address), stored as text in TypeScript. */
var inet = customType({ dataType() {
	return "inet";
} });
// src/server/db/schema/identity.ts
/**
* Login accounts for everyone: customers and staff.
* A user with one or more roles is an admin account; a user linked from
* `customers.user_id` is a customer account. One person can be both.
*/
var users = pgTable("users", {
	id: id(),
	email: text().notNull(),
	/** scrypt hash (see src/server/lib/password.ts). Null for invited / passwordless accounts. */
	passwordHash: text(),
	displayName: text().notNull(),
	status: userStatus().notNull().default("active"),
	emailVerifiedAt: instant(),
	lastLoginAt: instant(),
	...timestamps
}, (table) => [uniqueIndex("users_email_lower_unique").on(sql`lower(${table.email})`)]);
/** Staff roles, e.g. owner, manager, staff, editor. */
var roles = pgTable("roles", {
	id: id(),
	key: text().notNull().unique(),
	name: text().notNull(),
	description: text(),
	...timestamps
});
/** Fine-grained permissions, e.g. "bookings.manage". */
var permissions = pgTable("permissions", {
	id: id(),
	key: text().notNull().unique(),
	description: text().notNull()
});
var rolePermissions = pgTable("role_permissions", {
	roleId: uuid().notNull().references(() => roles.id, { onDelete: "cascade" }),
	permissionId: uuid().notNull().references(() => permissions.id, { onDelete: "cascade" })
}, (table) => [primaryKey({ columns: [table.roleId, table.permissionId] }), index().on(table.permissionId)]);
var userRoles = pgTable("user_roles", {
	userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
	roleId: uuid().notNull().references(() => roles.id, { onDelete: "restrict" }),
	grantedAt: instant().defaultNow().notNull(),
	grantedBy: uuid().references(() => users.id, { onDelete: "set null" })
}, (table) => [primaryKey({ columns: [table.userId, table.roleId] }), index().on(table.roleId)]);
// src/server/db/schema/customers.ts
/** A person who rents. Guests have no user account (user_id is null). */
var customers = pgTable("customers", {
	id: id(),
	userId: uuid().unique().references(() => users.id, { onDelete: "set null" }),
	firstName: text().notNull(),
	lastName: text().notNull(),
	email: text().notNull(),
	/** E.164 where possible, e.g. +639171234567. */
	mobile: text().notNull(),
	marketingOptIn: boolean().notNull().default(false),
	...timestamps
}, (table) => [
	uniqueIndex("customers_email_lower_unique").on(sql`lower(${table.email})`),
	index().on(table.mobile),
	index().on(table.lastName, table.firstName)
]);
/** Delivery addresses. Archived rather than deleted so past bookings keep their address. */
var customerAddresses = pgTable("customer_addresses", {
	id: id(),
	customerId: uuid().notNull().references(() => customers.id, { onDelete: "cascade" }),
	label: text(),
	line1: text().notNull(),
	line2: text(),
	barangay: text(),
	city: text().notNull(),
	province: text().notNull(),
	postalCode: text(),
	landmark: text(),
	isDefault: boolean().notNull().default(false),
	archivedAt: instant(),
	...timestamps
}, (table) => [index().on(table.customerId), uniqueIndex("customer_addresses_one_default").on(table.customerId).where(sql`${table.isDefault} AND ${table.archivedAt} IS NULL`)]);
/** Extra ways to reach a customer (Facebook, Instagram, alternate number…). */
var customerContacts = pgTable("customer_contacts", {
	id: id(),
	customerId: uuid().notNull().references(() => customers.id, { onDelete: "cascade" }),
	type: contactType().notNull(),
	value: text().notNull(),
	...timestamps
}, (table) => [uniqueIndex().on(table.customerId, table.type, table.value)]);
/** The customer's own body measurements ("My fit profile"). */
var customerMeasurements = pgTable("customer_measurements", {
	customerId: uuid().primaryKey().references(() => customers.id, { onDelete: "cascade" }),
	bustIn: numeric(measurement),
	waistIn: numeric(measurement),
	hipsIn: numeric(measurement),
	heightCm: numeric(measurement),
	updatedAt: timestamp({ withTimezone: true }).defaultNow().notNull().$onUpdate(() => /* @__PURE__ */ new Date())
});
// src/server/db/schema/catalog.ts
/** Size chart: Small / Medium / Large with the ranges each size fits. */
var sizes = pgTable("sizes", {
	id: id(),
	code: text().notNull().unique(),
	label: text().notNull(),
	sortOrder: smallint().notNull().default(0),
	bustMinIn: numeric(measurement).notNull(),
	bustMaxIn: numeric(measurement).notNull(),
	waistMinIn: numeric(measurement).notNull(),
	waistMaxIn: numeric(measurement).notNull(),
	lengthMinIn: numeric(measurement).notNull(),
	lengthMaxIn: numeric(measurement).notNull()
}, (table) => [
	check("sizes_bust_range", sql`${table.bustMinIn} <= ${table.bustMaxIn}`),
	check("sizes_waist_range", sql`${table.waistMinIn} <= ${table.waistMaxIn}`),
	check("sizes_length_range", sql`${table.lengthMinIn} <= ${table.lengthMaxIn}`)
]);
var occasions = pgTable("occasions", {
	id: id(),
	slug: text().notNull().unique(),
	name: text().notNull(),
	sortOrder: smallint().notNull().default(0)
});
/** A dress design customers browse, e.g. "Elliana". Physical garments are dress_units. */
var dressDesigns = pgTable("dress_designs", {
	id: id(),
	slug: text().notNull().unique(),
	/** Catalogue code, e.g. "LT-001". */
	code: text().notNull().unique(),
	name: text().notNull(),
	color: text().notNull(),
	description: text().notNull(),
	stylistNote: text(),
	/** Fee for the standard rental window. */
	rentalFeeCentavos: centavos().notNull(),
	/** Refundable security deposit; null = use the default from settings. */
	depositCentavos: centavos(),
	status: designStatus().notNull().default("draft"),
	sortOrder: integer().notNull().default(0),
	...timestamps
}, (table) => [
	index().on(table.status, table.sortOrder),
	check("dress_designs_fee_non_negative", nonNegative(table.rentalFeeCentavos)),
	check("dress_designs_deposit_non_negative", sql`${table.depositCentavos} IS NULL OR ${table.depositCentavos} >= 0`)
]);
var designImages = pgTable("design_images", {
	id: id(),
	designId: uuid().notNull().references(() => dressDesigns.id, { onDelete: "cascade" }),
	url: text().notNull(),
	alt: text().notNull(),
	kind: imageKind().notNull().default("main"),
	position: smallint().notNull().default(0),
	/** CSS object-position, e.g. "center 30%". */
	focalPoint: text(),
	...timestamps
}, (table) => [index().on(table.designId, table.position)]);
var designOccasions = pgTable("design_occasions", {
	designId: uuid().notNull().references(() => dressDesigns.id, { onDelete: "cascade" }),
	occasionId: uuid().notNull().references(() => occasions.id, { onDelete: "cascade" })
}, (table) => [primaryKey({ columns: [table.designId, table.occasionId] }), index().on(table.occasionId)]);
/**
* One physical garment. Bookings, availability, returns, inspections and
* maintenance all attach to units, so two copies of the same design can be
* rented on the same day.
*/
var dressUnits = pgTable("dress_units", {
	id: id(),
	designId: uuid().notNull().references(() => dressDesigns.id, { onDelete: "restrict" }),
	sizeId: uuid().notNull().references(() => sizes.id, { onDelete: "restrict" }),
	/** Stock-keeping label sewn/tagged on the garment, e.g. "LT-001-S-01". */
	sku: text().notNull().unique(),
	/** Actual measurements of this garment (the range it fits). */
	bustMinIn: numeric(measurement).notNull(),
	bustMaxIn: numeric(measurement).notNull(),
	waistMinIn: numeric(measurement).notNull(),
	waistMaxIn: numeric(measurement).notNull(),
	lengthIn: numeric(measurement).notNull(),
	condition: unitCondition().notNull().default("excellent"),
	status: unitStatus().notNull().default("in_service"),
	acquiredOn: date(),
	purchaseCostCentavos: centavos(),
	retiredOn: date(),
	notes: text(),
	...timestamps
}, (table) => [
	index().on(table.designId, table.sizeId, table.status),
	check("dress_units_bust_range", sql`${table.bustMinIn} <= ${table.bustMaxIn}`),
	check("dress_units_waist_range", sql`${table.waistMinIn} <= ${table.waistMaxIn}`),
	check("dress_units_cost_non_negative", sql`${table.purchaseCostCentavos} IS NULL OR ${table.purchaseCostCentavos} >= 0`),
	check("dress_units_retired_date", sql`(${table.status} = 'in_service') = (${table.retiredOn} IS NULL)`)
]);
// src/server/db/schema/care.ts
/** The return of one rented dress (one per booking item). */
var rentalReturns = pgTable("rental_returns", {
	id: id(),
	bookingItemId: uuid().notNull().unique().references(() => bookingItems.id, { onDelete: "restrict" }),
	receivedAt: instant().notNull(),
	receivedBy: uuid().references(() => users.id, { onDelete: "set null" }),
	method: returnMethod().notNull(),
	lateDays: integer().notNull().default(0),
	lateFeeCentavos: centavos().notNull().default(0),
	/** e.g. "garment bag missing", "returned with all accessories". */
	notes: text(),
	...timestamps
}, (table) => [index().on(table.receivedAt), check("rental_returns_late_non_negative", sql`${nonNegative(table.lateDays)} AND ${nonNegative(table.lateFeeCentavos)}`)]);
/** A condition check of one unit, typically after a return. */
var dressInspections = pgTable("dress_inspections", {
	id: id(),
	unitId: uuid().notNull().references(() => dressUnits.id, { onDelete: "restrict" }),
	returnId: uuid().references(() => rentalReturns.id, { onDelete: "set null" }),
	kind: inspectionKind().notNull(),
	outcome: inspectionOutcome().notNull(),
	inspectedBy: uuid().references(() => users.id, { onDelete: "set null" }),
	inspectedAt: instant().defaultNow().notNull(),
	notes: text(),
	...timestamps
}, (table) => [
	index().on(table.unitId, table.inspectedAt),
	index().on(table.returnId),
	check("dress_inspections_return_kind", sql`${table.kind} <> 'post_return' OR ${table.returnId} IS NOT NULL`)
]);
/** Individual issues found during an inspection. */
var inspectionFindings = pgTable("inspection_findings", {
	id: id(),
	inspectionId: uuid().notNull().references(() => dressInspections.id, { onDelete: "cascade" }),
	type: findingType().notNull(),
	severity: findingSeverity().notNull(),
	description: text().notNull(),
	/** Amount to charge the renter for this finding (0 = not chargeable). */
	chargeCentavos: centavos().notNull().default(0),
	photoPath: text(),
	...timestamps
}, (table) => [index().on(table.inspectionId), check("inspection_findings_charge_non_negative", nonNegative(table.chargeCentavos))]);
/** Cleaning, dry cleaning, repairs and alterations of a unit. */
var maintenanceRecords = pgTable("maintenance_records", {
	id: id(),
	unitId: uuid().notNull().references(() => dressUnits.id, { onDelete: "restrict" }),
	inspectionId: uuid().references(() => dressInspections.id, { onDelete: "set null" }),
	type: maintenanceType().notNull(),
	status: maintenanceStatus().notNull().default("scheduled"),
	/** e.g. the dry cleaner or seamstress. */
	vendor: text(),
	costCentavos: centavos(),
	scheduledFor: date(),
	startedAt: instant(),
	completedAt: instant(),
	notes: text(),
	createdBy: uuid().references(() => users.id, { onDelete: "set null" }),
	...timestamps
}, (table) => [
	index().on(table.unitId, table.status),
	index().on(table.inspectionId),
	check("maintenance_records_cost_non_negative", sql`${table.costCentavos} IS NULL OR ${table.costCentavos} >= 0`),
	check("maintenance_records_completed", sql`(${table.status} = 'completed') = (${table.completedAt} IS NOT NULL)`)
]);
// src/server/db/schema/bookings.ts
var bookings = pgTable("bookings", {
	id: id(),
	/** Customer-facing reference, e.g. "LT-2026-0042". */
	reference: text().notNull().unique(),
	customerId: uuid().notNull().references(() => customers.id, { onDelete: "restrict" }),
	status: bookingStatus().notNull().default("pending"),
	occasionId: uuid().references(() => occasions.id, { onDelete: "set null" }),
	/** Free-text event description, e.g. "Sister's debut at Manila Hotel". */
	eventDescription: text(),
	eventDate: date().notNull(),
	pickupDate: date().notNull(),
	returnDueDate: date().notNull(),
	fulfillmentMethod: fulfillmentMethod().notNull(),
	/** Required for Lalamove delivery; addresses are archived, never deleted. */
	deliveryAddressId: uuid().references(() => customerAddresses.id, { onDelete: "restrict" }),
	preferredPaymentMethod: paymentMethod().notNull(),
	/** Amounts are fixed when the booking is placed so later price changes don't rewrite history. */
	subtotalCentavos: centavos().notNull(),
	extensionFeeCentavos: centavos().notNull().default(0),
	discountCentavos: centavos().notNull().default(0),
	totalCentavos: centavos().notNull(),
	customerNotes: text(),
	adminNotes: text(),
	...timestamps
}, (table) => [
	index().on(table.customerId, table.createdAt),
	index().on(table.status, table.pickupDate),
	index().on(table.eventDate),
	check("bookings_pickup_before_event", sql`${table.pickupDate} <= ${table.eventDate}`),
	check("bookings_return_after_event", sql`${table.returnDueDate} >= ${table.eventDate}`),
	check("bookings_delivery_address", sql`${table.fulfillmentMethod} <> 'lalamove' OR ${table.deliveryAddressId} IS NOT NULL`),
	check("bookings_amounts_non_negative", sql`${nonNegative(table.subtotalCentavos)} AND ${nonNegative(table.extensionFeeCentavos)} AND ${nonNegative(table.discountCentavos)} AND ${nonNegative(table.totalCentavos)}`),
	check("bookings_total_matches", sql`${table.totalCentavos} = ${table.subtotalCentavos} + ${table.extensionFeeCentavos} - ${table.discountCentavos}`)
]);
/** One physical dress (unit) in a booking. A barkada booking has several. */
var bookingItems = pgTable("booking_items", {
	id: id(),
	bookingId: uuid().notNull().references(() => bookings.id, { onDelete: "cascade" }),
	unitId: uuid().notNull().references(() => dressUnits.id, { onDelete: "restrict" }),
	/** Fee for this dress at the time of booking. */
	rentalFeeCentavos: centavos().notNull(),
	/** Who will wear it (useful for barkada bookings). */
	wearerName: text(),
	...timestamps
}, (table) => [
	unique().on(table.bookingId, table.unitId),
	index().on(table.unitId),
	check("booking_items_fee_non_negative", nonNegative(table.rentalFeeCentavos))
]);
/** Every status change on a booking: who, from, to, when. */
var bookingStatusHistory = pgTable("booking_status_history", {
	id: bigserial({ mode: "number" }).primaryKey(),
	bookingId: uuid().notNull().references(() => bookings.id, { onDelete: "cascade" }),
	fromStatus: bookingStatus(),
	toStatus: bookingStatus().notNull(),
	/** Null when the change was made by the customer or the system. */
	changedBy: uuid().references(() => users.id, { onDelete: "set null" }),
	note: text(),
	createdAt: instant().defaultNow().notNull()
}, (table) => [index().on(table.bookingId, table.createdAt)]);
/**
* Dates a unit can't be rented. Overlapping blocks on the same unit are
* rejected by the `unit_blocks_no_overlap` EXCLUDE constraint
* (custom migration), which makes double-booking impossible.
*/
var unitBlocks = pgTable("unit_blocks", {
	id: id(),
	unitId: uuid().notNull().references(() => dressUnits.id, { onDelete: "cascade" }),
	period: daterange().notNull(),
	reason: blockReason().notNull(),
	bookingItemId: uuid().references(() => bookingItems.id, { onDelete: "cascade" }),
	maintenanceRecordId: uuid().references(() => maintenanceRecords.id, { onDelete: "cascade" }),
	note: text(),
	createdBy: uuid().references(() => users.id, { onDelete: "set null" }),
	...timestamps
}, (table) => [
	index().on(table.bookingItemId),
	index().on(table.maintenanceRecordId),
	check("unit_blocks_source", sql`CASE ${table.reason}
            WHEN 'booking' THEN ${table.bookingItemId} IS NOT NULL AND ${table.maintenanceRecordId} IS NULL
            WHEN 'buffer' THEN ${table.bookingItemId} IS NOT NULL AND ${table.maintenanceRecordId} IS NULL
            WHEN 'maintenance' THEN ${table.maintenanceRecordId} IS NOT NULL AND ${table.bookingItemId} IS NULL
            ELSE ${table.bookingItemId} IS NULL AND ${table.maintenanceRecordId} IS NULL
          END`)
]);
// src/server/db/schema/finance.ts
/**
* Money received from a customer.
*
* NO CARD DATA IS STORED. Card payments go through a payment gateway; we keep
* only the gateway's transaction reference. Never add columns for card
* numbers, expiry dates, CVV or cardholder data.
*/
var payments = pgTable("payments", {
	id: id(),
	bookingId: uuid().notNull().references(() => bookings.id, { onDelete: "restrict" }),
	purpose: paymentPurpose().notNull(),
	method: paymentMethod().notNull(),
	amountCentavos: centavos().notNull(),
	status: paymentStatus().notNull().default("pending"),
	/** e.g. "gcash", "maya", "bpi", "paymongo". */
	provider: text(),
	/** The provider's transaction / reference number. */
	providerReference: text(),
	/** Private storage path of the uploaded proof of payment (never a public URL). */
	proofFilePath: text(),
	paidAt: instant(),
	verifiedBy: uuid().references(() => users.id, { onDelete: "set null" }),
	verifiedAt: instant(),
	rejectionReason: text(),
	...timestamps
}, (table) => [
	index().on(table.bookingId),
	index().on(table.status, table.createdAt),
	uniqueIndex("payments_provider_reference_unique").on(table.provider, table.providerReference).where(sql`${table.providerReference} IS NOT NULL`),
	check("payments_amount_positive", sql`${table.amountCentavos} > 0`),
	check("payments_verified_fields", sql`(${table.status} = 'verified') = (${table.verifiedAt} IS NOT NULL)`)
]);
/** The refundable security deposit for a booking and its lifecycle. */
var securityDeposits = pgTable("security_deposits", {
	id: id(),
	bookingId: uuid().notNull().unique().references(() => bookings.id, { onDelete: "restrict" }),
	amountCentavos: centavos().notNull(),
	status: depositStatus().notNull().default("pending"),
	/** Date the deposit must be settled by (refund or forfeit). */
	settleBy: date(),
	settledAt: instant(),
	settledBy: uuid().references(() => users.id, { onDelete: "set null" }),
	notes: text(),
	...timestamps
}, (table) => [index().on(table.status), check("security_deposits_amount_non_negative", sql`${table.amountCentavos} >= 0`)]);
/** Amounts kept from a deposit (damage, late return…), with the reason. */
var depositDeductions = pgTable("deposit_deductions", {
	id: id(),
	depositId: uuid().notNull().references(() => securityDeposits.id, { onDelete: "cascade" }),
	/** The inspection finding that justified the deduction, if any. */
	inspectionFindingId: uuid().references(() => inspectionFindings.id, { onDelete: "set null" }),
	reason: text().notNull(),
	amountCentavos: centavos().notNull(),
	createdBy: uuid().references(() => users.id, { onDelete: "set null" }),
	...timestamps
}, (table) => [
	index().on(table.depositId),
	index().on(table.inspectionFindingId),
	check("deposit_deductions_amount_positive", sql`${table.amountCentavos} > 0`)
]);
/** Money returned to a customer against a specific payment (e.g. a deposit refund). */
var refunds = pgTable("refunds", {
	id: id(),
	paymentId: uuid().notNull().references(() => payments.id, { onDelete: "restrict" }),
	depositId: uuid().references(() => securityDeposits.id, { onDelete: "restrict" }),
	amountCentavos: centavos().notNull(),
	method: paymentMethod().notNull(),
	status: refundStatus().notNull().default("pending"),
	providerReference: text(),
	reason: text().notNull(),
	processedBy: uuid().references(() => users.id, { onDelete: "set null" }),
	refundedAt: instant(),
	...timestamps
}, (table) => [
	index().on(table.paymentId),
	index().on(table.depositId),
	check("refunds_amount_positive", sql`${table.amountCentavos} > 0`)
]);
// src/server/db/schema/fittings.ts
/** Bookable fitting times at the studio. */
var fittingSlots = pgTable("fitting_slots", {
	id: id(),
	startsAt: timestamp({ withTimezone: true }).notNull().unique(),
	endsAt: timestamp({ withTimezone: true }).notNull(),
	capacity: smallint().notNull().default(1),
	...timestamps
}, (table) => [check("fitting_slots_order", sql`${table.endsAt} > ${table.startsAt}`), check("fitting_slots_capacity", sql`${table.capacity} > 0`)]);
var fittingAppointments = pgTable("fitting_appointments", {
	id: id(),
	slotId: uuid().notNull().references(() => fittingSlots.id, { onDelete: "restrict" }),
	customerId: uuid().notNull().references(() => customers.id, { onDelete: "cascade" }),
	/** The design the customer wants to try, if known. */
	designId: uuid().references(() => dressDesigns.id, { onDelete: "set null" }),
	/** The specific garment set aside for the fitting, once assigned. */
	unitId: uuid().references(() => dressUnits.id, { onDelete: "set null" }),
	status: fittingStatus().notNull().default("requested"),
	customerNotes: text(),
	staffNotes: text(),
	confirmedBy: uuid().references(() => users.id, { onDelete: "set null" }),
	...timestamps
}, (table) => [
	unique().on(table.slotId, table.customerId),
	index().on(table.customerId),
	index().on(table.status)
]);
// src/server/db/schema/content.ts
var blogCategories = pgTable("blog_categories", {
	id: id(),
	slug: text().notNull().unique(),
	name: text().notNull(),
	description: text(),
	sortOrder: smallint().notNull().default(0),
	...timestamps
});
var blogPosts = pgTable("blog_posts", {
	id: id(),
	slug: text().notNull().unique(),
	title: text().notNull(),
	excerpt: text(),
	/** Markdown. */
	body: text().notNull(),
	coverImageUrl: text(),
	coverImageAlt: text(),
	categoryId: uuid().notNull().references(() => blogCategories.id, { onDelete: "restrict" }),
	authorId: uuid().notNull().references(() => users.id, { onDelete: "restrict" }),
	status: postStatus().notNull().default("draft"),
	publishedAt: instant(),
	seoTitle: text(),
	seoDescription: text(),
	...timestamps
}, (table) => [
	index().on(table.status, table.publishedAt),
	index().on(table.categoryId),
	index().on(table.authorId),
	check("blog_posts_published_at", sql`${table.status} <> 'published' OR ${table.publishedAt} IS NOT NULL`)
]);
/**
* Customer reviews. When linked to a booking item it's a verified rental
* review (at most one per rented dress).
*/
var reviews = pgTable("reviews", {
	id: id(),
	customerId: uuid().notNull().references(() => customers.id, { onDelete: "cascade" }),
	designId: uuid().references(() => dressDesigns.id, { onDelete: "set null" }),
	bookingItemId: uuid().unique().references(() => bookingItems.id, { onDelete: "set null" }),
	rating: smallint().notNull(),
	title: text(),
	body: text().notNull(),
	/** How the reviewer is shown publicly, e.g. "Mika, Taguig". */
	displayName: text().notNull(),
	status: reviewStatus().notNull().default("pending"),
	moderatedBy: uuid().references(() => users.id, { onDelete: "set null" }),
	publishedAt: instant(),
	sortOrder: smallint().notNull().default(0),
	...timestamps
}, (table) => [
	index().on(table.status, table.sortOrder),
	index().on(table.designId, table.status),
	index().on(table.customerId),
	check("reviews_rating_range", sql`${table.rating} BETWEEN 1 AND 5`),
	check("reviews_published_at", sql`${table.status} <> 'published' OR ${table.publishedAt} IS NOT NULL`)
]);
var reviewImages = pgTable("review_images", {
	id: id(),
	reviewId: uuid().notNull().references(() => reviews.id, { onDelete: "cascade" }),
	url: text().notNull(),
	alt: text().notNull(),
	position: smallint().notNull().default(0),
	...timestamps
}, (table) => [index().on(table.reviewId, table.position)]);
// src/server/db/schema/system.ts
/**
* Messages to customers or staff. Guests (no user account) are reached
* through their customer record by email or SMS.
*/
var notifications = pgTable("notifications", {
	id: id(),
	userId: uuid().references(() => users.id, { onDelete: "cascade" }),
	customerId: uuid().references(() => customers.id, { onDelete: "cascade" }),
	bookingId: uuid().references(() => bookings.id, { onDelete: "set null" }),
	channel: notificationChannel().notNull(),
	/** Template key, e.g. "booking.confirmed", "deposit.refunded". */
	type: text().notNull(),
	title: text().notNull(),
	body: text().notNull(),
	/** Template variables / deep-link data. */
	data: jsonb().notNull().default({}),
	status: notificationStatus().notNull().default("queued"),
	sentAt: instant(),
	readAt: instant(),
	failureReason: text(),
	...timestamps
}, (table) => [
	index().on(table.userId, table.status, table.createdAt),
	index().on(table.customerId, table.createdAt),
	index().on(table.bookingId),
	index().on(table.status, table.channel),
	check("notifications_recipient", sql`${table.userId} IS NOT NULL OR ${table.customerId} IS NOT NULL`)
]);
/**
* Append-only record of admin actions. `entity_type` / `entity_id` are
* deliberately not foreign keys so the history survives deletions.
*/
var auditLogs = pgTable("audit_logs", {
	id: bigserial({ mode: "number" }).primaryKey(),
	actorUserId: uuid().references(() => users.id, { onDelete: "set null" }),
	/** e.g. "booking.status_changed", "payment.verified", "design.updated". */
	action: text().notNull(),
	entityType: text().notNull(),
	entityId: text().notNull(),
	/** { before: {...}, after: {...} } for the fields that changed. */
	changes: jsonb(),
	ipAddress: inet(),
	userAgent: text(),
	requestId: text(),
	createdAt: instant().defaultNow().notNull()
}, (table) => [
	index().on(table.entityType, table.entityId, table.createdAt),
	index().on(table.actorUserId, table.createdAt),
	index().on(table.action, table.createdAt)
]);
/** Business rules the atelier can change without a deploy (see settings.keys.ts). */
var settings = pgTable("settings", {
	key: text().primaryKey(),
	value: jsonb().notNull(),
	description: text(),
	updatedBy: uuid().references(() => users.id, { onDelete: "set null" }),
	updatedAt: timestamp({ withTimezone: true }).defaultNow().notNull().$onUpdate(() => /* @__PURE__ */ new Date())
});
// src/server/db/schema/relations.ts
var usersRelations = relations(users, ({ one, many }) => ({
	customer: one(customers),
	roles: many(userRoles, { relationName: "userRoles" }),
	blogPosts: many(blogPosts),
	notifications: many(notifications)
}));
var rolesRelations = relations(roles, ({ many }) => ({
	permissions: many(rolePermissions),
	users: many(userRoles)
}));
var permissionsRelations = relations(permissions, ({ many }) => ({ roles: many(rolePermissions) }));
var rolePermissionsRelations = relations(rolePermissions, ({ one }) => ({
	role: one(roles, {
		fields: [rolePermissions.roleId],
		references: [roles.id]
	}),
	permission: one(permissions, {
		fields: [rolePermissions.permissionId],
		references: [permissions.id]
	})
}));
var userRolesRelations = relations(userRoles, ({ one }) => ({
	user: one(users, {
		fields: [userRoles.userId],
		references: [users.id],
		relationName: "userRoles"
	}),
	role: one(roles, {
		fields: [userRoles.roleId],
		references: [roles.id]
	})
}));
var customersRelations = relations(customers, ({ one, many }) => ({
	user: one(users, {
		fields: [customers.userId],
		references: [users.id]
	}),
	addresses: many(customerAddresses),
	contacts: many(customerContacts),
	measurements: one(customerMeasurements),
	bookings: many(bookings),
	fittings: many(fittingAppointments),
	reviews: many(reviews),
	notifications: many(notifications)
}));
var customerAddressesRelations = relations(customerAddresses, ({ one }) => ({ customer: one(customers, {
	fields: [customerAddresses.customerId],
	references: [customers.id]
}) }));
var customerContactsRelations = relations(customerContacts, ({ one }) => ({ customer: one(customers, {
	fields: [customerContacts.customerId],
	references: [customers.id]
}) }));
var customerMeasurementsRelations = relations(customerMeasurements, ({ one }) => ({ customer: one(customers, {
	fields: [customerMeasurements.customerId],
	references: [customers.id]
}) }));
var sizesRelations = relations(sizes, ({ many }) => ({ units: many(dressUnits) }));
var occasionsRelations = relations(occasions, ({ many }) => ({ designs: many(designOccasions) }));
var dressDesignsRelations = relations(dressDesigns, ({ many }) => ({
	images: many(designImages),
	occasions: many(designOccasions),
	units: many(dressUnits),
	reviews: many(reviews)
}));
var designImagesRelations = relations(designImages, ({ one }) => ({ design: one(dressDesigns, {
	fields: [designImages.designId],
	references: [dressDesigns.id]
}) }));
var designOccasionsRelations = relations(designOccasions, ({ one }) => ({
	design: one(dressDesigns, {
		fields: [designOccasions.designId],
		references: [dressDesigns.id]
	}),
	occasion: one(occasions, {
		fields: [designOccasions.occasionId],
		references: [occasions.id]
	})
}));
var dressUnitsRelations = relations(dressUnits, ({ one, many }) => ({
	design: one(dressDesigns, {
		fields: [dressUnits.designId],
		references: [dressDesigns.id]
	}),
	size: one(sizes, {
		fields: [dressUnits.sizeId],
		references: [sizes.id]
	}),
	blocks: many(unitBlocks),
	bookingItems: many(bookingItems),
	inspections: many(dressInspections),
	maintenance: many(maintenanceRecords)
}));
var bookingsRelations = relations(bookings, ({ one, many }) => ({
	customer: one(customers, {
		fields: [bookings.customerId],
		references: [customers.id]
	}),
	occasion: one(occasions, {
		fields: [bookings.occasionId],
		references: [occasions.id]
	}),
	deliveryAddress: one(customerAddresses, {
		fields: [bookings.deliveryAddressId],
		references: [customerAddresses.id]
	}),
	items: many(bookingItems),
	statusHistory: many(bookingStatusHistory),
	payments: many(payments),
	deposit: one(securityDeposits),
	notifications: many(notifications)
}));
var bookingItemsRelations = relations(bookingItems, ({ one, many }) => ({
	booking: one(bookings, {
		fields: [bookingItems.bookingId],
		references: [bookings.id]
	}),
	unit: one(dressUnits, {
		fields: [bookingItems.unitId],
		references: [dressUnits.id]
	}),
	blocks: many(unitBlocks),
	return: one(rentalReturns),
	review: one(reviews)
}));
var bookingStatusHistoryRelations = relations(bookingStatusHistory, ({ one }) => ({
	booking: one(bookings, {
		fields: [bookingStatusHistory.bookingId],
		references: [bookings.id]
	}),
	changedByUser: one(users, {
		fields: [bookingStatusHistory.changedBy],
		references: [users.id]
	})
}));
var unitBlocksRelations = relations(unitBlocks, ({ one }) => ({
	unit: one(dressUnits, {
		fields: [unitBlocks.unitId],
		references: [dressUnits.id]
	}),
	bookingItem: one(bookingItems, {
		fields: [unitBlocks.bookingItemId],
		references: [bookingItems.id]
	}),
	maintenanceRecord: one(maintenanceRecords, {
		fields: [unitBlocks.maintenanceRecordId],
		references: [maintenanceRecords.id]
	})
}));
var paymentsRelations = relations(payments, ({ one, many }) => ({
	booking: one(bookings, {
		fields: [payments.bookingId],
		references: [bookings.id]
	}),
	refunds: many(refunds)
}));
var securityDepositsRelations = relations(securityDeposits, ({ one, many }) => ({
	booking: one(bookings, {
		fields: [securityDeposits.bookingId],
		references: [bookings.id]
	}),
	deductions: many(depositDeductions),
	refunds: many(refunds)
}));
var depositDeductionsRelations = relations(depositDeductions, ({ one }) => ({
	deposit: one(securityDeposits, {
		fields: [depositDeductions.depositId],
		references: [securityDeposits.id]
	}),
	finding: one(inspectionFindings, {
		fields: [depositDeductions.inspectionFindingId],
		references: [inspectionFindings.id]
	})
}));
var refundsRelations = relations(refunds, ({ one }) => ({
	payment: one(payments, {
		fields: [refunds.paymentId],
		references: [payments.id]
	}),
	deposit: one(securityDeposits, {
		fields: [refunds.depositId],
		references: [securityDeposits.id]
	})
}));
var rentalReturnsRelations = relations(rentalReturns, ({ one, many }) => ({
	bookingItem: one(bookingItems, {
		fields: [rentalReturns.bookingItemId],
		references: [bookingItems.id]
	}),
	inspections: many(dressInspections)
}));
var dressInspectionsRelations = relations(dressInspections, ({ one, many }) => ({
	unit: one(dressUnits, {
		fields: [dressInspections.unitId],
		references: [dressUnits.id]
	}),
	return: one(rentalReturns, {
		fields: [dressInspections.returnId],
		references: [rentalReturns.id]
	}),
	findings: many(inspectionFindings),
	maintenance: many(maintenanceRecords)
}));
var inspectionFindingsRelations = relations(inspectionFindings, ({ one }) => ({ inspection: one(dressInspections, {
	fields: [inspectionFindings.inspectionId],
	references: [dressInspections.id]
}) }));
var maintenanceRecordsRelations = relations(maintenanceRecords, ({ one, many }) => ({
	unit: one(dressUnits, {
		fields: [maintenanceRecords.unitId],
		references: [dressUnits.id]
	}),
	inspection: one(dressInspections, {
		fields: [maintenanceRecords.inspectionId],
		references: [dressInspections.id]
	}),
	blocks: many(unitBlocks)
}));
var fittingSlotsRelations = relations(fittingSlots, ({ many }) => ({ appointments: many(fittingAppointments) }));
var fittingAppointmentsRelations = relations(fittingAppointments, ({ one }) => ({
	slot: one(fittingSlots, {
		fields: [fittingAppointments.slotId],
		references: [fittingSlots.id]
	}),
	customer: one(customers, {
		fields: [fittingAppointments.customerId],
		references: [customers.id]
	}),
	design: one(dressDesigns, {
		fields: [fittingAppointments.designId],
		references: [dressDesigns.id]
	}),
	unit: one(dressUnits, {
		fields: [fittingAppointments.unitId],
		references: [dressUnits.id]
	})
}));
var blogCategoriesRelations = relations(blogCategories, ({ many }) => ({ posts: many(blogPosts) }));
var blogPostsRelations = relations(blogPosts, ({ one }) => ({
	category: one(blogCategories, {
		fields: [blogPosts.categoryId],
		references: [blogCategories.id]
	}),
	author: one(users, {
		fields: [blogPosts.authorId],
		references: [users.id]
	})
}));
var reviewsRelations = relations(reviews, ({ one, many }) => ({
	customer: one(customers, {
		fields: [reviews.customerId],
		references: [customers.id]
	}),
	design: one(dressDesigns, {
		fields: [reviews.designId],
		references: [dressDesigns.id]
	}),
	bookingItem: one(bookingItems, {
		fields: [reviews.bookingItemId],
		references: [bookingItems.id]
	}),
	images: many(reviewImages)
}));
var reviewImagesRelations = relations(reviewImages, ({ one }) => ({ review: one(reviews, {
	fields: [reviewImages.reviewId],
	references: [reviews.id]
}) }));
var notificationsRelations = relations(notifications, ({ one }) => ({
	user: one(users, {
		fields: [notifications.userId],
		references: [users.id]
	}),
	customer: one(customers, {
		fields: [notifications.customerId],
		references: [customers.id]
	}),
	booking: one(bookings, {
		fields: [notifications.bookingId],
		references: [bookings.id]
	})
}));
// src/server/db/schema/index.ts
var schema_exports = /* @__PURE__ */ __exportAll({
	auditLogs: () => auditLogs,
	blockReason: () => blockReason,
	blogCategories: () => blogCategories,
	blogCategoriesRelations: () => blogCategoriesRelations,
	blogPosts: () => blogPosts,
	blogPostsRelations: () => blogPostsRelations,
	bookingItems: () => bookingItems,
	bookingItemsRelations: () => bookingItemsRelations,
	bookingStatus: () => bookingStatus,
	bookingStatusHistory: () => bookingStatusHistory,
	bookingStatusHistoryRelations: () => bookingStatusHistoryRelations,
	bookings: () => bookings,
	bookingsRelations: () => bookingsRelations,
	contactType: () => contactType,
	customerAddresses: () => customerAddresses,
	customerAddressesRelations: () => customerAddressesRelations,
	customerContacts: () => customerContacts,
	customerContactsRelations: () => customerContactsRelations,
	customerMeasurements: () => customerMeasurements,
	customerMeasurementsRelations: () => customerMeasurementsRelations,
	customers: () => customers,
	customersRelations: () => customersRelations,
	depositDeductions: () => depositDeductions,
	depositDeductionsRelations: () => depositDeductionsRelations,
	depositStatus: () => depositStatus,
	designImages: () => designImages,
	designImagesRelations: () => designImagesRelations,
	designOccasions: () => designOccasions,
	designOccasionsRelations: () => designOccasionsRelations,
	designStatus: () => designStatus,
	dressDesigns: () => dressDesigns,
	dressDesignsRelations: () => dressDesignsRelations,
	dressInspections: () => dressInspections,
	dressInspectionsRelations: () => dressInspectionsRelations,
	dressUnits: () => dressUnits,
	dressUnitsRelations: () => dressUnitsRelations,
	findingSeverity: () => findingSeverity,
	findingType: () => findingType,
	fittingAppointments: () => fittingAppointments,
	fittingAppointmentsRelations: () => fittingAppointmentsRelations,
	fittingSlots: () => fittingSlots,
	fittingSlotsRelations: () => fittingSlotsRelations,
	fittingStatus: () => fittingStatus,
	fulfillmentMethod: () => fulfillmentMethod,
	imageKind: () => imageKind,
	inspectionFindings: () => inspectionFindings,
	inspectionFindingsRelations: () => inspectionFindingsRelations,
	inspectionKind: () => inspectionKind,
	inspectionOutcome: () => inspectionOutcome,
	maintenanceRecords: () => maintenanceRecords,
	maintenanceRecordsRelations: () => maintenanceRecordsRelations,
	maintenanceStatus: () => maintenanceStatus,
	maintenanceType: () => maintenanceType,
	notificationChannel: () => notificationChannel,
	notificationStatus: () => notificationStatus,
	notifications: () => notifications,
	notificationsRelations: () => notificationsRelations,
	occasions: () => occasions,
	occasionsRelations: () => occasionsRelations,
	paymentMethod: () => paymentMethod,
	paymentPurpose: () => paymentPurpose,
	paymentStatus: () => paymentStatus,
	payments: () => payments,
	paymentsRelations: () => paymentsRelations,
	permissions: () => permissions,
	permissionsRelations: () => permissionsRelations,
	postStatus: () => postStatus,
	refundStatus: () => refundStatus,
	refunds: () => refunds,
	refundsRelations: () => refundsRelations,
	rentalReturns: () => rentalReturns,
	rentalReturnsRelations: () => rentalReturnsRelations,
	returnMethod: () => returnMethod,
	reviewImages: () => reviewImages,
	reviewImagesRelations: () => reviewImagesRelations,
	reviewStatus: () => reviewStatus,
	reviews: () => reviews,
	reviewsRelations: () => reviewsRelations,
	rolePermissions: () => rolePermissions,
	rolePermissionsRelations: () => rolePermissionsRelations,
	roles: () => roles,
	rolesRelations: () => rolesRelations,
	securityDeposits: () => securityDeposits,
	securityDepositsRelations: () => securityDepositsRelations,
	settings: () => settings,
	sizes: () => sizes,
	sizesRelations: () => sizesRelations,
	unitBlocks: () => unitBlocks,
	unitBlocksRelations: () => unitBlocksRelations,
	unitCondition: () => unitCondition,
	unitStatus: () => unitStatus,
	userRoles: () => userRoles,
	userRolesRelations: () => userRolesRelations,
	userStatus: () => userStatus,
	users: () => users,
	usersRelations: () => usersRelations
});
// src/server/db/client.ts
/**
* Lazily-created connection pool. In development the pool is cached on
* globalThis so hot reloads don't open a new pool on every file change.
*/
var globalCache = globalThis;
function connect() {
	const config = getDatabaseConfig();
	const sql = postgres(config.url, {
		max: config.poolMax,
		ssl: config.ssl === "require" ? "require" : false,
		idle_timeout: 20,
		connect_timeout: 10,
		prepare: config.prepare,
		connection: { application_name: env.appName },
		onnotice: () => {}
	});
	return {
		db: drizzle(sql, {
			schema: schema_exports,
			casing: "snake_case",
			logger: env.logLevel === "trace" ? { logQuery: (query, params) => logger.trace({
				query,
				params: params.length
			}, "sql") } : false
		}),
		sql
	};
}
function connection() {
	if (env.isProduction) return moduleConnection ??= connect();
	return globalCache.__loveTabithaDb ??= connect();
}
var moduleConnection;
/** The Drizzle database instance. Use only from repositories. */
function getDb() {
	return connection().db;
}
/** Cheap connectivity check used by the health endpoint. */
async function pingDatabase(timeoutMs = 2e3) {
	const startedAt = performance.now();
	const { sql } = connection();
	await Promise.race([sql`select 1`, new Promise((_, reject) => setTimeout(() => reject(/* @__PURE__ */ new Error("Database ping timed out")), timeoutMs))]);
	return Math.round(performance.now() - startedAt);
}
export { designOccasions as a, occasions as c, designImages as i, sizes as l, pingDatabase as n, dressDesigns as o, settings as r, dressUnits as s, getDb as t, methodNotAllowed as u };
