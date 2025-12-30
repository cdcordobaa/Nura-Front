# Language + Currency Standard (Colombia)

This document defines language, tone, and formatting requirements referenced by the constitution (Article X).

## Language

- All user-facing UI strings must be **Colombian Spanish**
- Avoid English terms except brand names and unavoidable technical terms
- Tone: clear, friendly, conversational (not overly formal)

## Currency (COP)

Guidelines:
- Display amounts in **COP**
- Prefer no decimals for COP in UI
- Use locale-aware formatting (es-CO)

Example (frontend):
- `Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 })`

## Dates & Numbers

- Prefer Spanish/Colombian conventions (e.g., `es-CO`)
- Avoid ambiguous date formats when possible (use month names in Spanish for user-visible dates)

## Legal / Disclaimers

If legal disclaimers are required for supplements, they must be included in Spanish and be easy to find in relevant flows (product pages, checkout messaging).

## Gate

- No English user-facing UI strings
- COP formatting is consistent across the app


