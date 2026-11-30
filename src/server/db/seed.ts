/**
 * DEVELOPMENT-ONLY sample data.
 *
 *   npm run db:seed
 *
 * - Refuses to run when NODE_ENV=production. Production gets only the
 *   reference data inserted by migrations (sizes, occasions, roles, permissions).
 * - Catalogue rows are upserted by natural key (slug, SKU, email), so re-running
 *   is safe. Sample bookings, payments, posts etc. are created once; run
 *   `npm run db:reset` then `npm run dev` for a clean slate.
 */
import { eq, sql } from "drizzle-orm";
import { env } from "../config/env";
import { logger } from "../lib/logger";
import { hashPassword } from "../lib/password";
import { settingDefinitions } from "../modules/settings/settings.keys";
import { closeDatabase, getDb, type Database } from "./client";
import * as t from "./schema";
import { DEV_PASSWORD, sampleBlogCategories, sampleDesigns, sampleStaff } from "./seed-data";

type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];

/** Manila wall-clock time → Date. */
const manila = (local: string) => new Date(`${local}+08:00`);
const pesos = (amount: number) => amount * 100;

async function lookup<T extends { id: string }>(rows: Promise<(T & { key: string })[]>) {
  return new Map((await rows).map((row) => [row.key, row.id]));
}

async function findOrCreateUser(
  tx: Tx,
  values: { email: string; displayName: string; passwordHash: string },
): Promise<string> {
  const [existing] = await tx
    .select({ id: t.users.id })
    .from(t.users)
    .where(sql`lower(${t.users.email}) = lower(${values.email})`);
  if (existing) return existing.id;
  const [created] = await tx
    .insert(t.users)
    .values({ ...values, status: "active", emailVerifiedAt: new Date() })
    .returning({ id: t.users.id });
  return created.id;
}

async function seedReferenceAndCatalogue(tx: Tx) {
  for (const [key, definition] of Object.entries(settingDefinitions)) {
    await tx
      .insert(t.settings)
      .values({ key, value: definition.default, description: definition.description })
      .onConflictDoNothing();
  }

  const sizeIds = await lookup(tx.select({ id: t.sizes.id, key: t.sizes.code }).from(t.sizes));
  const occasionIds = await lookup(tx.select({ id: t.occasions.id, key: t.occasions.slug }).from(t.occasions));
  const roleIds = await lookup(tx.select({ id: t.roles.id, key: t.roles.key }).from(t.roles));
  if (sizeIds.size === 0 || roleIds.size === 0) {
    throw new Error("Reference data missing. Run `npm run db:migrate` before seeding.");
  }

  const passwordHash = await hashPassword(DEV_PASSWORD);
  const staffIds: Record<string, string> = {};
  for (const staff of sampleStaff) {
    const userId = await findOrCreateUser(tx, { email: staff.email, displayName: staff.displayName, passwordHash });
    await tx.insert(t.userRoles).values({ userId, roleId: roleIds.get(staff.role)! }).onConflictDoNothing();
    staffIds[staff.role] = userId;
  }

  const designIds: Record<string, string> = {};
  const unitIds: Record<string, string> = {};
  for (const [index, design] of sampleDesigns.entries()) {
    const values = {
      slug: design.slug,
      code: design.code,
      name: design.name,
      color: design.color,
      description: design.description,
      rentalFeeCentavos: pesos(design.feePesos),
      status: "active" as const,
      sortOrder: index,
    };
    const [row] = await tx
      .insert(t.dressDesigns)
      .values(values)
      .onConflictDoUpdate({ target: t.dressDesigns.slug, set: values })
      .returning({ id: t.dressDesigns.id });
    designIds[design.slug] = row.id;

    await tx.delete(t.designImages).where(eq(t.designImages.designId, row.id));
    await tx.insert(t.designImages).values({
      designId: row.id,
      url: design.photo,
      alt: `Model wearing the ${design.name} gown`,
      kind: "main",
      focalPoint: design.focalPoint ?? null,
    });

    await tx.delete(t.designOccasions).where(eq(t.designOccasions.designId, row.id));
    await tx
      .insert(t.designOccasions)
      .values(design.occasions.map((slug) => ({ designId: row.id, occasionId: occasionIds.get(slug)! })));

    for (const unit of design.units) {
      const unitValues = {
        designId: row.id,
        sizeId: sizeIds.get(unit.size)!,
        sku: unit.sku,
        bustMinIn: unit.bust[0],
        bustMaxIn: unit.bust[1],
        waistMinIn: unit.waist[0],
        waistMaxIn: unit.waist[1],
        lengthIn: unit.length,
        acquiredOn: unit.acquiredOn,
        purchaseCostCentavos: pesos(unit.costPesos),
      };
      const [unitRow] = await tx
        .insert(t.dressUnits)
        .values(unitValues)
        .onConflictDoUpdate({ target: t.dressUnits.sku, set: unitValues })
        .returning({ id: t.dressUnits.id });
      unitIds[unit.sku] = unitRow.id;
    }
  }

  return { staffIds, designIds, unitIds, occasionIds, passwordHash };
}

