# Implementation Plan: Frontend Project Scaffold

**Branch**: `002-frontend-project-scaffold` | **Date**: 2025-12-30 | **Spec**: `specs/002-frontend-project-scaffold/spec.md`
**Input**: Feature specification from `/specs/002-frontend-project-scaffold/spec.md`

## Summary

Scaffold the frontend project foundation to unblock implementation, while enforcing:

- No authentication in MVP
- Typed Supabase access
- A minimal routing shell
- Baseline lint/format/test tooling

This scaffold MUST align with the repo standards:
- `docs/standards/front-architecture.md`
- `docs/standards/separation-of-concerns.md`
- `docs/standards/tech-stack.md`

## Technical Context

**Language/Version**: TypeScript (version per repo toolchain)  
**Primary Dependencies**: React, Router, Supabase client library, Zustand (later specs), React Query (later specs), Zod (recommended)  
**Storage**: Supabase (see `specs/001-supabase-core-schema/`)  
**Testing**: Vitest + React Testing Library (per `docs/standards/testing-strategy.md`)  
**Target Platform**: Mobile-first web  
**Project Type**: Web app (frontend)  
**Performance Goals**: Keep baseline bundle light; validate with Lighthouse mobile ≥ 90 before deploy (Article IV; later)  
**Constraints**:
- No auth in MVP (Article IX)
- Type safety (Article VI)
- Spanish-first UI strings (Article X)
**Scale/Scope**: MVP scaffolding only (no feature pages beyond placeholders)

## Constitution Check

*GATE: Must pass before implementation work proceeds.*

- [x] **Article VI (Type safety)**: scaffold is typed by default and forbids `any`
- [x] **Article IX (No auth)**: no auth helpers, no login flows
- [ ] **Article X (Spanish-first)**: ensure any placeholder UI strings are Spanish (implementation validation)

## Project Structure

### Documentation (this feature)

```text
specs/002-frontend-project-scaffold/
├── plan.md
├── spec.md
└── tasks.md
```

### Source Code (repository root)

Target structure for implementation (align with your Phase 1 plan):

```text
src/
├── data/
├── stores/
├── hooks/
├── components/
├── pages/
├── design/
├── utils/
└── lib/
```

**Structure Decision**: Use a web-app layout under `src/` and keep domain features isolated as they arrive in later specs.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| N/A | N/A | N/A |


