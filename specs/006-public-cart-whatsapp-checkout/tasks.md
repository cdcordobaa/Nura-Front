---

description: "Tasks for public cart page + WhatsApp checkout"
---

# Tasks: Public Cart Page + WhatsApp Checkout (MVP)

**Input**: `specs/006-public-cart-whatsapp-checkout/spec.md`, `specs/006-public-cart-whatsapp-checkout/plan.md`

## Phase 1: Public cart page

- [x] T001 Implement `/cart/:shortId` route
- [x] T002 Fetch cart via `get_cart_public(shortId)` and render list + totals (COP)
- [x] T003 Handle not found + loading + retry states (Spanish)

## Phase 2: WhatsApp checkout

- [x] T010 Implement WhatsApp message builder (Spanish template)
- [x] T011 Implement `wa.me` URL generation with correct encoding
- [x] T012 Block checkout if any `is_available=false`