async function seedOperations(tx: Tx, ctx: Awaited<ReturnType<typeof seedReferenceAndCatalogue>>) {
  const { staffIds, designIds, unitIds, occasionIds, passwordHash } = ctx;
  const owner = staffIds.owner;
  const staff = staffIds.staff;

  /* ---- Customers ---------------------------------------------------- */
  const mikaUserId = await findOrCreateUser(tx, { email: "mika@example.com", displayName: "Mika Santos", passwordHash });
  const [mika, patricia, bea] = await tx
    .insert(t.customers)
    .values([
      { userId: mikaUserId, firstName: "Mika", lastName: "Santos", email: "mika@example.com", mobile: "+639171110001", marketingOptIn: true },
      { firstName: "Patricia", lastName: "Reyes", email: "patricia@example.com", mobile: "+639171110002" },
      { firstName: "Bea", lastName: "Cruz", email: "bea@example.com", mobile: "+639171110003" },
    ])
    .returning({ id: t.customers.id });

  const [mikaAddress, , beaAddress] = await tx
    .insert(t.customerAddresses)
    .values([
      { customerId: mika.id, label: "Home", line1: "12 Acacia St.", barangay: "Fort Bonifacio", city: "Taguig", province: "Metro Manila", postalCode: "1634", isDefault: true },
      { customerId: patricia.id, label: "Home", line1: "8 Mabini Rd.", barangay: "Poblacion", city: "Silang", province: "Cavite", isDefault: true },
      { customerId: bea.id, label: "Condo", line1: "Unit 1203, Rockwell Tower", barangay: "Poblacion", city: "Makati", province: "Metro Manila", landmark: "Beside Power Plant Mall", isDefault: true },
    ])
    .returning({ id: t.customerAddresses.id });

  await tx.insert(t.customerContacts).values([
    { customerId: mika.id, type: "facebook", value: "facebook.com/mika.santos.sample" },
    { customerId: bea.id, type: "instagram", value: "@bea.cruz.sample" },
  ]);
  await tx.insert(t.customerMeasurements).values({ customerId: mika.id, bustIn: 35, waistIn: 28, hipsIn: 38, heightCm: 163 });

  /* ---- Booking 1: completed, with return, inspection, deduction, refund ---- */
  const [b1] = await tx
    .insert(t.bookings)
    .values({
      reference: "LT-DEV-0001",
      customerId: patricia.id,
      status: "completed",
      occasionId: occasionIds.get("wedding-guest")!,
      eventDescription: "Civil wedding reception",
      eventDate: "2026-10-10",
      pickupDate: "2026-10-09",
      returnDueDate: "2026-10-11",
      fulfillmentMethod: "studio_pickup",
      preferredPaymentMethod: "gcash",
      subtotalCentavos: pesos(2800),
      totalCentavos: pesos(2800),
      createdAt: manila("2026-09-20T14:05:00"),
    })
    .returning({ id: t.bookings.id });
  const [b1Item] = await tx
    .insert(t.bookingItems)
    .values({ bookingId: b1.id, unitId: unitIds["LT-001-S-01"], rentalFeeCentavos: pesos(2800) })
    .returning({ id: t.bookingItems.id });
  await tx.insert(t.unitBlocks).values([
    { unitId: unitIds["LT-001-S-01"], period: "[2026-10-09,2026-10-12)", reason: "booking", bookingItemId: b1Item.id },
  ]);
  const b1History: [typeof t.bookingStatus.enumValues[number] | null, typeof t.bookingStatus.enumValues[number], string | null, string][] = [
    [null, "pending", null, "2026-09-20T14:05:00"],
    ["pending", "confirmed", owner, "2026-09-20T16:30:00"],
    ["confirmed", "paid", owner, "2026-09-21T10:00:00"],
    ["paid", "picked_up", staff, "2026-10-09T13:20:00"],
    ["picked_up", "returned", staff, "2026-10-11T15:45:00"],
    ["returned", "completed", owner, "2026-10-13T11:00:00"],
  ];
  await tx.insert(t.bookingStatusHistory).values(
    b1History.map(([fromStatus, toStatus, changedBy, at]) => ({
      bookingId: b1.id, fromStatus, toStatus, changedBy, createdAt: manila(at),
    })),
  );
  const [, b1Deposit] = await tx
    .insert(t.payments)
    .values([
      { bookingId: b1.id, purpose: "rental", method: "gcash", amountCentavos: pesos(2800), status: "verified", provider: "gcash", providerReference: "GC-DEV-100001", proofFilePath: "payment-proofs/dev/LT-DEV-0001-rental.jpg", paidAt: manila("2026-09-21T09:40:00"), verifiedBy: owner, verifiedAt: manila("2026-09-21T10:00:00") },
      { bookingId: b1.id, purpose: "deposit", method: "gcash", amountCentavos: pesos(1000), status: "verified", provider: "gcash", providerReference: "GC-DEV-100002", proofFilePath: "payment-proofs/dev/LT-DEV-0001-deposit.jpg", paidAt: manila("2026-09-21T09:42:00"), verifiedBy: owner, verifiedAt: manila("2026-09-21T10:00:00") },
    ])
    .returning({ id: t.payments.id });
  const [deposit1] = await tx
    .insert(t.securityDeposits)
    .values({ bookingId: b1.id, amountCentavos: pesos(1000), status: "partially_refunded", settleBy: "2026-10-18", settledAt: manila("2026-10-13T11:00:00"), settledBy: owner })
    .returning({ id: t.securityDeposits.id });
  const [return1] = await tx
    .insert(t.rentalReturns)
    .values({ bookingItemId: b1Item.id, receivedAt: manila("2026-10-11T15:45:00"), receivedBy: staff, method: "in_person", notes: "Returned in garment bag, complete." })
    .returning({ id: t.rentalReturns.id });
  const [inspection1] = await tx
    .insert(t.dressInspections)
    .values({ unitId: unitIds["LT-001-S-01"], returnId: return1.id, kind: "post_return", outcome: "needs_cleaning", inspectedBy: staff, inspectedAt: manila("2026-10-12T10:00:00"), notes: "Small wine stain near hem." })
    .returning({ id: t.dressInspections.id });
  const [finding1] = await tx
    .insert(t.inspectionFindings)
    .values({ inspectionId: inspection1.id, type: "stain", severity: "minor", description: "Red wine stain, ~2 cm, front hem.", chargeCentavos: pesos(300) })
    .returning({ id: t.inspectionFindings.id });
  await tx.insert(t.depositDeductions).values({ depositId: deposit1.id, inspectionFindingId: finding1.id, reason: "Stain removal (dry cleaning)", amountCentavos: pesos(300), createdBy: owner });
  await tx.insert(t.refunds).values({ paymentId: b1Deposit.id, depositId: deposit1.id, amountCentavos: pesos(700), method: "gcash", status: "completed", providerReference: "GC-DEV-R-100002", reason: "Deposit refund less stain removal", processedBy: owner, refundedAt: manila("2026-10-13T11:05:00") });
  const [cleaning1] = await tx
    .insert(t.maintenanceRecords)
    .values({ unitId: unitIds["LT-001-S-01"], inspectionId: inspection1.id, type: "dry_cleaning", status: "completed", vendor: "Silang Dry Cleaners (sample)", costCentavos: pesos(450), scheduledFor: "2026-10-12", startedAt: manila("2026-10-12T11:00:00"), completedAt: manila("2026-10-14T16:00:00"), createdBy: staff })
    .returning({ id: t.maintenanceRecords.id });
  await tx.insert(t.unitBlocks).values({ unitId: unitIds["LT-001-S-01"], period: "[2026-10-12,2026-10-15)", reason: "maintenance", maintenanceRecordId: cleaning1.id });

  /* ---- Booking 2: confirmed, awaiting payment verification ----------- */
  const [b2] = await tx
    .insert(t.bookings)
    .values({
      reference: "LT-DEV-0002",
      customerId: mika.id,
      status: "confirmed",
      occasionId: occasionIds.get("debut")!,
      eventDescription: "Cousin's debut",
      eventDate: "2026-12-20",
      pickupDate: "2026-12-19",
      returnDueDate: "2026-12-21",
      fulfillmentMethod: "lalamove",
      deliveryAddressId: mikaAddress.id,
      preferredPaymentMethod: "maya",
      subtotalCentavos: pesos(3500),
      totalCentavos: pesos(3500),
    })
    .returning({ id: t.bookings.id });
  const [b2Item] = await tx
    .insert(t.bookingItems)
    .values({ bookingId: b2.id, unitId: unitIds["LT-002-M-01"], rentalFeeCentavos: pesos(3500) })
    .returning({ id: t.bookingItems.id });
  await tx.insert(t.unitBlocks).values([
    { unitId: unitIds["LT-002-M-01"], period: "[2026-12-19,2026-12-22)", reason: "booking", bookingItemId: b2Item.id },
    { unitId: unitIds["LT-002-M-01"], period: "[2026-12-22,2026-12-23)", reason: "buffer", bookingItemId: b2Item.id },
  ]);
  await tx.insert(t.bookingStatusHistory).values([
    { bookingId: b2.id, fromStatus: null, toStatus: "pending" },
    { bookingId: b2.id, fromStatus: "pending", toStatus: "confirmed", changedBy: owner, note: "Measurements checked with customer." },
  ]);
  await tx.insert(t.payments).values({ bookingId: b2.id, purpose: "rental", method: "maya", amountCentavos: pesos(3500), status: "pending", provider: "maya", providerReference: "MY-DEV-200001", proofFilePath: "payment-proofs/dev/LT-DEV-0002-rental.jpg", paidAt: new Date() });
  await tx.insert(t.securityDeposits).values({ bookingId: b2.id, amountCentavos: pesos(1000), status: "pending" });

  /* ---- Booking 3: barkada request (two dresses), pending ------------- */
  const [b3] = await tx
    .insert(t.bookings)
    .values({
      reference: "LT-DEV-0003",
      customerId: bea.id,
      status: "pending",
      occasionId: occasionIds.get("gala")!,
      eventDescription: "Company gala — two looks",
      eventDate: "2027-01-16",
      pickupDate: "2027-01-15",
      returnDueDate: "2027-01-18",
      fulfillmentMethod: "lalamove",
      deliveryAddressId: beaAddress.id,
      preferredPaymentMethod: "bank_transfer",
      subtotalCentavos: pesos(3200 + 3300),
      extensionFeeCentavos: pesos(150 * 2),
      totalCentavos: pesos(3200 + 3300 + 300),
      customerNotes: "One extra day please, event ends late.",
    })
    .returning({ id: t.bookings.id });
  const b3Items = await tx
    .insert(t.bookingItems)
    .values([
      { bookingId: b3.id, unitId: unitIds["LT-003-S-01"], rentalFeeCentavos: pesos(3200), wearerName: "Bea" },
      { bookingId: b3.id, unitId: unitIds["LT-006-L-01"], rentalFeeCentavos: pesos(3300), wearerName: "Carla" },
    ])
    .returning({ id: t.bookingItems.id, unitId: t.bookingItems.unitId });
  await tx.insert(t.unitBlocks).values(
    b3Items.map((item) => ({ unitId: item.unitId, period: "[2027-01-15,2027-01-19)", reason: "booking" as const, bookingItemId: item.id })),
  );
  await tx.insert(t.bookingStatusHistory).values({ bookingId: b3.id, fromStatus: null, toStatus: "pending" });
  await tx.insert(t.securityDeposits).values({ bookingId: b3.id, amountCentavos: pesos(2000), status: "pending" });

  /* ---- Fittings ------------------------------------------------------ */
  const slotTimes = ["10:00", "11:30", "13:00", "14:30", "16:00"];
  const slots = await tx
    .insert(t.fittingSlots)
    .values(
      ["2026-12-09", "2026-12-10", "2026-12-11"].flatMap((day) =>
        slotTimes.map((time) => {
          const startsAt = manila(`${day}T${time}:00`);
          return { startsAt, endsAt: new Date(startsAt.getTime() + 30 * 60_000) };
        }),
      ),
    )
    .returning({ id: t.fittingSlots.id });
  await tx.insert(t.fittingAppointments).values([
    { slotId: slots[1].id, customerId: mika.id, designId: designIds.phyllis, unitId: unitIds["LT-002-M-01"], status: "confirmed", confirmedBy: staff, customerNotes: "Bringing my heels." },
    { slotId: slots[6].id, customerId: bea.id, designId: designIds.tabitha, status: "requested" },
  ]);

  /* ---- Blog ---------------------------------------------------------- */
  const categories = await tx
    .insert(t.blogCategories)
    .values(sampleBlogCategories.map((category, index) => ({ ...category, sortOrder: index })))
    .onConflictDoUpdate({ target: t.blogCategories.slug, set: { name: sql`excluded.name` } })
    .returning({ id: t.blogCategories.id, slug: t.blogCategories.slug });
  const categoryId = (slug: string) => categories.find((category) => category.slug === slug)!.id;
  await tx.insert(t.blogPosts).values([
    {
      slug: "how-to-measure-yourself-for-a-rental-gown",
      title: "How to measure yourself for a rental gown",
      excerpt: "Three measurements, one tape, five minutes.",
      body: "## You'll need\n\n- A soft measuring tape\n- The shoes you'll wear\n\n## Bust\n\nMeasure around the fullest part, keeping the tape level…",
      categoryId: categoryId("styling-tips"),
      authorId: staffIds.editor,
      status: "published",
      publishedAt: manila("2026-11-02T09:00:00"),
    },
    {
      slug: "caring-for-satin-after-your-event",
      title: "Caring for satin after your event",
      excerpt: "What to do (and not do) before you return your dress.",
      body: "Please don't wash, iron or steam your gown. Hang it in the garment bag…",
      categoryId: categoryId("care-guide"),
      authorId: staffIds.editor,
      status: "draft",
    },
  ]);

  /* ---- Reviews ------------------------------------------------------- */
  await tx.insert(t.reviews).values([
    { customerId: patricia.id, designId: designIds.elliana, bookingItemId: b1Item.id, rating: 5, body: "I wore Elliana for my civil wedding and received compliments all night. So elegant in photos.", displayName: "Patricia, Cavite", status: "published", moderatedBy: staffIds.editor, publishedAt: manila("2026-10-15T10:00:00"), sortOrder: 1 },
    { customerId: mika.id, rating: 5, body: "The dress felt made for me. Every detail—from fitting to pickup—was warm and effortless.", displayName: "Mika, Taguig", status: "published", moderatedBy: staffIds.editor, publishedAt: manila("2026-10-20T10:00:00"), sortOrder: 0 },
    { customerId: bea.id, rating: 5, body: "The measurements were accurate, the gown arrived beautifully packed, and the team was so kind.", displayName: "Bea, Makati", status: "published", moderatedBy: staffIds.editor, publishedAt: manila("2026-10-22T10:00:00"), sortOrder: 2 },
  ]);

  /* ---- Notifications & audit log ------------------------------------ */
  await tx.insert(t.notifications).values([
    { customerId: mika.id, userId: mikaUserId, bookingId: b2.id, channel: "email", type: "booking.confirmed", title: "Your booking is confirmed", body: "Phyllis is reserved for December 20. Please send your payment to secure it.", data: { reference: "LT-DEV-0002" }, status: "sent", sentAt: new Date() },
    { userId: owner, bookingId: b3.id, channel: "in_app", type: "booking.requested", title: "New barkada booking request", body: "LT-DEV-0003 · 2 dresses · January 16", data: { reference: "LT-DEV-0003" } },
  ]);
  await tx.insert(t.auditLogs).values([
    { actorUserId: owner, action: "payment.verified", entityType: "payment", entityId: b1Deposit.id, changes: { before: { status: "pending" }, after: { status: "verified" } }, requestId: "seed" },
    { actorUserId: owner, action: "booking.status_changed", entityType: "booking", entityId: b2.id, changes: { before: { status: "pending" }, after: { status: "confirmed" } }, requestId: "seed" },
    { actorUserId: owner, action: "deposit.settled", entityType: "security_deposit", entityId: deposit1.id, changes: { after: { status: "partially_refunded", refundedCentavos: pesos(700) } }, requestId: "seed" },
  ]);
}

async function main() {
  if (env.isProduction) {
    throw new Error("The seed contains sample data and never runs in production.");
  }

  await getDb().transaction(async (tx) => {
    const ctx = await seedReferenceAndCatalogue(tx);
    const [alreadySeeded] = await tx
      .select({ id: t.bookings.id })
      .from(t.bookings)
      .where(eq(t.bookings.reference, "LT-DEV-0001"));
    if (alreadySeeded) {
      logger.info("sample bookings already present; catalogue refreshed only");
      return;
    }
    await seedOperations(tx, ctx);
  });

  logger.info(
    { staffLogins: sampleStaff.map((s) => s.email), password: DEV_PASSWORD },
    "development seed complete",
  );
}

main()
  .catch((error) => {
    logger.fatal({ err: error }, "seed failed");
    process.exitCode = 1;
  })
  .finally(closeDatabase);
