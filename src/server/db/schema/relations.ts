import { relations } from "drizzle-orm";
import { bookingItems, bookingStatusHistory, bookings, unitBlocks } from "./bookings";
import { dressInspections, inspectionFindings, maintenanceRecords, rentalReturns } from "./care";
import { designImages, designOccasions, dressDesigns, dressUnits, occasions, sizes } from "./catalog";
import { blogCategories, blogPosts, reviewImages, reviews } from "./content";
import { customerAddresses, customerContacts, customerMeasurements, customers } from "./customers";
import { depositDeductions, payments, refunds, securityDeposits } from "./finance";
import { fittingAppointments, fittingSlots } from "./fittings";
import { permissions, rolePermissions, roles, userRoles, users } from "./identity";
import { notifications } from "./system";

/* Accounts */
export const usersRelations = relations(users, ({ one, many }) => ({
  customer: one(customers),
  roles: many(userRoles, { relationName: "userRoles" }),
  blogPosts: many(blogPosts),
  notifications: many(notifications),
}));
export const rolesRelations = relations(roles, ({ many }) => ({
  permissions: many(rolePermissions),
  users: many(userRoles),
}));
export const permissionsRelations = relations(permissions, ({ many }) => ({
  roles: many(rolePermissions),
}));
export const rolePermissionsRelations = relations(rolePermissions, ({ one }) => ({
  role: one(roles, { fields: [rolePermissions.roleId], references: [roles.id] }),
  permission: one(permissions, { fields: [rolePermissions.permissionId], references: [permissions.id] }),
}));
export const userRolesRelations = relations(userRoles, ({ one }) => ({
  user: one(users, { fields: [userRoles.userId], references: [users.id], relationName: "userRoles" }),
  role: one(roles, { fields: [userRoles.roleId], references: [roles.id] }),
}));

/* Customers */
export const customersRelations = relations(customers, ({ one, many }) => ({
  user: one(users, { fields: [customers.userId], references: [users.id] }),
  addresses: many(customerAddresses),
  contacts: many(customerContacts),
  measurements: one(customerMeasurements),
  bookings: many(bookings),
  fittings: many(fittingAppointments),
  reviews: many(reviews),
  notifications: many(notifications),
}));
export const customerAddressesRelations = relations(customerAddresses, ({ one }) => ({
  customer: one(customers, { fields: [customerAddresses.customerId], references: [customers.id] }),
}));
export const customerContactsRelations = relations(customerContacts, ({ one }) => ({
  customer: one(customers, { fields: [customerContacts.customerId], references: [customers.id] }),
}));
export const customerMeasurementsRelations = relations(customerMeasurements, ({ one }) => ({
  customer: one(customers, { fields: [customerMeasurements.customerId], references: [customers.id] }),
}));

/* Catalogue & inventory */
export const sizesRelations = relations(sizes, ({ many }) => ({ units: many(dressUnits) }));
export const occasionsRelations = relations(occasions, ({ many }) => ({ designs: many(designOccasions) }));
export const dressDesignsRelations = relations(dressDesigns, ({ many }) => ({
  images: many(designImages),
  occasions: many(designOccasions),
  units: many(dressUnits),
  reviews: many(reviews),
}));
export const designImagesRelations = relations(designImages, ({ one }) => ({
  design: one(dressDesigns, { fields: [designImages.designId], references: [dressDesigns.id] }),
}));
export const designOccasionsRelations = relations(designOccasions, ({ one }) => ({
  design: one(dressDesigns, { fields: [designOccasions.designId], references: [dressDesigns.id] }),
  occasion: one(occasions, { fields: [designOccasions.occasionId], references: [occasions.id] }),
}));
export const dressUnitsRelations = relations(dressUnits, ({ one, many }) => ({
  design: one(dressDesigns, { fields: [dressUnits.designId], references: [dressDesigns.id] }),
  size: one(sizes, { fields: [dressUnits.sizeId], references: [sizes.id] }),
  blocks: many(unitBlocks),
  bookingItems: many(bookingItems),
  inspections: many(dressInspections),
  maintenance: many(maintenanceRecords),
}));

/* Bookings */
export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  customer: one(customers, { fields: [bookings.customerId], references: [customers.id] }),
  occasion: one(occasions, { fields: [bookings.occasionId], references: [occasions.id] }),
  deliveryAddress: one(customerAddresses, {
    fields: [bookings.deliveryAddressId],
    references: [customerAddresses.id],
  }),
  items: many(bookingItems),
  statusHistory: many(bookingStatusHistory),
  payments: many(payments),
  deposit: one(securityDeposits),
  notifications: many(notifications),
}));
export const bookingItemsRelations = relations(bookingItems, ({ one, many }) => ({
  booking: one(bookings, { fields: [bookingItems.bookingId], references: [bookings.id] }),
  unit: one(dressUnits, { fields: [bookingItems.unitId], references: [dressUnits.id] }),
  blocks: many(unitBlocks),
  return: one(rentalReturns),
  review: one(reviews),
}));
export const bookingStatusHistoryRelations = relations(bookingStatusHistory, ({ one }) => ({
  booking: one(bookings, { fields: [bookingStatusHistory.bookingId], references: [bookings.id] }),
  changedByUser: one(users, { fields: [bookingStatusHistory.changedBy], references: [users.id] }),
}));
export const unitBlocksRelations = relations(unitBlocks, ({ one }) => ({
  unit: one(dressUnits, { fields: [unitBlocks.unitId], references: [dressUnits.id] }),
  bookingItem: one(bookingItems, { fields: [unitBlocks.bookingItemId], references: [bookingItems.id] }),
  maintenanceRecord: one(maintenanceRecords, {
    fields: [unitBlocks.maintenanceRecordId],
    references: [maintenanceRecords.id],
  }),
}));

