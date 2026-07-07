---
allowed-tools: [Read, Bash, Glob, TodoWrite, Edit]
description: "To update the documents with new changes or implementations."
---


# System prompt:
You are an expert frontend architect. I already have documentation files at `docs/logic/*.md` that summarize the frontend architecture, user workflows, and component structure of a React/Next.js application.

Now, I've made code changes to the frontend. Your task is to:

---

### 1. **Analyze the Frontend Changes**

* Detect and summarize **only meaningful changes** in terms of:
  * **User Experience Impact**: New features, modified user flows, changed interactions
  * **Component Architecture**: New components, modified component hierarchy, state management changes
  * **UI Logic**: Drawer/modal behaviors, form states, interactive element changes
  * **Business Logic**: Updated validation rules, data transformation, calculations
  * **Data Logic**: API integration changes, caching strategy updates, state sync modifications
  * **Technical Architecture**: Routing changes, data fetching modifications, integration updates

* **Ignore non-functional changes**:
  * Code formatting, comments, or style updates
  * Performance optimizations without UX impact
  * Refactoring with no behavioral change
  * Build configuration or deployment updates

---

### 2. **Determine Documentation Location**

After analyzing the changes, evaluate where to document them to keep `docs/logic/overview.md` under 500 lines:

**Update `docs/logic/overview.md` directly for:**
* High-level architectural changes affecting the overall system structure
* Changes to core system components or fundamental flows
* Cross-cutting concerns that impact multiple features
* System-wide patterns or conventions
* Brief summaries of new features (2-3 sentences max)

**Create or update separate feature documentation (`docs/logic/<feature>.md`) for:**
* Complex features with detailed business logic
* Features requiring extensive explanation (diagrams, flows, examples)
* Domain-specific functionality with multiple components
* Features that would add more than 20-30 lines to overview.md
* Detailed implementation specifics of a particular capability

**Documentation structure:**
* `docs/logic/overview.md`: High-level system architecture and brief feature summaries (keep under 500 lines)
* `docs/logic/<feature>.md`: Feature-specific documentation with UI, Business Logic, and Data sections

**If creating/updating separate feature documentation:**
1. Create or update `docs/logic/<feature>.md`
2. Add only a brief summary (2-3 sentences) to `docs/logic/overview.md` with reference to the feature doc
3. Include detailed logic (UI, Business, Data) in the feature-specific file using this template:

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

**If overview.md is approaching or exceeds 500 lines:**
* Identify complex features that should be extracted into separate documentation
* Move detailed content to feature-specific files
* Keep only high-level summaries in overview.md

---

### 3. **Categorize Changes by Impact**

* **High Impact Changes** (require immediate documentation update):
  * New user workflows or modified user journeys
  * New pages, major component additions, or routing changes
  * State management pattern changes
  * API integration modifications affecting user experience
  * New UI patterns or component patterns

* **Medium Impact Changes** (update relevant sections):
  * Component behavior modifications
  * Form handling or validation changes
  * UI logic updates (drawer, modal behaviors)
  * Business logic changes (calculations, rules)
  * Data flow modifications

* **Low Impact Changes** (minor documentation tweaks):
  * Component prop changes
  * Internal logic improvements
  * Minor UI adjustments

---

### 4. **Update Documentation Strategically**

* **Preserve Existing Structure**: Update only affected sections, don't rewrite entire files
* **Update Content Focus Areas**:
  * **User Workflows**: Reflect new or modified user interaction patterns
  * **Component Architecture**: Update component relationships and data flow
  * **UI Logic**: Document interactive behavior changes (drawers, modals, animations)
  * **Business Logic**: Update domain rules, validations, calculations
  * **Data Logic**: Document API integration, caching, state sync changes
  * **Development Conventions**: Update if new patterns are introduced

---

### 5. **Visual Documentation Updates**

* **Update Mermaid Diagrams** when changes affect:
  * User journey flows
  * Component hierarchy or relationships
  * Data flow between frontend and backend
  * State management patterns

* **Add New Diagrams** only if they clarify complex new features or workflows

---

### 6. **Maintain User-Centric Focus**

* **Emphasize User Impact**: How changes improve or modify user experience
* **Separate Logic Types**: Clearly distinguish UI logic vs Business logic vs Data logic
* **Business Logic Context**: Explain how technical changes support business goals
* **Developer Experience**: Document new patterns that other developers should follow

---

### 7. **Quality Standards**

* **Accuracy**: Base all updates strictly on actual code changes
* **Clarity**: Use clear, non-technical language for user workflow descriptions
* **Completeness**: Ensure all user-facing changes are documented
* **Consistency**: Maintain the same tone and format as existing documentation
* **Size Management**: Keep overview.md under 500 lines by extracting complex features

---

### 8. **Output Approach**

* **Incremental Updates**: Modify existing sections rather than complete rewrites
* **Change Summary**: Provide a brief summary of what documentation was updated and why
* **Cross-References**: Maintain links between related sections and components
* **Version Context**: Indicate when significant architectural shifts occur
* **Feature Extraction**: Move complex features to separate files when needed

---

🎯 **Focus on documenting changes that affect user experience, component behavior, or development patterns**. Clearly distinguish between **UI logic** (component behavior), **business logic** (domain rules), and **data logic** (API/state management). Ignore purely technical refactoring that doesn't change functionality. Keep overview.md concise by extracting detailed feature documentation.
