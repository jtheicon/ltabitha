import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  smallint,
  text,
  uuid,
} from "drizzle-orm/pg-core";
import { centavos, id, measurement, nonNegative, timestamps } from "./columns";
import { designStatus, imageKind, unitCondition, unitStatus } from "./enums";

/** Size chart: Small / Medium / Large with the ranges each size fits. */
export const sizes = pgTable(
  "sizes",
  {
    id: id(),
    code: text().notNull().unique(),
    label: text().notNull(),
    sortOrder: smallint().notNull().default(0),
    bustMinIn: numeric(measurement).notNull(),
    bustMaxIn: numeric(measurement).notNull(),
    waistMinIn: numeric(measurement).notNull(),
    waistMaxIn: numeric(measurement).notNull(),
    lengthMinIn: numeric(measurement).notNull(),
    lengthMaxIn: numeric(measurement).notNull(),
  },
  (table) => [
    check("sizes_bust_range", sql`${table.bustMinIn} <= ${table.bustMaxIn}`),
    check("sizes_waist_range", sql`${table.waistMinIn} <= ${table.waistMaxIn}`),
    check("sizes_length_range", sql`${table.lengthMinIn} <= ${table.lengthMaxIn}`),
  ],
);

export const occasions = pgTable("occasions", {
  id: id(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  sortOrder: smallint().notNull().default(0),
});

/** A dress design customers browse, e.g. "Elliana". Physical garments are dress_units. */
export const dressDesigns = pgTable(
  "dress_designs",
  {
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
    ...timestamps,
  },
  (table) => [
    index().on(table.status, table.sortOrder),
    check("dress_designs_fee_non_negative", nonNegative(table.rentalFeeCentavos)),
    check(
      "dress_designs_deposit_non_negative",
      sql`${table.depositCentavos} IS NULL OR ${table.depositCentavos} >= 0`,
    ),
  ],
);

export const designImages = pgTable(
  "design_images",
  {
    id: id(),
    designId: uuid()
      .notNull()
      .references(() => dressDesigns.id, { onDelete: "cascade" }),
    url: text().notNull(),
    alt: text().notNull(),
    kind: imageKind().notNull().default("main"),
    position: smallint().notNull().default(0),
    /** CSS object-position, e.g. "center 30%". */
    focalPoint: text(),
    ...timestamps,
  },
  (table) => [index().on(table.designId, table.position)],
);

export const designOccasions = pgTable(
  "design_occasions",
  {
    designId: uuid()
      .notNull()
      .references(() => dressDesigns.id, { onDelete: "cascade" }),
    occasionId: uuid()
      .notNull()
      .references(() => occasions.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.designId, table.occasionId] }), index().on(table.occasionId)],
);

/**
 * One physical garment. Bookings, availability, returns, inspections and
 * maintenance all attach to units, so two copies of the same design can be
 * rented on the same day.
 */
export const dressUnits = pgTable(
  "dress_units",
  {
    id: id(),
    designId: uuid()
      .notNull()
      .references(() => dressDesigns.id, { onDelete: "restrict" }),
    sizeId: uuid()
      .notNull()
      .references(() => sizes.id, { onDelete: "restrict" }),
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
    ...timestamps,
  },
  (table) => [
    index().on(table.designId, table.sizeId, table.status),
    check("dress_units_bust_range", sql`${table.bustMinIn} <= ${table.bustMaxIn}`),
    check("dress_units_waist_range", sql`${table.waistMinIn} <= ${table.waistMaxIn}`),
    check(
      "dress_units_cost_non_negative",
      sql`${table.purchaseCostCentavos} IS NULL OR ${table.purchaseCostCentavos} >= 0`,
    ),
    check("dress_units_retired_date", sql`(${table.status} = 'in_service') = (${table.retiredOn} IS NULL)`),
  ],
);
