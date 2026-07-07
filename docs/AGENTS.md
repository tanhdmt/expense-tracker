

# AI Assistant Instructions for Spec-Driven Development

**Project Type:** Frontend React/Next.js Application
**Workflow:** ctprompt Spec-Driven Development (6-Stage)

---

## Quick Reference

| Your IDE | Initialize Docs | Create Spec | Create Plan | Implement | Complete & Update |
|----------|----------------|-------------|-------------|-----------|------------------|
| **Claude Code** | `/init` | `/spec` | `/plan` | `/implement` | `/complete` |
| **VS Code** | `#init` | `#spec` | `#plan` | `#implement` | `#complete` |
| **Cursor** | `@init` | `@spec` | `@plan` | `@implement` | `@complete` |

**ctprompt CLI Commands:**
```bash
ctprompt init              # Bootstrap project structure (first time only)
ctprompt new <feature>     # Create new feature directory
ctprompt complete <feature> # Complete feature and archive (run after deployment)
```

---

## Spec-Driven Development Workflow

This project follows a 6-stage workflow where specifications drive implementation:

```
Spec → Research (optional) → Architecture (optional) → Plan → Implement → Complete
```

### When to Create Specs

**Create specs for:**
- New features or UI components
- Breaking changes (component APIs, state management, routing)
- Unclear requirements needing clarification
- Performance optimizations that change user experience
- New integrations or external dependencies

**Skip specs for:**
- Bug fixes (restore intended behavior)
- Typos, formatting, comments
- Dependency updates (non-breaking)
- Tests for existing behavior
- Minor UI tweaks

---

## Workflow Stages

### Stage 1: Spec (Specification)
**Location:** `docs/changes/<feature_name>/spec.md`

Define **what** to build and **why** it's needed. Include:
- Problem statement and user needs
- UI/UX requirements (Figma link, interactions, states)
- Business logic requirements (rules, calculations, validations)
- Data requirements (APIs, state management)
- Acceptance criteria

**How to create:**
- CLI: `ctprompt new <feature_name>` (creates template)
- AI: Use `/spec` (Claude) / `#spec` (VS Code) / `@spec` (Cursor) for interactive requirement gathering

---

### Stage 2: Research (Optional)
**Location:** `docs/changes/<feature_name>/research.md`

Investigate technical unknowns, evaluate libraries, benchmark performance. Create when:
- Evaluating new libraries (chart libs, animation libs, form libs)
- Performance benchmarking (virtualization, large lists)
- Comparing approaches (state management, data fetching)
- Browser/device compatibility testing
- Understanding existing patterns in codebase

**How to create:**
- AI: Use `/research` (Claude) / `#research` (VS Code) / `@research` (Cursor)

**Skip when:** Implementation approach is clear, no technical unknowns exist.

---

### Stage 3: Architecture (Optional)
**Location:** `docs/changes/<feature_name>/architecture.md`

Define technical architecture for **UI**, **business logic**, and **data management**. Create when:
- Complex component hierarchy from Figma
- New UI patterns or design system extensions
- State management strategy needs planning
- Data flow architecture (multiple APIs, caching)
- Performance-critical implementations
- Multi-step flows (wizards, checkout)
- Real-time features (WebSocket, SSE)

**Architecture covers three areas:**
1. **UI Architecture** - Components, interactions, states, responsive design
2. **Business Logic Architecture** - Where domain rules live, validations, calculations
3. **Data Architecture** - API integration, caching, state sync

**How to create:**
- AI: Use `/architecture` (Claude) / `#architecture` (VS Code) / `@architecture` (Cursor)

**Skip when:** Implementation is straightforward, no architectural planning needed.

---

### Stage 4: Plan (Implementation Plan)
**Location:** `docs/changes/<feature_name>/plan.md`

Create detailed, step-by-step implementation plan with granular tasks (<1 hour each). All research and architecture must be complete before creating plan.

**How to create:**
- AI: Use `/plan` (Claude) / `#plan` (VS Code) / `@plan` (Cursor)

