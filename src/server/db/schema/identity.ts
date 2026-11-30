import { sql } from "drizzle-orm";
import { index, pgTable, primaryKey, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { id, instant, timestamps } from "./columns";
import { userStatus } from "./enums";

/**
 * Login accounts for everyone: customers and staff.
 * A user with one or more roles is an admin account; a user linked from
 * `customers.user_id` is a customer account. One person can be both.
 */
export const users = pgTable(
  "users",
  {
    id: id(),
    email: text().notNull(),
    /** scrypt hash (see src/server/lib/password.ts). Null for invited / passwordless accounts. */
    passwordHash: text(),
    displayName: text().notNull(),
    status: userStatus().notNull().default("active"),
    emailVerifiedAt: instant(),
    lastLoginAt: instant(),
    ...timestamps,
  },
  (table) => [uniqueIndex("users_email_lower_unique").on(sql`lower(${table.email})`)],
);

/** Staff roles, e.g. owner, manager, staff, editor. */
export const roles = pgTable("roles", {
  id: id(),
  key: text().notNull().unique(),
  name: text().notNull(),
  description: text(),
  ...timestamps,
});

/** Fine-grained permissions, e.g. "bookings.manage". */
export const permissions = pgTable("permissions", {
  id: id(),
  key: text().notNull().unique(),
  description: text().notNull(),
});

export const rolePermissions = pgTable(
  "role_permissions",
  {
    roleId: uuid()
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    permissionId: uuid()
      .notNull()
      .references(() => permissions.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.roleId, table.permissionId] }), index().on(table.permissionId)],
);

export const userRoles = pgTable(
  "user_roles",
  {
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roleId: uuid()
      .notNull()
      .references(() => roles.id, { onDelete: "restrict" }),
    grantedAt: instant().defaultNow().notNull(),
    grantedBy: uuid().references(() => users.id, { onDelete: "set null" }),
  },
  (table) => [primaryKey({ columns: [table.userId, table.roleId] }), index().on(table.roleId)],
);
