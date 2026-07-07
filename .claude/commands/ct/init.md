---
allowed-tools: [Read, Bash, Glob, TodoWrite, Edit]
description: "To create overview documentation on the frontend architecture and business logic."
---


You are an expert frontend architect reviewing a **React/Next.js application repository**. Your task is to conduct a **comprehensive analysis of the user experience flows, component architecture, and business logic implementation** in the frontend.

Follow these directives:

---

### 1. **Application Architecture Analysis**

* Describe the **overall application structure**:
  * Next.js project structure (`app/`, `pages/`, `components/`, `lib/`, `hooks/`, etc.)
  * Routing strategy (App Router vs Pages Router, dynamic routes, route groups)
  * Component architecture patterns (composition, container/presentational, compound components)
  * State management approach (React state, Context, Jotai, external libraries, server state)
  * Data fetching strategies (SSR, SSG, CSR, React Query, streaming, caching)
  * Styling approach (Linaria, clad-ui, CSS modules, design tokens)

* **File Organization** - Document the actual folder structure:
  * Where components live and naming convention
  * Where hooks live and naming pattern
  * Where API clients/services live
  * Where state management files live (Jotai atoms, etc.)
  * Where utility functions live
  * Where TypeScript types are defined
  * Routing structure (App Router vs Pages Router)

* **Technology Stack Assessment**:
  * Next.js features in use (middleware, API routes, Server Components, Server Actions, etc.)
  * UI libraries: clad-ui components, custom components
  * Form handling, validation (React Hook Form, Zod)
  * External integrations (APIs, third-party services, analytics)
  * Build and tooling (TypeScript, ESLint, testing frameworks)

---

### 2. **User Experience & Business Flows**

* **User Journey Analysis**:
  * Identify all major user workflows and personas
  * Map user interactions from entry points to completion
  * Document form flows, navigation patterns, and decision points
  * Trace how business rules are enforced in the UI

* **Component Relationships**:
  * Page-level components and their responsibilities
  * Reusable component library and clad-ui design system usage
  * Data flow between parent/child components
  * Custom hooks and utility functions

* Use **Mermaid diagrams** to illustrate:
  * User journey flows
  * Component hierarchy for key features
  * Data flow and state management patterns

---

### 3. **Business Logic & Data Patterns**

This section distinguishes three types of logic in the frontend:

* **UI Logic** (Component-level behavior):
  * Drawer/modal open/close states
  * Tab switching and accordion states
  * Form validation UI feedback
  * Loading spinners and skeleton states
  * Animation and transition states
  * Interactive element behaviors (hover, focus, etc.)

* **Business Logic** (Domain rules):
  * Data transformations and calculations
  * Business rule validations
  * Permission-based UI rendering
  * Pricing calculations, discounts
  * Data formatting and normalization

* **Data Management Logic**:
  * API integration patterns
  * Caching strategies (React Query, SWR)
  * Data fetching (SSR vs CSR)
  * Error handling for API calls
  * Real-time sync (WebSocket, polling)
  * State synchronization across components

---

### 4. **Development Patterns & Conventions**

* **Code Organization**:
  * File naming conventions (PascalCase for components, kebab-case for utils)
  * Folder structure patterns
  * Component patterns and composition strategies
  * Custom hooks and utility organization
  * Configuration management (env variables, constants)

* **UI/UX Patterns**:
  * clad-ui design system implementation
  * Responsive design approach (mobile, tablet, desktop)
  * Accessibility considerations (ARIA, keyboard nav, screen reader)
  * Loading states and user feedback mechanisms
  * Error boundaries and error handling UX

---

### 5. **Output Format**

Produce Markdown file at `docs/logic/overview.md` with these sections:

* **Executive Summary**: High-level overview of the application purpose and architectural approach

* **Application Architecture**:
  * Project structure and Next.js setup
  * Key architectural decisions and patterns
  * Technology stack and library choices

* **User Workflows**:
  * Major user journeys mapped to components
  * Business logic implementation in the frontend
  * Form flows and user interaction patterns

* **Component Architecture**:
  * Component hierarchy and relationships
  * Reusable component patterns (clad-ui usage)
  * State management and data flow

* **Logic Separation** (distinguish these clearly):
  * **UI Logic**: Interactive behaviors, states, animations
  * **Business Logic**: Domain rules, calculations, validations
  * **Data Logic**: API integration, caching, sync

* **Development Conventions**:
  * Code organization patterns
  * Naming conventions and best practices
  * Configuration and environment setup

* **Visual Diagrams**: Mermaid diagrams showing user flows, component relationships, and data patterns

* **File References**: Direct links to key components, pages, and utilities analyzed

---

### 6. **Documentation Size Management**

**IMPORTANT**: Keep `docs/logic/overview.md` under 500 lines by following this structure:

**In `docs/logic/overview.md`, include only:**
* High-level application architecture and core components
* Overall routing strategy and page structure
* State management and data fetching patterns
* Brief summaries of major features (2-3 sentences each)
* Common component patterns and design system usage
* Links/references to detailed feature documentation

**Create separate feature documentation (`docs/logic/<feature>.md`) for:**
* Complex features with detailed business logic (more than 20-30 lines)
* Features requiring extensive explanation (detailed flows, multiple diagrams, examples)
* Domain-specific functionality with multiple components
* Detailed implementation specifics of a particular capability

**Documentation structure:**
* `docs/logic/overview.md`: High-level system architecture and brief feature summaries (must stay under 500 lines)
* `docs/logic/<feature>.md`: Feature-specific documentation with UI, Business Logic, and Data sections

**When documenting complex features:**
1. Create `docs/logic/<feature>.md`
2. Add only a brief summary (2-3 sentences) to `docs/logic/overview.md` with reference to the feature doc
3. Include all detailed logic (UI, Business, Data) in the feature-specific file using this template:

```markdown
# Feature: <Feature Name>

## Overview
[Brief description of the feature]

## UI Specification
### Component Hierarchy
[Component tree]

### Interactive Behaviors
[UI logic: drawer states, animations, transitions]

### States & Transitions
[Loading, error, empty, success states]

### Responsive Design
[Mobile, tablet, desktop behavior]

## Business Logic
### Rules & Calculations
[Business rules, validations, transformations]

### Permissions
[Access control, role-based rendering]

## Data Management
### API Integration
[Endpoints, request/response patterns]

### State Strategy
[Jotai atoms, React Query hooks]

### Caching & Sync
[Cache invalidation, real-time updates]

## Implementation
### File Structure
[Key files and their purposes]

### Key Hooks
[Custom hooks used]

### Testing Strategy
[Component tests, unit tests, integration tests]
```

---

🎯 Focus on **user experience**, **component architecture**, and **business logic implementation**. Clearly distinguish between **UI logic** (component behavior), **business logic** (domain rules), and **data logic** (API/state management). Analyze how the frontend delivers value to users and implements business requirements.
