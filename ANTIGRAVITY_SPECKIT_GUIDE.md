# Spec Kit Manual Workflow for Antigravity

**Purpose**: Manual Spec Kit workflow (native support not available)  
**Project**: Nura-Front | **Last Updated**: 2025-12-29

---

## Quick Commands

| User Request | Actions |
|-------------|---------|
| "Create a spec for [feature]" | 1. Read `speckit.constitution`<br>2. Find next number: `ls -1 specs/ \| grep -E '^[0-9]{3}-' \| tail -1`<br>3. Create `specs/[###]-[name]/spec.md` using `.specify/templates/spec-template.md`<br>4. Validate constitution (all 10 articles)<br>5. Report completion |
| "Create a plan" | 1. Read `specs/[feature]/spec.md`<br>2. Read `docs/standards/tech-stack.md`<br>3. Create `plan.md` using `.specify/templates/plan-template.md`<br>4. Create `data-model.md` if DB involved |
| "Create tasks" | 1. Read `plan.md` and `spec.md`<br>2. Create `tasks.md` using `.specify/templates/tasks-template.md`<br>3. Break into ordered tasks, mark `[P]` for parallel |
| "Implement" | 1. Read `tasks.md`<br>2. Read `speckit.constitution` (ALWAYS FIRST)<br>3. Execute tasks, mark `- [X]` in tasks.md<br>4. Report progress, stop on errors |

---

## Constitution Check (MANDATORY - DO FIRST)

Before ANY feature work, validate against `speckit.constitution`:

- [ ] **I**: Database-first (Schema before code, RLS policies)
- [ ] **II**: Cart live pricing (Backend prices always, never stale)
- [ ] **III**: Bundles as single items (Fixed price, one cart line)
- [ ] **IV**: Mobile-first performance (Lighthouse ≥90, 3G optimized)
- [ ] **V**: WhatsApp checkout only (No in-app payment forms)
- [ ] **VI**: TypeScript types (No `any` types)
- [ ] **VII**: Zustand + Supabase sync (State management)
- [ ] **VIII**: Design system (Galactic mushroom aesthetic)
- [ ] **IX**: No auth in MVP (Anonymous users only)
- [ ] **X**: Spanish-first content (Colombian Spanish for UI)

**If violation**: STOP, report article, explain why, suggest fix, wait for confirmation.

---

## Project Structure

```
Nura-Front/
├── speckit.constitution          # READ FIRST - Immutable principles
├── docs/
│   ├── standards/*.md           # Reference when planning
│   └── arch/*.md                 # Reference when implementing
├── specs/[###]-[name]/           # Feature directories
│   ├── spec.md                   # Required
│   ├── plan.md                   # Required
│   ├── tasks.md                  # Required
│   ├── data-model.md            # If DB involved
│   └── research.md               # Optional
└── .specify/                     # YOU HAVE FULL ACCESS
    ├── templates/               # READ - Use as starting points
    ├── scripts/bash/            # EXECUTE or READ to understand
    └── memory/                  # READ - Reference materials
```

---

## .specify/ Directory Access

**You have full visibility and access to `.specify/`:**

| Directory | Contents | Usage |
|-----------|----------|-------|
| `templates/` | `spec-template.md`, `plan-template.md`, `tasks-template.md`, `checklist-template.md`, `agent-file-template.md` | Read to understand structure, use as starting points |
| `scripts/bash/` | `create-new-feature.sh`, `setup-plan.sh`, `update-agent-context.sh`, `check-prerequisites.sh`, `common.sh` | Execute directly OR read to understand logic and replicate manually |
| `memory/` | `constitution.md`, `migration-conventions.md` | Read for project conventions and patterns |

---

## Workflow Phases

### Phase 1: Specify
- Read `speckit.constitution` → validate compliance
- Find next feature number → create `specs/[###]-[name]/`
- Read `.specify/templates/spec-template.md`
- Create `spec.md`: User Scenarios, Requirements, Success Criteria
- **Rules**: WHAT/WHY not HOW, max 3 [NEEDS CLARIFICATION], testable requirements

### Phase 2: Plan
- Read `spec.md` and `docs/standards/tech-stack.md`
- Read `.specify/templates/plan-template.md`
- Create `plan.md`: Tech stack, architecture, file structure
- Create `data-model.md` if DB: Schema, types, RLS policies
- Create `research.md` if needed: Technical decisions

### Phase 3: Tasks
- Read `plan.md` and `spec.md`
- Read `.specify/templates/tasks-template.md`
- Create `tasks.md`: Break into specific tasks, mark dependencies, mark `[P]` for parallel
- **Format**: `- [ ] T001 [US1] Description` or `- [ ] T002 [P] [US2] Parallel task`

