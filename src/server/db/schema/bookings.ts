import { sql } from "drizzle-orm";
import { bigserial, check, date, index, pgTable, text, unique, uuid } from "drizzle-orm/pg-core";
import { dressUnits, occasions } from "./catalog";
import { maintenanceRecords } from "./care";
import { centavos, daterange, id, instant, nonNegative, timestamps } from "./columns";
import { customerAddresses, customers } from "./customers";
import { blockReason, bookingStatus, fulfillmentMethod, paymentMethod } from "./enums";
import { users } from "./identity";

export const bookings = pgTable(
  "bookings",
  {
    id: id(),
    /** Customer-facing reference, e.g. "LT-2026-0042". */
    reference: text().notNull().unique(),
    customerId: uuid()
      .notNull()
      .references(() => customers.id, { onDelete: "restrict" }),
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
    ...timestamps,
  },
  (table) => [
    index().on(table.customerId, table.createdAt),
    index().on(table.status, table.pickupDate),
    index().on(table.eventDate),
    check("bookings_pickup_before_event", sql`${table.pickupDate} <= ${table.eventDate}`),
    check("bookings_return_after_event", sql`${table.returnDueDate} >= ${table.eventDate}`),
    check(
      "bookings_delivery_address",
      sql`${table.fulfillmentMethod} <> 'lalamove' OR ${table.deliveryAddressId} IS NOT NULL`,
    ),
    check(
      "bookings_amounts_non_negative",
      sql`${nonNegative(table.subtotalCentavos)} AND ${nonNegative(table.extensionFeeCentavos)} AND ${nonNegative(table.discountCentavos)} AND ${nonNegative(table.totalCentavos)}`,
    ),
    check(
      "bookings_total_matches",
      sql`${table.totalCentavos} = ${table.subtotalCentavos} + ${table.extensionFeeCentavos} - ${table.discountCentavos}`,
    ),
  ],
);

/** One physical dress (unit) in a booking. A barkada booking has several. */
export const bookingItems = pgTable(
  "booking_items",
  {
    id: id(),
    bookingId: uuid()
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    unitId: uuid()
      .notNull()
      .references(() => dressUnits.id, { onDelete: "restrict" }),
    /** Fee for this dress at the time of booking. */
    rentalFeeCentavos: centavos().notNull(),
    /** Who will wear it (useful for barkada bookings). */
    wearerName: text(),
    ...timestamps,
  },
  (table) => [
    unique().on(table.bookingId, table.unitId),
    index().on(table.unitId),
    check("booking_items_fee_non_negative", nonNegative(table.rentalFeeCentavos)),
  ],
);

/** Every status change on a booking: who, from, to, when. */
export const bookingStatusHistory = pgTable(
  "booking_status_history",
  {
    id: bigserial({ mode: "number" }).primaryKey(),
    bookingId: uuid()
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    fromStatus: bookingStatus(),
    toStatus: bookingStatus().notNull(),
    /** Null when the change was made by the customer or the system. */
    changedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    note: text(),
    createdAt: instant().defaultNow().notNull(),
  },
  (table) => [index().on(table.bookingId, table.createdAt)],
);

/**
 * Dates a unit can't be rented. Overlapping blocks on the same unit are
 * rejected by the `unit_blocks_no_overlap` EXCLUDE constraint
 * (custom migration), which makes double-booking impossible.
 */
export const unitBlocks = pgTable(
  "unit_blocks",
  {
    id: id(),
    unitId: uuid()
      .notNull()
      .references(() => dressUnits.id, { onDelete: "cascade" }),
    period: daterange().notNull(),
    reason: blockReason().notNull(),
    bookingItemId: uuid().references(() => bookingItems.id, { onDelete: "cascade" }),
    maintenanceRecordId: uuid().references(() => maintenanceRecords.id, { onDelete: "cascade" }),
    note: text(),
    createdBy: uuid().references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    index().on(table.bookingItemId),
    index().on(table.maintenanceRecordId),
    // Each block is explained by exactly the record its reason implies.
    check(
      "unit_blocks_source",
      sql`CASE ${table.reason}
            WHEN 'booking' THEN ${table.bookingItemId} IS NOT NULL AND ${table.maintenanceRecordId} IS NULL
            WHEN 'buffer' THEN ${table.bookingItemId} IS NOT NULL AND ${table.maintenanceRecordId} IS NULL
            WHEN 'maintenance' THEN ${table.maintenanceRecordId} IS NOT NULL AND ${table.bookingItemId} IS NULL
            ELSE ${table.bookingItemId} IS NULL AND ${table.maintenanceRecordId} IS NULL
          END`,
    ),
  ],
);
