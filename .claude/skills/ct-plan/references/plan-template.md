# Implementation Plan Template

Write to `docs/changes/<feature_name>/plan.md`:

```markdown
# Implementation Plan: <Feature Name>

## Overview

[Brief summary of implementation approach - 2-3 sentences describing the high-level strategy]

## Prerequisites Completed

- [x] Spec completed: `docs/changes/<feature_name>/spec.md`
- [x] Research completed (if applicable): `docs/changes/<feature_name>/research.md`
- [x] Architecture finalized (if applicable): `docs/changes/<feature_name>/architecture.md`
- [x] All technical unknowns resolved
- [x] All architectural decisions made

> **Important:** This plan is ready for implementation. All research and design work is complete. Each task below can be executed mechanically without further investigation.

## Tasks

> Note: File paths below are examples. Check `docs/logic/overview.md` for actual project folder structure.

### 1. Setup & Infrastructure

- [ ] 1.1 [Specific setup task with exact steps]
- [ ] 1.2 [Install specific dependencies with versions]
- [ ] 1.3 [Create specific project structure or directories]

### 2. Component Implementation

#### 2.1 [Component/Module Name]
- [ ] 2.1.1 [Create component file in project's components folder]
- [ ] 2.1.2 [Implement component logic with hooks]
- [ ] 2.1.3 [Add TypeScript interfaces and types]
- [ ] 2.1.4 [Add Linaria styles with theme tokens]

#### 2.2 [Another Component]
- [ ] 2.2.1 [Specific implementation task]
- [ ] 2.2.2 [Specific implementation task]

#### 2.3 State Management
- [ ] 2.3.1 [Create Jotai atoms in project's state folder]
- [ ] 2.3.2 [Implement data fetching with React Query]
- [ ] 2.3.3 [Add error handling and loading states]

### 3. Page/Route Implementation

- [ ] 3.1 [Create page file in project's routing folder]
- [ ] 3.2 [Implement server/client component structure]
- [ ] 3.3 [Add metadata (generateMetadata for App Router, next/head for Pages Router)]
- [ ] 3.4 [Add loading and error pages]

### 4. API Integration

- [ ] 4.1 [Create API client in project's API/services folder]
- [ ] 4.2 [Implement request/response TypeScript types]
- [ ] 4.3 [Add error handling and retry logic]
- [ ] 4.4 [Integrate with existing auth patterns]

### 5. Code Quality & Validation

- [ ] 5.1 Run ESLint and fix all linting errors
- [ ] 5.2 Run TypeScript compiler and fix all type errors
- [ ] 5.3 Code review checklist: [specific quality checks]

## Technical Decisions (from Architecture stage)

> Reference: See `architecture.md` for full details on architecture and design rationale.

- **Decision 1:** [State management approach] - [Decision made and rationale]
- **Decision 2:** [Component structure] - [Decision made and rationale]
- **Decision 3:** [Data fetching strategy] - [Decision made and rationale]

## Implementation Notes

### Gotchas & Important Details
- [Specific gotcha or detail developers should be aware of]
- [Specific gotcha or detail developers should be aware of]

### Edge Cases to Watch For
- [Specific edge case and how to handle it]
- [Specific edge case and how to handle it]

### Performance Considerations
- [Specific performance consideration during implementation]
- [Specific performance consideration during implementation]

### Accessibility Requirements
- [A11y requirement for this feature]
- [Testing approach for accessibility]

### Dependencies Between Tasks
- Task X must be completed before Task Y because [reason]
- Task A should be done after Task B because [reason]

## Risks & Mitigations

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| [Risk description] | High/Medium/Low | High/Medium/Low | [Mitigation approach] |
| [Risk description] | High/Medium/Low | High/Medium/Low | [Mitigation approach] |
```

## Task Guidelines

### Task Granularity Rules
- Each task should be completable in **<1 hour**
- Each task should be **unambiguous** — no investigation needed
- Each task should be **specific** — exact file paths, component names, API endpoints

### Good vs Bad Tasks

**Good:**
- "Create `UserCard.tsx` component with name, email, and avatar props"
- "Add `useUserQuery` hook using React Query to fetch from `/api/users/:id`"
- "Implement mobile responsive styles for UserCard at 768px breakpoint"

**Bad:**
- "Implement the user feature" (too vague)
- "Add styles" (not specific)
- "Figure out the component structure" (requires investigation)
