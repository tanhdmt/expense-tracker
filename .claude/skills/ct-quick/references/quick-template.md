# Quick Plan Template

Write to `docs/changes/<task_name>/quick.md`:

```markdown
# Quick: <task-name>

## What

[1-2 sentence problem/goal - what are we doing and why]

## API Endpoints (if applicable)

- `GET /api/endpoint` — brief description
- `POST /api/another` — brief description

## Tasks

- [ ] Task 1
- [ ] Task 2
- [ ] ...

## Affected Files

- path/to/file.tsx
- path/to/another.ts
```

## Rules

- Tasks should be specific and actionable (not vague like "implement feature")
- List all files that will be modified
- If scope grows beyond single-developer capacity, escalate to `/spec`

## Confirmation Message Format

```text
## Quick Plan Ready

**Task:** <task-name>
**What:** <brief description>

**API Endpoints:** (if applicable)
- GET /api/endpoint
- POST /api/another

**Tasks:**
1. <task 1>
2. <task 2>
3. ...

**Files:** <list of files>

Ready to implement?
```

## Completion Message Format

```text
## Quick Task Complete

**Task:** <task-name>
**Status:** All tasks completed

**Changes Made:**
- <summary of change 1>
- <summary of change 2>

**Files Modified:**
- path/to/file.tsx
- path/to/another.ts

Ready for your review.
```
