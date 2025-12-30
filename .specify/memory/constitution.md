# Constitution (Source of Truth)

The **source of truth** for this repository’s constitutional rules is:

- `speckit.constitution`

This file exists to support SpecKit conventions that look for a constitution under `.specify/memory/`.

## Non-negotiables (summary)

For full details and validation gates, read `speckit.constitution`. Highlights:

- **Article I**: Database-first (Supabase) — migrations + RLS before implementation
- **Article II**: Cart live pricing — totals derive from current DB prices
- **Article III**: Bundles are single priced cart items (fixed bundle price)
- **Article IV**: Mobile-first performance (Lighthouse mobile ≥ 90)
- **Article V**: WhatsApp checkout only (`wa.me`)
- **Article VI**: Type safety first (no `any`; DB types match schema)
- **Article VII**: Zustand + local persistence + Supabase sync
- **Article VIII**: Design system adherence
- **Article IX**: No authentication in MVP
- **Article X**: Spanish-first UX (Colombian Spanish) + COP formatting

