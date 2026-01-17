# Nura Frontend

Frontend for the natural supplements e-commerce platform (MVP).

## Tech Stack

- **React 18** + **TypeScript**
- **Vite** (build tool)
- **React Router** (routing)
- **Supabase** (backend/database)
- **Zustand** (client state management - required)
- **React Query** (server state caching - recommended for catalog)
- **Tailwind CSS** (presentation styling)
- **sonner** (toasts)
- **clsx** (conditional classnames)
- **lucide-react** (icons)
- **Vitest** + **Testing Library** (testing)
- **ESLint** + **Prettier** (linting/formatting)

## Prerequisites

- Node.js 18+ and npm
- Supabase project configured (see `specs/001-supabase-core-schema/`)

## Initial Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your Supabase credentials:
   ```
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-publishable-key-here
   ```
   
   Note: We use publishable keys (modern) instead of legacy anon keys.

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Verify Supabase connectivity (dev only):**
   - Navigate to `http://localhost:5173/dev/supabase-check`
   - Click "Test Create Cart"
   - You should see a 6-character `short_id`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Check formatting with Prettier
- `npm run format:write` - Format code with Prettier
- `npm run test` - Run tests
- `npm run test:watch` - Run tests in watch mode

## Architecture Compliance Checks (grep-based)

These are quick “gates” aligned with `specs/009-tech-stack-adoption-arch-alignment/`.
All commands should return **no matches**.

```bash
# No alert() in user flows (use sonner toasts)
rg "\\balert\\s*\\(" src

# Pages stay thin: no direct Supabase usage
rg "\\bsupabase\\." src/pages

# Pages stay thin: no direct getState() usage
rg "use\\w+Store\\.getState\\s*\\(" src/pages

# UI primitives mount once: single Toaster
rg "\\bToaster\\b" src
```

## Generated Assets Workflows

### Supabase DB types (TypeScript)

```bash
# Local supabase (preferred when available)
supabase start
supabase gen types typescript --local > src/types/database.ts
```

### shadcn/ui (optional generator)

This repo targets generated primitives under `src/components/ui/*` (see `components.json`).

```bash
npx shadcn@latest add button card badge
```

## Project Structure

```
src/
├── components/     # React components (atoms, molecules, features)
├── pages/          # Pages/routes
├── lib/            # Clients/configuration (Supabase, etc.)
├── stores/         # Zustand stores (future)
├── hooks/          # Custom hooks
├── services/       # API/Supabase calls
├── models/         # Data transformers
├── utils/          # Pure utilities
├── styles/         # Global styles
├── test/           # Test configuration
├── i18n/           # Internationalization
└── types/          # TypeScript types (database types)
```

## Layer Rules

This project follows a **layered architecture** to maintain separation of concerns:

- **Presentation** (pages + components): Orchestrates UI and calls store actions. Avoid business logic.
- **State** (Zustand stores): Holds UI-facing state, exposes actions + selectors, handles optimistic updates + sync.
- **Service** (Supabase/API integrations): Talks to Supabase (queries/RPC), WhatsApp link generation, etc.
- **Model** (data mapping + business rules): Maps raw data ↔ UI models; contains business rules (but not UI concerns).
- **Utility** (pure helpers): Pure helpers (format COP, `short_id` generation, invariant checks).

### Store Connection Rule

- **Default**: Only **Organisms** (components in `src/components/features/`) connect to Zustand stores.
- **Exception**: If a Molecule connects to a store for performance, it must be documented in the component and kept minimal (no side effects).

### Separation of Concerns

- **Presentation MUST NOT**: fetch directly from Supabase or implement business rules (stock checks, totals, validation).
- **Business logic** lives in headless hooks; data access in services; mapping in models.

For detailed architecture guidance, see:
- [`docs/standards/front-architecture.md`](docs/standards/front-architecture.md)
- [`docs/standards/separation-of-concerns.md`](docs/standards/separation-of-concerns.md)

## Conventions

- **TypeScript-first**: No `.js` files in project code
- **No authentication**: MVP does not include login/signup (Article IX)
- **Type-safe**: No `any` in boundaries (Article VI)
- **Spanish-first UX**: All user-facing UI strings must be Colombian Spanish (Article X). See [`docs/standards/i18n-currency.md`](docs/standards/i18n-currency.md)

## Performance Gate

Before deployment, ensure:

- **Mobile Lighthouse**: ≥ 90 (target) — **Required gate per Article IV**
- **Mobile baseline**: Verify key flows on 375px viewport
- **How to verify**: 
  1. Build production bundle: `npm run build`
  2. Preview locally: `npm run preview`
  3. Open Chrome DevTools → Lighthouse → Mobile → Run audit
  4. Verify score ≥ 90 before merging/deploying
- Reference: [`docs/standards/performance.md`](docs/standards/performance.md)

**Note**: This is a manual gate (T080 from spec 009). Record evidence (score + date) in PR notes.

## Next Steps

See `specs/` for upcoming features:
- Spec 003: Product Catalog
- Spec 004: Foundation Reconciliation (standards alignment)
- Spec 005: Cart MVP Sync
- Spec 006: Public Cart + WhatsApp Checkout

