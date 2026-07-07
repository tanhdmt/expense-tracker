# Progress Tracking

## Task Status Markers

Use these markers in `plan.md`:

- `- [ ]` — Pending (not started)
- `- [>]` — In Progress (currently working on)
- `- [x]` — Completed

## Progress Update Format

After completing each task or group of related tasks:

```
## Implementation Progress

Current Task: <task number and name>
Status: In Progress / Completed / Blocked

Files Modified:
- path/to/Component.tsx
- path/to/styles.ts

Next Task: <next task number and name>
Overall Progress: X/Y tasks completed
```

## Blocker Format

If you encounter a blocker:

```
## Blocker Encountered

Task: <task number and name>
Issue: <description of what's blocking progress>

Possible Solutions:
1. <option 1>
2. <option 2>

Need: <what you need from the user to proceed>
```

## Completion Message Format

When all tasks are done:

```
## Implementation Complete

All tasks completed, code free of lint errors, all requirements satisfied.

**Summary:**
- Total tasks completed: X
- Files created: Y
- Files modified: Z

**Verification:**
- [ ] TypeScript compiles
- [ ] ESLint passes
- [ ] All tests pass (if applicable)

Feature is ready for completion stage.
```

## Important Rules

1. **Mark tasks immediately** — Don't batch completions
2. **Update plan.md** — Keep it synchronized with actual progress
3. **Report blockers early** — Don't spend time stuck without communicating
4. **Be specific** — Include file names, task numbers, exact status
