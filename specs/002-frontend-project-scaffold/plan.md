# Implementation Plan: Frontend Project Scaffold (Vite + React + TypeScript)

**Branch**: `002-frontend-project-scaffold` | **Date**: 2025-12-30 | **Spec**: `specs/002-frontend-project-scaffold/spec.md`

## Summary

Scaffold the frontend project foundation per the provided plan, with constitutional corrections:

- TypeScript-first React app (Vite)
- React Router baseline
- Supabase client configured **without auth helpers**
- Tooling: lint/format/test baseline (as standards recommend)

## Technical Context

**Language**: TypeScript  
**UI**: React  
**Routing**: React Router  
**State**: Zustand (later specs)  
**Server-state**: React Query (later specs)  
**DB**: Supabase (see spec `001-supabase-core-schema`)  

## Constitution Check

- [x] **Article IX (No auth)**: do not include Supabase auth helpers in MVP
- [x] **Article VI (Type safety)**: TS-first scaffold

## Project Structure (target; to be implemented later)

Use the provided plan’s structure, but keep cart/bundles isolated by domain:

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

## Dependencies (spliced)

Allowed MVP deps include:
- `@supabase/supabase-js`
- `zustand`
- `@tanstack/react-query`
- `zod`
- `react-router-dom`

Explicitly NOT allowed in MVP:
- `@supabase/auth-helpers-*`