/* Money */
export const paymentsRelations = relations(payments, ({ one, many }) => ({
  booking: one(bookings, { fields: [payments.bookingId], references: [bookings.id] }),
  refunds: many(refunds),
}));
export const securityDepositsRelations = relations(securityDeposits, ({ one, many }) => ({
  booking: one(bookings, { fields: [securityDeposits.bookingId], references: [bookings.id] }),
  deductions: many(depositDeductions),
  refunds: many(refunds),
}));
export const depositDeductionsRelations = relations(depositDeductions, ({ one }) => ({
  deposit: one(securityDeposits, { fields: [depositDeductions.depositId], references: [securityDeposits.id] }),
  finding: one(inspectionFindings, {
    fields: [depositDeductions.inspectionFindingId],
    references: [inspectionFindings.id],
  }),
}));
export const refundsRelations = relations(refunds, ({ one }) => ({
  payment: one(payments, { fields: [refunds.paymentId], references: [payments.id] }),
  deposit: one(securityDeposits, { fields: [refunds.depositId], references: [securityDeposits.id] }),
}));

/* Returns & care */
export const rentalReturnsRelations = relations(rentalReturns, ({ one, many }) => ({
  bookingItem: one(bookingItems, { fields: [rentalReturns.bookingItemId], references: [bookingItems.id] }),
  inspections: many(dressInspections),
}));
export const dressInspectionsRelations = relations(dressInspections, ({ one, many }) => ({
  unit: one(dressUnits, { fields: [dressInspections.unitId], references: [dressUnits.id] }),
  return: one(rentalReturns, { fields: [dressInspections.returnId], references: [rentalReturns.id] }),
  findings: many(inspectionFindings),
  maintenance: many(maintenanceRecords),
}));
export const inspectionFindingsRelations = relations(inspectionFindings, ({ one }) => ({
  inspection: one(dressInspections, {
    fields: [inspectionFindings.inspectionId],
    references: [dressInspections.id],
  }),
}));
export const maintenanceRecordsRelations = relations(maintenanceRecords, ({ one, many }) => ({
  unit: one(dressUnits, { fields: [maintenanceRecords.unitId], references: [dressUnits.id] }),
  inspection: one(dressInspections, {
    fields: [maintenanceRecords.inspectionId],
    references: [dressInspections.id],
  }),
  blocks: many(unitBlocks),
}));

/* Fittings */
export const fittingSlotsRelations = relations(fittingSlots, ({ many }) => ({
  appointments: many(fittingAppointments),
}));
export const fittingAppointmentsRelations = relations(fittingAppointments, ({ one }) => ({
  slot: one(fittingSlots, { fields: [fittingAppointments.slotId], references: [fittingSlots.id] }),
  customer: one(customers, { fields: [fittingAppointments.customerId], references: [customers.id] }),
  design: one(dressDesigns, { fields: [fittingAppointments.designId], references: [dressDesigns.id] }),
  unit: one(dressUnits, { fields: [fittingAppointments.unitId], references: [dressUnits.id] }),
}));

/* Content */
export const blogCategoriesRelations = relations(blogCategories, ({ many }) => ({ posts: many(blogPosts) }));
export const blogPostsRelations = relations(blogPosts, ({ one }) => ({
  category: one(blogCategories, { fields: [blogPosts.categoryId], references: [blogCategories.id] }),
  author: one(users, { fields: [blogPosts.authorId], references: [users.id] }),
}));
export const reviewsRelations = relations(reviews, ({ one, many }) => ({
  customer: one(customers, { fields: [reviews.customerId], references: [customers.id] }),
  design: one(dressDesigns, { fields: [reviews.designId], references: [dressDesigns.id] }),
  bookingItem: one(bookingItems, { fields: [reviews.bookingItemId], references: [bookingItems.id] }),
  images: many(reviewImages),
}));
export const reviewImagesRelations = relations(reviewImages, ({ one }) => ({
  review: one(reviews, { fields: [reviewImages.reviewId], references: [reviews.id] }),
}));

/* System */
export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
  customer: one(customers, { fields: [notifications.customerId], references: [customers.id] }),
  booking: one(bookings, { fields: [notifications.bookingId], references: [bookings.id] }),
}));
