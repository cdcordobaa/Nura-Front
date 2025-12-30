# Migration Conventions (Supabase)

This document defines the **canonical conventions** for database migrations in this repository, aligned with Supabase CLI standards and our DB-first workflow (Article I).

## Migration Folder Structure

### Canonical Location: `supabase/migrations/`

All **applied** SQL migrations MUST live in:

```
supabase/migrations/
  ├── YYYYMMDDHHMMSS_<descriptive_name>.sql
  └── ...
```

**Naming convention**:
- Timestamp prefix: `YYYYMMDDHHMMSS` (UTC, matches Supabase migration versioning)
- Descriptive name: snake_case, e.g., `001_supabase_core_schema`, `002_fix_pgcrypto_schema_qualification`
- Example: `20251230181700_001_supabase_core_schema.sql`

### Spec Documentation: `specs/<feature>/migrations/`

Specs MAY include migration SQL files as **documentation/source-of-truth**:

```
specs/001-supabase-core-schema/migrations/
  └── 001_supabase_core_schema.sql
```

**Purpose**: 
- Documents the migration as part of the feature spec
- Serves as reference for reviewers
- May be copied to `supabase/migrations/` when applying

**Rule**: The **canonical** version (what's actually applied) is always in `supabase/migrations/`. Spec copies are documentation only.

## Supabase-Specific Patterns

### Schema Qualification for Extensions

Supabase installs certain extensions (e.g., `pgcrypto`) in the `extensions` schema, not `public`.

**Problem**: When using `SECURITY DEFINER` functions with `set search_path = public`, unqualified calls to extension functions can fail.

**Solution**: Schema-qualify extension function calls:

```sql
-- ❌ BAD: May fail in SECURITY DEFINER context
bytes := gen_random_bytes(p_length);

-- ✅ GOOD: Explicitly qualify
bytes := extensions.gen_random_bytes(p_length);
```

**Affected functions**:
- `gen_random_bytes()` → `extensions.gen_random_bytes()`
- Other pgcrypto functions if used

### Migration Transaction Boundaries

**Always wrap migrations in transactions**:

```sql
begin;

-- ... migration SQL ...

commit;
```

This ensures atomicity: if any part fails, the entire migration rolls back.

### RLS + Privileges Pattern

Follow this order in migrations:

1. Create tables/types
2. Create indexes
3. Create triggers/functions
4. Enable RLS (`alter table ... enable row level security`)
5. Create RLS policies
6. Revoke direct table access (if RPC-only pattern)
7. Grant RPC execute permissions

Example:

```sql
-- 1-3: Tables, indexes, triggers (omitted for brevity)

-- 4: Enable RLS
alter table public.carts enable row level security;

-- 5: Policies (if needed for public read)
create policy carts_public_read on public.carts
for select to anon, authenticated using (...);

-- 6: Revoke direct access (RPC-only pattern)
revoke all on table public.carts from anon, authenticated;

-- 7: Grant RPC execute
grant execute on function public.create_cart(int) to anon, authenticated;
```

## Migration Workflow

### When Creating a New Feature Spec

1. **Write migration SQL** in `specs/<feature>/migrations/<name>.sql`
2. **Document the migration** in the spec (what tables/functions it creates)
3. **Apply migration** via Supabase MCP (or CLI) → creates canonical file in `supabase/migrations/`
4. **Verify** migration applied successfully (tables exist, RPCs work, RLS enabled)

### When Applying Migrations

**Via Supabase MCP** (preferred for agent-driven workflow):
- Agent calls `mcp_supabase-nura_apply_migration(name, query)`
- Migration is applied and tracked in Supabase migration history
- Agent should copy/verify the canonical file exists in `supabase/migrations/`

**Via Supabase CLI** (for local dev):
```bash
supabase migration new <name>
# Edit the generated file in supabase/migrations/
supabase db push
```

### Versioning

- Migrations are **immutable** once applied to production
- To fix issues, create a **new migration** (don't edit existing ones)
- Use descriptive names: `002_fix_pgcrypto_schema_qualification.sql` (not `002_fix.sql`)

## Reference

- Supabase CLI docs: https://supabase.com/docs/guides/cli/local-development#database-migrations
- This repo's constitution: `speckit.constitution` (Article I: DB-first)

