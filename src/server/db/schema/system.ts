import { sql } from "drizzle-orm";
import { bigserial, check, index, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { bookings } from "./bookings";
import { id, inet, instant, timestamps } from "./columns";
import { customers } from "./customers";
import { notificationChannel, notificationStatus } from "./enums";
import { users } from "./identity";

/**
 * Messages to customers or staff. Guests (no user account) are reached
 * through their customer record by email or SMS.
 */
export const notifications = pgTable(
  "notifications",
  {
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
    ...timestamps,
  },
  (table) => [
    index().on(table.userId, table.status, table.createdAt),
    index().on(table.customerId, table.createdAt),
    index().on(table.bookingId),
    index().on(table.status, table.channel),
    check("notifications_recipient", sql`${table.userId} IS NOT NULL OR ${table.customerId} IS NOT NULL`),
  ],
);

/**
 * Append-only record of admin actions. `entity_type` / `entity_id` are
 * deliberately not foreign keys so the history survives deletions.
 */
export const auditLogs = pgTable(
  "audit_logs",
  {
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
    createdAt: instant().defaultNow().notNull(),
  },
  (table) => [
    index().on(table.entityType, table.entityId, table.createdAt),
    index().on(table.actorUserId, table.createdAt),
    index().on(table.action, table.createdAt),
  ],
);

/** Business rules the atelier can change without a deploy (see settings.keys.ts). */
export const settings = pgTable("settings", {
  key: text().primaryKey(),
  value: jsonb().notNull(),
  description: text(),
  updatedBy: uuid().references(() => users.id, { onDelete: "set null" }),
  updatedAt: timestamp({ withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

