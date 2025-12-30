# Supabase + RLS Patterns (MVP, No Auth)

This document captures recommended Supabase security patterns referenced by the constitution (Article I), in a Phase 1 world with **no authentication** (Article IX).

## Core principles

- All tables must have **RLS enabled**
- Policies should be explicit and minimal
- Public access must be constrained by **unpredictable identifiers** (e.g., cart `short_id`) and scope-limited views

## Public cart access (pattern)

Because MVP has no user accounts:
- A cart must be addressable by a short, shareable identifier (constitution mandates a 6-character readable `short_id`)
- Public reads should be limited to only what is necessary to render `/cart/{short_id}`
- Avoid exposing internal IDs unnecessarily; prefer public views/RPC that return only required fields

## Writes (pattern)

Anonymous writes are inherently risky. Recommended mitigations:
- Only allow writes via constrained RPC functions (Supabase `security definer`) where feasible
- Rate limit at the edge/app layer where possible
- Validate inputs strictly (quantities, allowed item types, allowed IDs)

## Data minimization

- Do not store PII in carts in MVP (customer details collected via WhatsApp)
- Avoid logging sensitive payloads

## Gate

No migration is “done” unless:
- RLS is enabled
- Policies are defined
- Public access is reviewed for least privilege