### Phase 4: Implement
- Read `tasks.md`, `plan.md`, `speckit.constitution` (ALWAYS FIRST)
- Execute tasks in order, respect dependencies
- Mark complete: `- [ ]` → `- [X]` in tasks.md
- Report progress, stop on errors

---

## File Locations

| Type | Location | Purpose |
|------|----------|---------|
| **Constitution** | `speckit.constitution` | Immutable principles (READ FIRST) |
| **Standards** | `docs/standards/*.md` | Living documents (reference when planning) |
| **Architecture** | `docs/arch/*.md` | Technical architecture (reference when implementing) |
| **Templates** | `.specify/templates/*.md` | File structure templates |
| **Scripts** | `.specify/scripts/bash/*.sh` | Automation helpers |
| **Memory** | `.specify/memory/*.md` | Reference materials |

---

## Common Operations

### Find Current Feature
```bash
echo $SPECIFY_FEATURE              # Method 1: Environment variable
git branch --show-current          # Method 2: Git branch
ls -1 specs/ | grep -E '^[0-9]{3}-' | sort -r | head -1  # Method 3: Latest directory
```

### Create Feature Directory
```bash
HIGHEST=$(ls -1 specs/ | grep -E '^[0-9]{3}-' | sed 's/^\([0-9]\{3\}\).*/\1/' | sort -n | tail -1)
NEXT=$((HIGHEST + 1))
NEXT_PADDED=$(printf "%03d" $NEXT)
mkdir -p "specs/${NEXT_PADDED}-feature-name"
```

### Read Templates
```bash
cat .specify/templates/spec-template.md
cat .specify/templates/plan-template.md
cat .specify/templates/tasks-template.md
```

### Mark Task Complete
In `tasks.md`: Change `- [ ] T001` to `- [X] T001`

---

## Constitution Articles Summary

1. **I**: Database-First - Schema before code, RLS required
2. **II**: Cart Live Pricing - Backend prices always current
3. **III**: Bundle as Single Item - Fixed price, one cart line
4. **IV**: Mobile-First Performance - Lighthouse ≥90, 3G optimized
5. **V**: WhatsApp Checkout Only - No in-app payment forms
6. **VI**: Type Safety First - TypeScript everywhere, no `any`
7. **VII**: State Management - Zustand + Supabase sync
8. **VIII**: Design System - Galactic mushroom aesthetic
9. **IX**: No Auth in MVP - Anonymous users only
10. **X**: Spanish-First Content - Colombian Spanish for UI

---

## Standards Reference

Always reference when planning/implementing:
- `docs/standards/design-system.md` - Visual design tokens
- `docs/standards/front-architecture.md` - Frontend architecture
- `docs/standards/tech-stack.md` - Technology choices
- `docs/standards/state-management.md` - State patterns
- `docs/standards/testing-strategy.md` - Testing approach
- `docs/standards/performance.md` - Performance requirements
- `docs/standards/i18n-currency.md` - Localization
- `docs/standards/supabase-rls-patterns.md` - Database security

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Don't know feature | Check `$SPECIFY_FEATURE`, Git branch, or ask user |
| Feature dir missing | Check number, list `specs/`, create if needed |
| Constitution violation | STOP, report article, explain, suggest fix, wait |
| Tech stack conflict | Read `docs/standards/tech-stack.md`, use standards not spec |

---

## Best Practices

1. **Always read constitution first** - Before any feature work
2. **Validate early** - Check compliance immediately
3. **Follow templates** - Use `.specify/templates/` for consistency
4. **Reference standards** - Check `docs/standards/` for patterns
5. **Mark progress** - Update `tasks.md` as you complete tasks
6. **Test incrementally** - Validate after each phase
7. **Report clearly** - Inform user of progress and issues
8. **Stop on errors** - Don't continue if something fails
9. **Ask for clarification** - If requirements unclear
10. **Respect dependencies** - Execute tasks in correct order

---

## Notes for Antigravity

- **Manual workflow** - Spec Kit commands don't work natively yet
- **Full file access** - You can read/execute all `.specify/` files
- **Always validate constitution** - Non-negotiable
- **Reference standards** - They contain implementation details
- **Read templates** - Use `.specify/templates/` as starting points
- **Update tasks.md** - Mark progress as you work
- **Report clearly** - Keep user informed

---

**End of Guide** - Reference this when working with Spec Kit in Antigravity.
