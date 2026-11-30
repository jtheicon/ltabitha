import { sql } from "drizzle-orm";
import { check, date, index, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { bookings } from "./bookings";
import { inspectionFindings } from "./care";
import { centavos, id, instant, timestamps } from "./columns";
import { depositStatus, paymentMethod, paymentPurpose, paymentStatus, refundStatus } from "./enums";
import { users } from "./identity";

/**
 * Money received from a customer.
 *
 * NO CARD DATA IS STORED. Card payments go through a payment gateway; we keep
 * only the gateway's transaction reference. Never add columns for card
 * numbers, expiry dates, CVV or cardholder data.
 */
export const payments = pgTable(
  "payments",
  {
    id: id(),
    bookingId: uuid()
      .notNull()
      .references(() => bookings.id, { onDelete: "restrict" }),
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
    ...timestamps,
  },
  (table) => [
    index().on(table.bookingId),
    index().on(table.status, table.createdAt),
    // A provider reference can only be used once (guards against reused screenshots).
    uniqueIndex("payments_provider_reference_unique")
      .on(table.provider, table.providerReference)
      .where(sql`${table.providerReference} IS NOT NULL`),
    check("payments_amount_positive", sql`${table.amountCentavos} > 0`),
    check(
      "payments_verified_fields",
      sql`(${table.status} = 'verified') = (${table.verifiedAt} IS NOT NULL)`,
    ),
  ],
);

/** The refundable security deposit for a booking and its lifecycle. */
export const securityDeposits = pgTable(
  "security_deposits",
  {
    id: id(),
    bookingId: uuid()
      .notNull()
      .unique()
      .references(() => bookings.id, { onDelete: "restrict" }),
    amountCentavos: centavos().notNull(),
    status: depositStatus().notNull().default("pending"),
    /** Date the deposit must be settled by (refund or forfeit). */
    settleBy: date(),
    settledAt: instant(),
    settledBy: uuid().references(() => users.id, { onDelete: "set null" }),
    notes: text(),
    ...timestamps,
  },
  (table) => [
    index().on(table.status),
    check("security_deposits_amount_non_negative", sql`${table.amountCentavos} >= 0`),
  ],
);

/** Amounts kept from a deposit (damage, late return…), with the reason. */
export const depositDeductions = pgTable(
  "deposit_deductions",
  {
    id: id(),
    depositId: uuid()
      .notNull()
      .references(() => securityDeposits.id, { onDelete: "cascade" }),
    /** The inspection finding that justified the deduction, if any. */
    inspectionFindingId: uuid().references(() => inspectionFindings.id, { onDelete: "set null" }),
    reason: text().notNull(),
    amountCentavos: centavos().notNull(),
    createdBy: uuid().references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    index().on(table.depositId),
    index().on(table.inspectionFindingId),
    check("deposit_deductions_amount_positive", sql`${table.amountCentavos} > 0`),
  ],
);

/** Money returned to a customer against a specific payment (e.g. a deposit refund). */
export const refunds = pgTable(
  "refunds",
  {
    id: id(),
    paymentId: uuid()
      .notNull()
      .references(() => payments.id, { onDelete: "restrict" }),
    depositId: uuid().references(() => securityDeposits.id, { onDelete: "restrict" }),
    amountCentavos: centavos().notNull(),
    method: paymentMethod().notNull(),
    status: refundStatus().notNull().default("pending"),
    providerReference: text(),
    reason: text().notNull(),
    processedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    refundedAt: instant(),
    ...timestamps,
  },
  (table) => [
    index().on(table.paymentId),
    index().on(table.depositId),
    check("refunds_amount_positive", sql`${table.amountCentavos} > 0`),
  ],
);
