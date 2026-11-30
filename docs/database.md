# Database

PostgreSQL, 36 tables. Schema source: `src/server/db/schema/`. Migrations: `drizzle/migrations/`.

## Conventions

| | |
|---|---|
| Primary keys | `uuid` (`gen_random_uuid()`); append-only logs use `bigserial` |
| Names | `snake_case` tables and columns, plural table names |
| Money | `integer` **centavos** (`280000` = ₱2,800.00), with `CHECK (>= 0)` or `(> 0)` |
| Calendar days | `date` (event, pickup, return due) |
| Moments | `timestamptz` (`created_at`, `paid_at`, `received_at`…) |
| Rental periods | `daterange`, half-open: `[pickup, return + 1)` |
| Measurements | `numeric(4,1)`, inches (height in cm) |
| Emails | unique on `lower(email)` |
| Deletes | `RESTRICT` for anything with financial or rental history; `CASCADE` only for owned child rows; `SET NULL` for optional links (e.g. who did something) |

**No payment card data is stored.** `payments` keeps the method, the provider's transaction reference and a private proof-of-payment file path. Card payments must go through a gateway; never add card number, expiry, CVV or cardholder columns.

## Relationships

```mermaid
erDiagram
  users ||--o{ user_roles : has
  roles ||--o{ user_roles : grants
  roles ||--o{ role_permissions : has
  permissions ||--o{ role_permissions : in
  users |o--o| customers : "account for"

  customers ||--o{ customer_addresses : has
  customers ||--o{ customer_contacts : has
  customers ||--o| customer_measurements : has

  dress_designs ||--o{ design_images : has
  dress_designs ||--o{ design_occasions : tagged
  occasions ||--o{ design_occasions : tags
  dress_designs ||--o{ dress_units : "stocked as"
  sizes ||--o{ dress_units : "size of"

  customers ||--o{ bookings : places
  customer_addresses |o--o{ bookings : "delivered to"
  occasions |o--o{ bookings : for
  bookings ||--|{ booking_items : contains
  dress_units ||--o{ booking_items : "rented as"
  bookings ||--o{ booking_status_history : logs
  dress_units ||--o{ unit_blocks : "unavailable during"
  booking_items |o--o{ unit_blocks : causes
  maintenance_records |o--o{ unit_blocks : causes

  bookings ||--o{ payments : receives
  payments ||--o{ refunds : "refunded by"
  bookings ||--o| security_deposits : requires
  security_deposits ||--o{ deposit_deductions : "reduced by"
  security_deposits |o--o{ refunds : "settled by"

  booking_items ||--o| rental_returns : "returned as"
  dress_units ||--o{ dress_inspections : inspected
  rental_returns |o--o{ dress_inspections : triggers
  dress_inspections ||--o{ inspection_findings : finds
  inspection_findings |o--o{ deposit_deductions : justifies
  dress_units ||--o{ maintenance_records : maintained
  dress_inspections |o--o{ maintenance_records : triggers

  fitting_slots ||--o{ fitting_appointments : holds
  customers ||--o{ fitting_appointments : books

  blog_categories ||--o{ blog_posts : groups
  users ||--o{ blog_posts : writes
  customers ||--o{ reviews : writes
  dress_designs |o--o{ reviews : about
  booking_items |o--o| reviews : verifies
  reviews ||--o{ review_images : has

  users |o--o{ notifications : receives
  customers |o--o{ notifications : receives
  users |o--o{ audit_logs : performs
```

### Key ideas

- **Design vs unit.** Customers browse `dress_designs`. Everything operational (bookings, availability, returns, inspections, maintenance) references a physical `dress_units` row, so two copies of a design can be rented on the same night.
- **Availability is `unit_blocks`.** A unit is unavailable for any date covered by one of its blocks. The `unit_blocks_no_overlap` EXCLUDE constraint makes overlapping blocks on the same unit impossible, so double-booking can't happen even under concurrent requests. Each block names its cause (`booking_item_id` or `maintenance_record_id`), enforced by `unit_blocks_source`.
- **Accounts.** `users` are logins. Staff are users with roles (`owner`, `manager`, `staff`, `editor`) whose permissions come from `role_permissions`. A customer account is a `customers` row with `user_id` set; guests book without one.
- **Booking amounts are snapshots.** `booking_items.rental_fee_centavos` and the booking totals are fixed at booking time. `total = subtotal + extension − discount` is enforced. The deposit is **not** part of the total; it lives in `security_deposits`.
- **Deposit lifecycle.** `security_deposits.status`: `pending → held → refunded | partially_refunded | forfeited`. The deposit payment is a `payments` row with `purpose = 'deposit'`; money kept is in `deposit_deductions` (optionally linked to the `inspection_findings` row that justified it); money returned is in `refunds`.
- **Return → inspection → maintenance.** A `rental_returns` row (one per booking item) leads to a `dress_inspections` row with `inspection_findings`; findings can create deposit deductions, and inspections can create `maintenance_records`, which block the unit via `unit_blocks`.
- **Audit log has no foreign key to the entity** (`entity_type` + `entity_id`) so the history survives deletions.

## Constraints worth knowing

| Constraint | Effect |
|---|---|
| `unit_blocks_no_overlap` | No overlapping blocks per unit |
| `unit_blocks_period_bounded` | Periods must have both ends and not be empty |
| `bookings_pickup_before_event`, `bookings_return_after_event` | The rental window must contain the event |
| `bookings_delivery_address` | Lalamove bookings need an address |
| `bookings_total_matches` | Total = subtotal + extension − discount |
| `payments_provider_reference_unique` | A GCash/Maya/bank reference can't be reused |
| `security_deposits.booking_id` unique | One deposit per booking |
| `rental_returns.booking_item_id` unique | One return per rented dress |
| `reviews.booking_item_id` unique | One verified review per rented dress |
| `customer_addresses_one_default` | One default address per customer |
| `users_email_lower_unique`, `customers_email_lower_unique` | Case-insensitive unique emails |
| `*_status` ↔ timestamp checks | e.g. a `verified` payment must have `verified_at` |

## Migrations

| File | Contents |
|---|---|
| `0000_init.sql` | All tables, enums, indexes, foreign keys, checks (generated by drizzle-kit) |
| `0001_constraints_and_reference_data.sql` | `btree_gist`, the overlap constraint, and reference data needed in every environment: sizes, occasions, roles, permissions, role→permission grants |

## Seed data (development only)

`npm run db:seed` refuses to run when `NODE_ENV=production`. It creates:

- 6 designs (the site's current collection) and 8 physical units, including two Small Ellianas and a Medium one.
- Staff logins `owner@`, `staff@`, `editor@lovetabitha.test` and a customer login `mika@example.com`, all with password `tabitha-dev-password`.
- 3 customers with addresses, contacts and a fit profile.
- 3 bookings covering the lifecycle: completed (with payment, deposit, return, inspection, stain deduction, partial refund, dry cleaning), confirmed with a pending payment, and a pending two-dress barkada request with an extension.
- Fitting slots and appointments, blog categories and posts, published reviews, notifications and audit log entries.

To start over: stop `npm run dev`, run `npm run db:reset`, then `npm run dev` again.