**Prerequisites Check:**
- [ ] Spec exists and is complete
- [ ] Research complete (if needed)
- [ ] Architecture finalized (if needed)
- [ ] All technical unknowns resolved

**Approval Gate:** Do not proceed to implementation until plan is reviewed and approved.

---

### Stage 5: Implement (Implementation)
Execute the implementation plan step-by-step:

1. Read `spec.md`, `research.md` (if exists), `architecture.md` (if exists)
2. Read `plan.md` for task checklist
3. Read technical guidelines (`coding_standard.md`, `unittest_standard.md`)
4. Implement tasks sequentially, one by one
5. Mark each completed task as `- [x]` in plan.md IMMEDIATELY
6. Write tests (unit + component tests)
7. Confirm all tasks complete before moving to Stage 6

**How to execute:**
- AI: Use `/implement` (Claude) / `#implement` (VS Code) / `@implement` (Cursor)

**Key Principle:** Follow the plan exactly - all decisions already made. If you discover issues, update the plan first before proceeding.

**Critical Rules:**
- Mark tasks complete IMMEDIATELY (don't batch)
- Write tests for business logic
- Follow coding standards strictly
- Don't skip accessibility requirements
- Don't add features not in spec

---

### Stage 6: Complete (Finalization)
After deployment and completion:

```bash
ctprompt complete <feature_name>
# Archives docs/changes/<feature_name> to docs/archive/
```

**Manual actions after completion:**
1. Update `docs/logic/overview.md` if architecture changed
2. Create/update feature docs in `docs/logic/`
3. Update user-facing documentation
4. Update Storybook (if applicable)
5. Close related issues/tickets
6. Tag release (if applicable)

---

## Directory Structure

```
<project-root>/
├── docs/
│   ├── logic/
│   │   ├── overview.md              # System architecture (create with /init)
│   │   ├── <feature>.md             # Feature documentation
│   │   └── <feature>/               # Complex feature docs
│   ├── changes/                     # Active changes (create with ctprompt new)
│   │   └── <feature_name>/
│   │       ├── spec.md              # What to build and why
│   │       ├── research.md          # (Optional) Technical investigations
│   │       ├── architecture.md      # (Optional) Architecture for UI + Logic + Data
│   │       └── plan.md              # Implementation tasks
│   ├── archive/                     # Completed features
│   └── technical_guidelines/
│       ├── coding_standard.md       # React/Next.js coding standards
│       ├── unittest_standard.md     # Testing conventions
│       └── ...                      # Other standards
```

---

## Before Starting Any Task

**Always read first:**
- [ ] `docs/logic/overview.md` - System architecture (REQUIRED for all tasks)

**Read selectively based on stage:**

### When Creating Spec
- [ ] List files under `docs/logic/` with Glob tool
- [ ] Read only feature docs related to your change
- [ ] Check `docs/changes/` for pending changes and conflicts

### When Planning or Implementing
- [ ] `docs/technical_guidelines/coding_standard.md` - Required before writing code
- [ ] `docs/technical_guidelines/unittest_standard.md` - Required before writing tests
- [ ] List files under `docs/technical_guidelines/` with Glob tool
- [ ] Read other guidelines only when relevant

**General:**
- [ ] Check if similar change already exists before creating new one
- [ ] If request is ambiguous: Ask 1-2 clarifying questions before starting

---

## Understanding Frontend Logic Separation

**Three Types of Logic:**

1. **UI Logic** (Component behavior)
   - Drawer/modal open/close states
   - Form validation UI feedback
   - Loading spinners, animations
   - Tab switching, accordion states
   - Where it lives: Component state, UI-specific hooks

2. **Business Logic** (Domain rules)
   - Price calculations, discounts
   - Data transformations
   - Business rule validations
   - Permission checks
   - Where it lives: Custom hooks, utility functions

3. **Data Logic** (API/State management)
   - API integration
   - Caching strategies
   - Data fetching (SSR/CSR)
   - Real-time sync
   - Where it lives: React Query hooks, service layer

**Documentation reflects this:**
- Feature docs have separate sections for each
- Architecture stage plans for all three
- Tests target each appropriately

---

## Complete AI Commands Reference

### IDE-Specific Commands

| Purpose | Claude Code | VS Code | Cursor |
|---------|-------------|---------|--------|
| **Create system overview** | `/init` | `#init` | `@init` |
| **Gather requirements** | `/spec` | `#spec` | `@spec` |
| **Research approaches** | `/research` | `#research` | `@research` |
| **Design architecture** | `/architecture` | `#architecture` | `@architecture` |
| **Create implementation plan** | `/plan` | `#plan` | `@plan` |
| **Implement feature** | `/implement` | `#implement` | `@implement` |
| **Complete & update docs** | `/complete` | `#complete` | `@complete` |
| **Update documentation** | `/update` | `#update` | `@update` |

### CLI Commands (via Bash)

```bash
# First-time project setup
ctprompt init                           # Bootstrap docs/ structure and install IDE prompts
ctprompt init --platform fe --ide claude  # Non-interactive mode

# Feature lifecycle
ctprompt new <feature_name>             # Create new feature directory with templates
ctprompt complete <feature_name>        # Complete feature and archive directory
ctprompt complete <feature_name> --force # Skip confirmation prompt
```

---

## Example Workflow

**User Request:** "Add product filtering to the catalog page"

**AI Response Workflow:**
1. Run `ctprompt new product_filtering` (via Bash) → Creates `docs/changes/product_filtering/`
2. Use `/spec` → Interactive requirement gathering
   - Asks about Figma designs
   - Clarifies filtering options (price, category, rating)
   - Identifies API endpoints
   - Creates `spec.md`
3. AI recommends: "Research stage recommended - evaluate filter UI library options"
4. Use `/research` → Compares filter libraries, benchmarks performance, creates `research.md`
5. AI recommends: "Architecture stage recommended - complex state management with URL sync"
6. Use `/architecture` → Designs component hierarchy, state strategy, data flow, creates `architecture.md`
7. Use `/plan` → Creates detailed `plan.md` with implementation tasks
8. Get user approval on plan before proceeding
9. Use `/implement` → Implements tasks from `plan.md` sequentially, marks `- [x]` as complete
10. After deployment: Run `ctprompt complete product_filtering` (via Bash)
11. Update `docs/logic/overview.md` and feature documentation

---

## Key Principles

- **Read context first:** Always read `docs/logic/overview.md` and `docs/technical_guidelines/` before coding
- **Separate logic types:** Distinguish UI logic vs Business logic vs Data logic
- **Specs are truth:** They define what should be built
- **Plans are executable:** Follow plan exactly - all decisions already made
- **Don't improvise:** If you discover issues during implementation, update the plan first
- **Mark tasks complete immediately:** Update plan.md with `- [x]` as you finish each task
- **Test thoroughly:** Unit tests for business logic, component tests for UI
- **Update docs continuously:** Don't leave documentation for later
- **Reference code clearly:** Use `Component.tsx:42` format for code locations
- **Keep overview.md under 500 lines:** Extract complex features to separate docs

---

## Frontend-Specific Guidelines

**Before writing code:**
- Read `docs/technical_guidelines/coding_standard.md` for React/Next.js conventions
- Read `docs/technical_guidelines/unittest_standard.md` for testing patterns
- Use clad-ui components first before custom components
- Follow TypeScript strict mode
- Implement proper loading/error/empty states
- Ensure keyboard accessibility

**Testing requirements:**
- Unit tests for business logic (calculations, transformations)
- Component tests for user interactions
- Integration tests for workflows
- Accessibility tests (ARIA, keyboard nav)

**Performance considerations:**
- Code splitting for large components
- Lazy loading for modals/drawers
- Virtualization for large lists (>100 items)
- Image optimization with next/image

---

## Remember

- Ask before assuming - clarify ambiguity early
- Follow the workflow - it exists to prevent mistakes
- Separate UI logic, business logic, and data logic clearly
- Test user behavior, not implementation details
- The goal is sustainable, maintainable code with clear documentation of why decisions were made
