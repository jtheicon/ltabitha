import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { id, instant, measurement, timestamps } from "./columns";
import { contactType } from "./enums";
import { users } from "./identity";

/** A person who rents. Guests have no user account (user_id is null). */
export const customers = pgTable(
  "customers",
  {
    id: id(),
    userId: uuid()
      .unique()
      .references(() => users.id, { onDelete: "set null" }),
    firstName: text().notNull(),
    lastName: text().notNull(),
    email: text().notNull(),
    /** E.164 where possible, e.g. +639171234567. */
    mobile: text().notNull(),
    marketingOptIn: boolean().notNull().default(false),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("customers_email_lower_unique").on(sql`lower(${table.email})`),
    index().on(table.mobile),
    index().on(table.lastName, table.firstName),
  ],
);

/** Delivery addresses. Archived rather than deleted so past bookings keep their address. */
export const customerAddresses = pgTable(
  "customer_addresses",
  {
    id: id(),
    customerId: uuid()
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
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
    ...timestamps,
  },
  (table) => [
    index().on(table.customerId),
    // At most one default address per customer.
    uniqueIndex("customer_addresses_one_default")
      .on(table.customerId)
      .where(sql`${table.isDefault} AND ${table.archivedAt} IS NULL`),
  ],
);

/** Extra ways to reach a customer (Facebook, Instagram, alternate number…). */
export const customerContacts = pgTable(
  "customer_contacts",
  {
    id: id(),
    customerId: uuid()
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    type: contactType().notNull(),
    value: text().notNull(),
    ...timestamps,
  },
  (table) => [uniqueIndex().on(table.customerId, table.type, table.value)],
);

/** The customer's own body measurements ("My fit profile"). */
export const customerMeasurements = pgTable("customer_measurements", {
  customerId: uuid()
    .primaryKey()
    .references(() => customers.id, { onDelete: "cascade" }),
  bustIn: numeric(measurement),
  waistIn: numeric(measurement),
  hipsIn: numeric(measurement),
  heightCm: numeric(measurement),
  updatedAt: timestamp({ withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});
