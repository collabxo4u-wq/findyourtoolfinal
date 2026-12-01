# Security Specification — Find Your Tool

## 1. Data Invariants
1. **Admin-Only Catalog Mutations**: Anonymous visitors and non-admin signed-in users can read groups, products, and public store settings (`/settings/store`), but CANNOT create, update, or delete any group, product, setting, or admin record.
2. **Verified Admin Identity**: Admin status requires `request.auth != null && request.auth.token.email_verified == true` and either the bootstrapped owner email (`collabxo4u@gmail.com`) or an existing record in `/admins/{uid}`.
3. **Referential Integrity**: A `/products/{productId}` document cannot be created unless its referenced `groupId` exists in `/groups/{groupId}`.
4. **Strict PKR Pricing**: Every product must have `pricePkr` as a finite positive number (`pricePkr > 0 && pricePkr <= 10000000`).
5. **No Shadow Fields or Oversized Payloads**: Every write enforces `keys().hasAll(...) && keys().hasOnly(...)`, explicit type checks, and strict `.size()` bounds on every string and array.
6. **Temporal & Immutable Integrity**: `createdAt` and `updatedAt` must equal `request.time` on create; `createdAt` is immutable on update and `updatedAt == request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Group Creation**: Anonymous user attempts `create` on `/groups/fake-group` -> `PERMISSION_DENIED`.
2. **Non-Admin Signed-In Product Injection**: Regular signed-in user (`attacker@example.com`) attempts `create` on `/products/fake-prod` -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: User with `email: 'collabxo4u@gmail.com'` but `email_verified: false` attempts `create` on `/groups/test` -> `PERMISSION_DENIED`.
4. **Ghost Field Shadow Write on Group**: Admin sends valid group payload plus extra field `isFeaturedOfficial: true` -> `PERMISSION_DENIED`.
5. **Ghost Field Shadow Write on Product Update**: Admin updates product with `affectedKeys` including `extraHack: 1` -> `PERMISSION_DENIED`.
6. **Orphaned Product Creation**: Admin creates `/products/orphan-1` with `groupId: 'non-existent-group'` -> `PERMISSION_DENIED`.
7. **ID Poisoning Attack**: Admin attempts `create` on `/groups/` with 200-character ID or invalid characters `bad$id!` -> `PERMISSION_DENIED`.
8. **Negative / Zero PKR Price**: Admin attempts to create product with `pricePkr: -50` or `pricePkr: 0` -> `PERMISSION_DENIED`.
9. **Array Bomb on Highlights**: Admin creates product with `highlights` containing 25 items (> 12 max) -> `PERMISSION_DENIED`.
10. **Non-String Highlight Element**: Admin creates product with `highlights: [12345]` -> `PERMISSION_DENIED`.
11. **Client-Forged Timestamp**: Admin creates product with `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
12. **Self-Promotion to Admin**: Non-admin user attempts `create` on `/admins/{theirUid}` -> `PERMISSION_DENIED`.
