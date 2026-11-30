import { sql, type SQL } from "drizzle-orm";
import { customType, integer, timestamp, uuid } from "drizzle-orm/pg-core";

/** Surrogate primary key used by every entity table. */
export const id = () => uuid().primaryKey().defaultRandom();

/** created_at / updated_at pair used by most tables. */
export const timestamps = {
  createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp({ withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
};

/** A point in time (always stored with time zone). */
export const instant = () => timestamp({ withTimezone: true });

/**
 * Money: whole centavos (₱2,800.00 = 280000). Integer arithmetic is exact,
 * unlike floats, and unlike Postgres `money` it doesn't depend on locale.
 * Pair with `nonNegative()` in the table's checks.
 */
export const centavos = () => integer();

/** CHECK helper: column >= 0. */
export const nonNegative = (column: SQL | unknown): SQL => sql`${column} >= 0`;

/** numeric(4,1) options for body/garment measurements, e.g. 34.5 (inches) or 165.0 (cm). */
export const measurement = { precision: 4, scale: 1, mode: "number" } as const;

/**
 * PostgreSQL `daterange`, read/written as range literals,
 * e.g. "[2026-02-14,2026-02-18)" (inclusive start, exclusive end).
 */
export const daterange = customType<{ data: string; driverData: string }>({
  dataType() {
    return "daterange";
  },
});

/** PostgreSQL `inet` (IP address), stored as text in TypeScript. */
export const inet = customType<{ data: string; driverData: string }>({
  dataType() {
    return "inet";
  },
});
