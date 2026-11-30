import { sql } from "drizzle-orm";
import { check, index, pgTable, smallint, text, uuid } from "drizzle-orm/pg-core";
import { bookingItems } from "./bookings";
import { dressDesigns } from "./catalog";
import { id, instant, timestamps } from "./columns";
import { customers } from "./customers";
import { postStatus, reviewStatus } from "./enums";
import { users } from "./identity";

export const blogCategories = pgTable("blog_categories", {
  id: id(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  description: text(),
  sortOrder: smallint().notNull().default(0),
  ...timestamps,
});

export const blogPosts = pgTable(
  "blog_posts",
  {
    id: id(),
    slug: text().notNull().unique(),
    title: text().notNull(),
    excerpt: text(),
    /** Markdown. */
    body: text().notNull(),
    coverImageUrl: text(),
    coverImageAlt: text(),
    categoryId: uuid()
      .notNull()
      .references(() => blogCategories.id, { onDelete: "restrict" }),
    authorId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    status: postStatus().notNull().default("draft"),
    publishedAt: instant(),
    seoTitle: text(),
    seoDescription: text(),
    ...timestamps,
  },
  (table) => [
    index().on(table.status, table.publishedAt),
    index().on(table.categoryId),
    index().on(table.authorId),
    check("blog_posts_published_at", sql`${table.status} <> 'published' OR ${table.publishedAt} IS NOT NULL`),
  ],
);

/**
 * Customer reviews. When linked to a booking item it's a verified rental
 * review (at most one per rented dress).
 */
export const reviews = pgTable(
  "reviews",
  {
    id: id(),
    customerId: uuid()
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    designId: uuid().references(() => dressDesigns.id, { onDelete: "set null" }),
    bookingItemId: uuid()
      .unique()
      .references(() => bookingItems.id, { onDelete: "set null" }),
    rating: smallint().notNull(),
    title: text(),
    body: text().notNull(),
    /** How the reviewer is shown publicly, e.g. "Mika, Taguig". */
    displayName: text().notNull(),
    status: reviewStatus().notNull().default("pending"),
    moderatedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    publishedAt: instant(),
    sortOrder: smallint().notNull().default(0),
    ...timestamps,
  },
  (table) => [
    index().on(table.status, table.sortOrder),
    index().on(table.designId, table.status),
    index().on(table.customerId),
    check("reviews_rating_range", sql`${table.rating} BETWEEN 1 AND 5`),
    check("reviews_published_at", sql`${table.status} <> 'published' OR ${table.publishedAt} IS NOT NULL`),
  ],
);

export const reviewImages = pgTable(
  "review_images",
  {
    id: id(),
    reviewId: uuid()
      .notNull()
      .references(() => reviews.id, { onDelete: "cascade" }),
    url: text().notNull(),
    alt: text().notNull(),
    position: smallint().notNull().default(0),
    ...timestamps,
  },
  (table) => [index().on(table.reviewId, table.position)],
);
