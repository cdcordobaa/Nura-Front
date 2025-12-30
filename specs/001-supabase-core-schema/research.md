# Research: Supabase Core Schema (Products, Bundles, Anonymous Carts)

**Feature**: `001-supabase-core-schema`  
**Date**: 2025-12-30

This feature has no open “NEEDS CLARIFICATION” items. Research is recorded as explicit design decisions and alternatives.

## Decisions

### Decision: Anonymous cart access via RPC-only + unpredictable `short_id`

- **Decision**: Do not expose `carts`/`cart_items` via direct public table access. All cart access happens through constrained RPC functions using `short_id`.
- **Rationale**: MVP has no authentication; least-privilege access must be keyed by an unpredictable identifier (`short_id`) and avoid listing/querying internal IDs.
- **Alternatives considered**:
  - Public RLS policies on `carts` using `short_id` comparison: increases risk of accidental broader exposure and is harder to keep minimal than RPC-only.

### Decision: 6-character readable `short_id` generated in DB

- **Decision**: Generate `short_id` in Postgres using a readable alphabet without ambiguous characters and retry on collisions.
- **Rationale**: Link must be shareable by humans; DB generation ensures canonical uniqueness and removes client responsibility.
- **Alternatives considered**:
  - Client-generated IDs: increases drift risk and complicates uniqueness guarantees.
  - Longer IDs: more secure, less shareable; can be revisited if abuse becomes real.

### Decision: Live pricing via `get_cart_public` join at read time

- **Decision**: Cart totals and unit prices are computed by joining to `products`/`bundles` at query time.
- **Rationale**: Constitution Article II requires current DB prices; storing cart prices would create staleness.
- **Alternatives considered**:
  - Persisting a snapshot price per cart item: violates live pricing gate.

### Decision: Bundle composition table is informational only

- **Decision**: Keep `bundle_products` to show “qué incluye”, but bundle price remains fixed and independent.
- **Rationale**: Future-proofing without blocking the “bundle as single priced item” rule (Article III).
- **Alternatives considered**:
  - Dynamic pricing derived from component sum: explicitly disallowed by constitution.


