---

description: "Tasks for frontend project scaffold (Vite + React + TypeScript)"
---

# Tasks: Frontend Project Scaffold

**Input**: Design documents from `/specs/002-frontend-project-scaffold/`  
**Prerequisites**: plan.md (required), spec.md (required for user stories). If validating Supabase RPC connectivity, ensure Spec `001-supabase-core-schema` is applied.

**Tests**: Optional. Include only baseline test setup as part of scaffolding.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Progress Tracking (Required)

- `tasks.md` is the canonical progress tracker for the feature.
- When a task is completed, update its checkbox to `- [x]` immediately.
- Do not mark phases/checkpoints complete unless the underlying tasks are checked off.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1)
- Include exact file paths in descriptions

## Path Conventions

- Target paths for this feature live under `src/` at repository root.

---

## Phase 1: Setup (Shared Infrastructure)

- [x] T001 Ensure project uses a typed-by-default setup (TypeScript config) in `tsconfig.json`
- [x] T002 Create environment template for Supabase keys in `.env.example`
- [x] T003 [P] Establish baseline folder structure per plan under `src/` (create `src/lib`, `src/pages`, `src/components`, etc.)

---

## Phase 2: Foundational (Blocking Prerequisites)

- [x] T004 Configure lint + format tooling (ESLint/Prettier) and scripts in `package.json`
- [x] T005 Configure test tooling baseline (Vitest + Testing Library) and setup file in `src/test/` or equivalent
- [x] T006 Configure minimal routing shell and placeholder routes in `src/pages/` (Spanish-first strings)
- [x] T007 Configure typed Supabase client wrapper in `src/lib/supabase.ts` (no auth helpers)
- [x] T007b Configure centralized UX strings (Spanish-first) using `src/i18n/` (see Spec `008-i18n-strings`)

**Checkpoint**: Foundation ready — dev server runs, routing works, and Supabase connectivity is wired (no auth).

---

## Phase 3: User Story 1 - Proyecto corre localmente y respeta estándares (Priority: P1) 🎯 MVP

**Goal**: Developer can run the app locally and verify Supabase public connectivity.

**Independent Test**: Start the dev server and trigger a public Supabase operation (e.g., call an anonymous cart RPC) without any authentication flow.

### Implementation for User Story 1

- [x] T008 [US1] Add a dev-only page/component in `src/pages/DevSupabaseCheck.tsx` to call a public RPC (e.g., create cart) and render the result
- [x] T009 [US1] Verify no auth helpers or login UI exists in codebase (Article IX gate)

**Checkpoint**: The project runs locally and can hit Supabase public endpoints.

---

## Phase 4: Standards Alignment (Architecture + Tech Stack) (BLOCKING FOR FUTURE FEATURES)

**Purpose**: Ensure the repo matches `docs/standards/*` before building more features.

- [ ] T010 Add required state management dependency (Zustand) to `package.json` (see `docs/standards/tech-stack.md`)
- [ ] T011 Add recommended server-state dependency (React Query) to `package.json` (see `docs/standards/tech-stack.md`)
- [ ] T012 Create domain store placeholders under `src/stores/` (e.g., `src/stores/useProductStore.ts`, `src/stores/useCartStore.ts`, `src/stores/useUIStore.ts`) per `docs/standards/front-architecture.md`
- [ ] T013 Add a short internal doc note in `README.md` that we follow layered architecture (Presentation → State → Service → Model → Utility) and enforce separation-of-concerns (link to `docs/standards/front-architecture.md`)


