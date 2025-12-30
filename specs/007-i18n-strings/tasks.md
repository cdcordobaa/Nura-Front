---

description: "Tasks for i18n strings (Spanish-first)"
---

# Tasks: i18n Strings (Spanish-first)

**Input**: Design documents from `/specs/007-i18n-strings/`  
**Prerequisites**: plan.md (required), spec.md (required for user stories)

## Progress Tracking (Required)

- `tasks.md` is the canonical progress tracker for the feature.
- When a task is completed, update its checkbox to `- [x]` immediately.

## Phase 1: Setup (Shared Infrastructure)

- [ ] T001 Create i18n folder structure under `src/i18n/` (`messages/`, `t.ts`, `index.ts`)
- [ ] T002 Define `es-CO` message dictionary in `src/i18n/messages/es-CO.ts`

## Phase 2: Foundational (Blocking Prerequisites)

- [ ] T003 Implement type-safe key derivation and `t(key, params?)` in `src/i18n/t.ts` (no `any`)
- [ ] T004 Add minimal interpolation support (e.g., `{nombre}`) in `src/i18n/t.ts`

**Checkpoint**: Strings can be referenced as `t("...")` with compile-time key safety.

## Phase 3: User Story 1 - Usar strings centralizadas en español (Priority: P1) 🎯 MVP

**Goal**: Developers can import and use centralized strings instead of hardcoding.

**Independent Test**: Change a message in the dictionary and see it reflected wherever used.

- [ ] T005 [US1] Export `t()` from `src/i18n/index.ts`
- [ ] T006 [US1] Add at least one “common” key (e.g., `common.loading`) and verify it resolves correctly


