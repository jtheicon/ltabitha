import { sql } from "drizzle-orm";
import { check, index, pgTable, smallint, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { dressDesigns, dressUnits } from "./catalog";
import { id, timestamps } from "./columns";
import { customers } from "./customers";
import { fittingStatus } from "./enums";
import { users } from "./identity";

/** Bookable fitting times at the studio. */
export const fittingSlots = pgTable(
  "fitting_slots",
  {
    id: id(),
    startsAt: timestamp({ withTimezone: true }).notNull().unique(),
    endsAt: timestamp({ withTimezone: true }).notNull(),
    capacity: smallint().notNull().default(1),
    ...timestamps,
  },
  (table) => [
    check("fitting_slots_order", sql`${table.endsAt} > ${table.startsAt}`),
    check("fitting_slots_capacity", sql`${table.capacity} > 0`),
  ],
);

export const fittingAppointments = pgTable(
  "fitting_appointments",
  {
    id: id(),
    slotId: uuid()
      .notNull()
      .references(() => fittingSlots.id, { onDelete: "restrict" }),
    customerId: uuid()
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    /** The design the customer wants to try, if known. */
    designId: uuid().references(() => dressDesigns.id, { onDelete: "set null" }),
    /** The specific garment set aside for the fitting, once assigned. */
    unitId: uuid().references(() => dressUnits.id, { onDelete: "set null" }),
    status: fittingStatus().notNull().default("requested"),
    customerNotes: text(),
    staffNotes: text(),
    confirmedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    unique().on(table.slotId, table.customerId),
    index().on(table.customerId),
    index().on(table.status),
  ],
);
