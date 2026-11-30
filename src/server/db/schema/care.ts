import { sql } from "drizzle-orm";
import { check, date, index, integer, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { bookingItems } from "./bookings";
import { dressUnits } from "./catalog";
import { centavos, id, instant, nonNegative, timestamps } from "./columns";
import {
  findingSeverity,
  findingType,
  inspectionKind,
  inspectionOutcome,
  maintenanceStatus,
  maintenanceType,
  returnMethod,
} from "./enums";
import { users } from "./identity";

/** The return of one rented dress (one per booking item). */
export const rentalReturns = pgTable(
  "rental_returns",
  {
    id: id(),
    bookingItemId: uuid()
      .notNull()
      .unique()
      .references(() => bookingItems.id, { onDelete: "restrict" }),
    receivedAt: instant().notNull(),
    receivedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    method: returnMethod().notNull(),
    lateDays: integer().notNull().default(0),
    lateFeeCentavos: centavos().notNull().default(0),
    /** e.g. "garment bag missing", "returned with all accessories". */
    notes: text(),
    ...timestamps,
  },
  (table) => [
    index().on(table.receivedAt),
    check("rental_returns_late_non_negative", sql`${nonNegative(table.lateDays)} AND ${nonNegative(table.lateFeeCentavos)}`),
  ],
);

/** A condition check of one unit, typically after a return. */
export const dressInspections = pgTable(
  "dress_inspections",
  {
    id: id(),
    unitId: uuid()
      .notNull()
      .references(() => dressUnits.id, { onDelete: "restrict" }),
    returnId: uuid().references(() => rentalReturns.id, { onDelete: "set null" }),
    kind: inspectionKind().notNull(),
    outcome: inspectionOutcome().notNull(),
    inspectedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    inspectedAt: instant().defaultNow().notNull(),
    notes: text(),
    ...timestamps,
  },
  (table) => [
    index().on(table.unitId, table.inspectedAt),
    index().on(table.returnId),
    check("dress_inspections_return_kind", sql`${table.kind} <> 'post_return' OR ${table.returnId} IS NOT NULL`),
  ],
);

/** Individual issues found during an inspection. */
export const inspectionFindings = pgTable(
  "inspection_findings",
  {
    id: id(),
    inspectionId: uuid()
      .notNull()
      .references(() => dressInspections.id, { onDelete: "cascade" }),
    type: findingType().notNull(),
    severity: findingSeverity().notNull(),
    description: text().notNull(),
    /** Amount to charge the renter for this finding (0 = not chargeable). */
    chargeCentavos: centavos().notNull().default(0),
    photoPath: text(),
    ...timestamps,
  },
  (table) => [
    index().on(table.inspectionId),
    check("inspection_findings_charge_non_negative", nonNegative(table.chargeCentavos)),
  ],
);

/** Cleaning, dry cleaning, repairs and alterations of a unit. */
export const maintenanceRecords = pgTable(
  "maintenance_records",
  {
    id: id(),
    unitId: uuid()
      .notNull()
      .references(() => dressUnits.id, { onDelete: "restrict" }),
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
    ...timestamps,
  },
  (table) => [
    index().on(table.unitId, table.status),
    index().on(table.inspectionId),
    check("maintenance_records_cost_non_negative", sql`${table.costCentavos} IS NULL OR ${table.costCentavos} >= 0`),
    check(
      "maintenance_records_completed",
      sql`(${table.status} = 'completed') = (${table.completedAt} IS NOT NULL)`,
    ),
  ],
);
