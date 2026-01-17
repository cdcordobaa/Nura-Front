# Nura Frontend - Project Explanation

## 📋 Overview

**Nura Frontend** is an e-commerce platform for natural supplements built as an MVP (Minimum Viable Product). It's a modern React-based web application designed for the Colombian market.

### Key Characteristics
- **Target Market**: Colombian customers (Spanish-first UI)
- **Product Focus**: Natural supplements e-commerce
- **Stage**: MVP - focused on core functionality
- **No Authentication**: Simplified checkout via WhatsApp (no login required)

---

## 🏗️ Technical Architecture

### Tech Stack

| Category | Technology | Purpose |
|----------|-----------|---------|
| **Framework** | React 18 + TypeScript | UI development with type safety |
| **Build Tool** | Vite | Fast development and optimized builds |
| **Routing** | React Router | Client-side navigation |
| **Backend** | Supabase | Database, storage, and backend services |
| **State Management** | Zustand | Client-side state (required) |
| **Server State** | React Query | API caching and data fetching |
| **Styling** | Tailwind CSS | Utility-first CSS framework |
| **UI Components** | shadcn/ui | Accessible component primitives |
| **Notifications** | Sonner | Toast notifications |
| **Icons** | Lucide React | Icon library |
| **Testing** | Vitest + Testing Library | Unit and integration tests |
| **Code Quality** | ESLint + Prettier | Linting and formatting |

### Architecture Principles

The project follows a **layered architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │
│    (Pages + Components)                 │
│    - Orchestrates UI                    │
│    - Calls store actions                │
│    - NO business logic                  │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│          State Layer                    │
│    (Zustand Stores)                     │
│    - UI-facing state                    │
│    - Actions + selectors                │
│    - Optimistic updates                 │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Service Layer                   │
│    (Supabase/API)                       │
│    - Database queries                   │
│    - External integrations              │
│    - WhatsApp link generation           │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│          Model Layer                    │
│    (Data Mapping + Business Rules)      │
│    - Raw data ↔ UI models              │
│    - Business validation                │
│    - Domain logic                       │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Utility Layer                   │
│    (Pure Helpers)                       │
│    - Format currency (COP)              │
│    - ID generation                      │
│    - Pure functions                     │
└─────────────────────────────────────────┘
```

### Store Connection Rule

- **Default**: Only **Organisms** (components in `src/components/features/`) connect to Zustand stores
- **Exception**: Molecules may connect for performance, but must be documented and minimal

---

## 📁 Project Structure

```
Nura-Front/
├── src/
│   ├── components/        # React components
│   │   ├── ui/           # Primitive components (shadcn/ui)
│   │   ├── atoms/        # Small, reusable components
│   │   ├── molecules/    # Composite components
│   │   └── features/     # Feature-specific organisms
│   ├── pages/            # Route pages (thin, orchestration only)
│   ├── lib/              # Third-party clients (Supabase config)
│   ├── stores/           # Zustand state stores
│   ├── hooks/            # Custom React hooks
│   ├── services/         # API/Supabase service calls
│   ├── models/           # Data transformers and business rules
│   ├── utils/            # Pure utility functions
│   ├── styles/           # Global CSS styles
│   ├── test/             # Test configuration
│   ├── i18n/             # Internationalization (Spanish)
│   └── types/            # TypeScript type definitions
├── docs/                 # Documentation
├── specs/                # Feature specifications
├── supabase/             # Supabase migrations and config
├── dist/                 # Production build output
└── node_modules/         # Dependencies

```

---

## 🔑 Key Features & Concepts

### 1. **No Authentication MVP**
- Users can browse and add to cart without logging in
- Checkout happens via WhatsApp link
- Simplified user experience for MVP phase

### 2. **Supabase Integration**
- Backend-as-a-Service (BaaS)
- PostgreSQL database
- Real-time capabilities
- Row-level security (RLS)

### 3. **Spanish-First UX**
- All user-facing text in Colombian Spanish
- Currency formatted as COP (Colombian Peso)
- Localized date/time formats

### 4. **Performance Requirements**
- Mobile Lighthouse score ≥ 90 (required gate)
- Mobile-first design (375px baseline)
- Optimized for Colombian internet speeds

### 5. **Type Safety**
- TypeScript throughout
- No `any` types at boundaries
- Generated types from Supabase schema

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Supabase project (already configured in `.env`)

### Installation & Running

1. **Dependencies are already installed** ✅
   ```bash
   # If needed: npm install
   ```

2. **Environment variables are configured** ✅
   - `.env` file exists with Supabase credentials
   - WhatsApp number configured

3. **Start development server**:
   ```bash
   npm run dev
   ```
   - Opens at `http://localhost:5173`
   - Hot module replacement enabled

