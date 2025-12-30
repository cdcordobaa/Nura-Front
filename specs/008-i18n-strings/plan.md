# Implementation Plan: i18n Strings (Spanish-first)

**Branch**: `008-i18n-strings` | **Date**: 2025-12-30 | **Spec**: `specs/008-i18n-strings/spec.md`
**Input**: Feature specification from `/specs/008-i18n-strings/spec.md`

## Summary

Introduce a lightweight, type-safe i18n system for UX strings:

- Default locale: `es-CO`
- Central dictionary in `src/i18n/`
- Type-safe `t(key, params?)` helper

## Technical Context

**Language/Version**: TypeScript  
**Primary Dependencies**: No new dependencies (keep bundle light)  
**Testing**: Optional; can add unit tests later for `t()` interpolation  
**Target Platform**: Web  
**Project Type**: Web app  
**Constraints**:
- Spanish-first (Article X)
- No `any` (Article VI)

## Constitution Check

- [x] **Article X**: Spanish-first UX strings
- [x] **Article VI**: type-safe keys; no `any`

## Project Structure

```text
src/
└── i18n/
    ├── messages/
    │   └── es-CO.ts
    ├── t.ts
    └── index.ts
```

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| N/A | N/A | N/A |


