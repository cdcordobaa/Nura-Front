# Implementation Plan: Foundation Reconciliation (Standards Alignment)

**Branch**: `004-foundation-reconciliation` | **Date**: 2025-12-30 | **Spec**: `specs/004-foundation-reconciliation/spec.md`  
**Input**: Feature specification from `/specs/004-foundation-reconciliation/spec.md`

## Summary

Create a standards-alignment gate between Spec 003 (catalog) and Spec 005 (cart):

- Ensure dependencies match `docs/standards/tech-stack.md`
- Ensure folder structure matches `docs/standards/front-architecture.md`
- Ensure specs/tasks enforce separation-of-concerns and layering rules

## Phase 1 Execution Result (Docs-only)

Phase 1 has been executed by extracting the repo’s non-negotiables into:

- `specs/004-foundation-reconciliation/spec.md` → **Standards Snapshot (Executed)**

This snapshot is now the canonical summary used to drive the remaining reconciliation tasks (dependencies, folders, and enforcement).

## Technical Context

**Language/Version**: TypeScript + React (Vite)  
**Primary Dependencies** (standards):
- Zustand (required for client state)
- React Query (recommended for server state in catalog)
- Supabase client with generated DB types
**Target Platform**: Mobile-first web  
**Project Type**: Web app  
**Constraints**:
- No auth (Article IX)
- Spanish-first UX (Article X)
- No `any` (Article VI)

## Constitution Check

- [x] **Article VI**: enforce type safety in specs/tasks
- [x] **Article VII**: enforce Zustand + persistence + sync patterns (cart later, but dependency exists here)
- [x] **Article X**: enforce Spanish-first UX strings via i18n

## Project Structure

### Documentation (this feature)

```text
specs/004-foundation-reconciliation/
├── plan.md
├── spec.md
└── tasks.md
```

### Source Code (repository root)

Required layer directories (per `docs/standards/front-architecture.md`):

```text
src/
├── pages/
├── components/
├── stores/
├── services/
├── models/
└── utils/
```

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| N/A | N/A | N/A |


