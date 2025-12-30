# Tech Stack Standard (Nura MVP)

This document defines the **approved libraries and tooling** for this repo.

It is derived from `docs/arch/tech-stack.md`, but **adapted to our constitution**:
- **No authentication in MVP** (no auth helpers, no login UI)
- **WhatsApp checkout only** (no Stripe / payment processing libraries)
- **TypeScript-first** (no JS-only project code)
- **Mobile-first performance** (avoid heavy/unnecessary dependencies)

## Core (Required)

- **TypeScript**: project code is `.ts` / `.tsx`
- **React**: UI layer
- **Zustand**: state management (see `docs/standards/state-management.md`)
- **Supabase**: data persistence via `@supabase/supabase-js`

### Supabase client

- Use `@supabase/supabase-js`
- Use generated DB types (Supabase CLI) to keep queries typed

## Data fetching (Recommended)

Pick one approach per domain to avoid duplicate caching layers:

- **React Query (`@tanstack/react-query`)**: recommended for server-state caching (products, bundles)
- **Zustand-only**: acceptable for simple flows when caching is not needed

Rule of thumb:
- Product catalog/search: React Query
- Cart: Zustand (plus DB sync per constitution)

## Validation (Recommended)

- **Zod** for runtime validation at boundaries (Supabase responses, URL params, persisted localStorage)

If you use forms:
- **React Hook Form** + **Zod resolver**

## UI (Recommended)

- **Icons**: `lucide-react` (tree-shakeable)
- **Classnames**: `clsx`
- **Toasts/notifications**: `sonner`

## Dates (Optional)

- **date-fns** (lightweight) if you need date formatting beyond built-in APIs

## Currency (COP)

MVP default:
- Use `Intl.NumberFormat` for display (see `docs/standards/i18n-currency.md`)

Avoid heavy money-math libraries unless we truly need complex client-side calculations.

## Images (Performance-first)

MVP default:
- Use native lazy-loading (`loading="lazy"`) where possible
- Prefer WebP assets

Optional (only if needed):
- `react-lazy-load-image-component`

## Animations (Optional)

Only add if we need it and can keep performance high:
- `framer-motion`

## Explicitly NOT allowed in MVP (by constitution)

- Auth helpers/UI: `@supabase/auth-helpers-*`, `@supabase/auth-ui-*`
- Payment processing: `stripe*`, `@stripe/*`, PayPal SDKs, etc.

## Tooling (Recommended)

- **Supabase CLI**: migrations + type generation
- Use a scripted type generation step (location may vary by project structure)

## Reference

For a longer “idea library” of possible tools (some of which are not allowed in MVP), see:
- `docs/arch/tech-stack.md`