4. **Verify Supabase connectivity** (optional):
   - Navigate to `http://localhost:5173/dev/supabase-check`
   - Click "Test Create Cart"
   - Should see a 6-character `short_id`

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (Vite) |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint checks |
| `npm run format` | Check code formatting |
| `npm run format:write` | Auto-format code with Prettier |
| `npm run test` | Run all tests once |
| `npm run test:watch` | Run tests in watch mode |

---

## 🧪 Architecture Compliance Checks

Quick validation commands (should return **no matches**):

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

---

## 🎯 Development Workflow

### Adding New Features

1. **Check specs/** - Review feature specifications
2. **Create/update models** - Define data structures
3. **Create services** - Implement API calls
4. **Create/update stores** - Add state management
5. **Create components** - Build UI (atoms → molecules → organisms)
6. **Create pages** - Orchestrate components
7. **Test** - Write unit/integration tests
8. **Verify compliance** - Run architecture checks

### Code Quality Gates

Before committing:
- ✅ ESLint passes: `npm run lint`
- ✅ Prettier formatted: `npm run format`
- ✅ Tests pass: `npm run test`
- ✅ Architecture checks pass (see above)

Before deploying:
- ✅ Production build succeeds: `npm run build`
- ✅ Mobile Lighthouse ≥ 90
- ✅ Manual testing on 375px viewport

---

## 🔐 Environment Variables

Current configuration (`.env`):

```env
VITE_SUPABASE_URL=https://wpyaaznrxtareiebohkw.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_fJBPvR-n8ol8dkb8bZ35hw_3GFq3Fxr
VITE_WHATSAPP_NUMBER=573196701462
VITE_DEV_MODE=false
```

---

## 📚 Important Documentation

- `docs/standards/front-architecture.md` - Architecture guidelines
- `docs/standards/separation-of-concerns.md` - Layer responsibilities
- `docs/standards/i18n-currency.md` - Internationalization guide
- `docs/standards/performance.md` - Performance requirements
- `specs/` - Feature specifications and requirements

---

## 🎨 UI Component System

### shadcn/ui Integration

This project uses shadcn/ui for accessible, customizable components:

```bash
# Add new components
npx shadcn@latest add button card badge
```

Components are generated into `src/components/ui/` and can be customized.

---

## 🗄️ Database Types

Generate TypeScript types from Supabase schema:

```bash
# With local Supabase
supabase start
supabase gen types typescript --local > src/types/database.ts
```

---

## 🛣️ Roadmap

Upcoming features (see `specs/`):

- **Spec 003**: Product Catalog
- **Spec 004**: Foundation Reconciliation (standards alignment)
- **Spec 005**: Cart MVP Sync
- **Spec 006**: Public Cart + WhatsApp Checkout

---

## 🐛 Debugging Tips

1. **Supabase connection issues**:
   - Check `.env` variables
   - Visit `/dev/supabase-check` route
   - Verify Supabase project is active

2. **Build errors**:
   - Clear cache: `rm -rf node_modules dist`
   - Reinstall: `npm install`
   - Check TypeScript errors: `npm run build`

3. **State issues**:
   - Use React DevTools
   - Check Zustand store with DevTools extension
   - Verify store actions are being called

---

## 📊 Project Status

- ✅ Initial setup complete
- ✅ Dependencies installed
- ✅ Environment configured
- ✅ Supabase connected
- 🚧 MVP features in development
- 📋 Product catalog (planned)
- 📋 Cart sync (planned)
- 📋 WhatsApp checkout (planned)

---

## 🤝 Contributing Guidelines

1. Follow the layered architecture
2. Keep pages thin (orchestration only)
3. No business logic in presentation layer
4. Use TypeScript (no `any` at boundaries)
5. Spanish-first for user-facing text
6. Write tests for new features
7. Run compliance checks before committing
8. Maintain Lighthouse score ≥ 90

---

## 📞 Support & Resources

- **Supabase Docs**: https://supabase.com/docs
- **React Docs**: https://react.dev
- **Vite Docs**: https://vitejs.dev
- **Tailwind CSS**: https://tailwindcss.com
- **shadcn/ui**: https://ui.shadcn.com

---

**Last Updated**: January 2026
**Version**: 1.0.0 (MVP)
