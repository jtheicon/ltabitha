import { pgEnum } from "drizzle-orm/pg-core";

/* Accounts */
export const userStatus = pgEnum("user_status", ["invited", "active", "disabled"]);

/* Customers */
export const contactType = pgEnum("contact_type", ["mobile", "email", "facebook", "instagram", "viber", "other"]);

/* Catalogue & inventory */
export const designStatus = pgEnum("design_status", ["draft", "active", "archived"]);
export const imageKind = pgEnum("image_kind", ["main", "detail", "back", "lookbook"]);
export const unitStatus = pgEnum("unit_status", ["in_service", "retired", "lost"]);
export const unitCondition = pgEnum("unit_condition", ["new", "excellent", "good", "fair"]);
export const blockReason = pgEnum("block_reason", ["booking", "buffer", "maintenance", "hold"]);

/* Bookings */
export const bookingStatus = pgEnum("booking_status", [
  "pending",
  "confirmed",
  "paid",
  "picked_up",
  "returned",
  "completed",
  "cancelled",
  "rejected",
]);
export const fulfillmentMethod = pgEnum("fulfillment_method", ["lalamove", "studio_pickup"]);

/* Money */
export const paymentMethod = pgEnum("payment_method", ["gcash", "maya", "bank_transfer", "cash", "online_gateway"]);
export const paymentPurpose = pgEnum("payment_purpose", ["rental", "deposit", "extension", "late_fee", "damage_fee"]);
export const paymentStatus = pgEnum("payment_status", ["pending", "verified", "rejected"]);
export const depositStatus = pgEnum("deposit_status", [
  "pending",
  "held",
  "partially_refunded",
  "refunded",
  "forfeited",
]);
export const refundStatus = pgEnum("refund_status", ["pending", "completed", "failed"]);

/* Returns & care */
export const returnMethod = pgEnum("return_method", ["lalamove", "in_person"]);
export const inspectionKind = pgEnum("inspection_kind", ["post_return", "pre_rental", "routine"]);
export const inspectionOutcome = pgEnum("inspection_outcome", ["pass", "needs_cleaning", "needs_repair", "retire"]);
export const findingType = pgEnum("finding_type", ["stain", "tear", "missing_item", "odor", "alteration", "other"]);
export const findingSeverity = pgEnum("finding_severity", ["minor", "moderate", "major"]);
export const maintenanceType = pgEnum("maintenance_type", ["cleaning", "dry_cleaning", "repair", "alteration"]);
export const maintenanceStatus = pgEnum("maintenance_status", ["scheduled", "in_progress", "completed", "cancelled"]);

/* Fittings */
export const fittingStatus = pgEnum("fitting_status", ["requested", "confirmed", "completed", "cancelled", "no_show"]);

/* Content */
export const postStatus = pgEnum("post_status", ["draft", "published", "archived"]);
export const reviewStatus = pgEnum("review_status", ["pending", "published", "hidden"]);

/* System */
export const notificationChannel = pgEnum("notification_channel", ["in_app", "email", "sms"]);
export const notificationStatus = pgEnum("notification_status", ["queued", "sent", "failed", "read"]);
