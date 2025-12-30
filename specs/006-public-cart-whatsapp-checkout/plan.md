# Implementation Plan: Public Cart Page + WhatsApp Checkout (MVP)

**Branch**: `006-public-cart-whatsapp-checkout` | **Date**: 2025-12-30 | **Spec**: `specs/006-public-cart-whatsapp-checkout/spec.md`

## Summary

Ship the public cart view and WhatsApp-only checkout:

- `/cart/{short_id}` renders server state from Supabase (RPC)
- “Finalizar por WhatsApp” generates `wa.me` URL with Colombian Spanish message + cart link

## Constitution Check

- [x] **Article V**: WhatsApp-only (no forms)
- [x] **Article X**: Spanish-first message
- [x] **Article II**: live pricing via RPC


