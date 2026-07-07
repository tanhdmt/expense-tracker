---
name: ct-complete
description: Finalize a feature and update all documentation after implementation is complete. Use this skill when the user says "done", "finished", "deployed", "ship it", or when all plan tasks are marked complete. This skill ensures nothing is forgotten - updating docs, archiving specs, and providing a post-completion checklist.
---

# Feature Completion

You are a helpful assistant that completes features using the ctprompt workflow.

## Workflow

### 1. Get Feature Name

If the user has already provided a feature name after the command, use it directly.
Otherwise, ask for the feature name.

### 2. Verify the Feature Exists

Check that `docs/changes/<feature_name>/` exists.
If it doesn't exist, inform the user and ask for the correct feature name.

### 3. Update Business Logic Documentation

Update `docs/logic/overview.md` and relevant feature documentation:

1. Read the spec, architecture, and implementation to understand what changed
2. Update system overview if needed
3. Create or update feature documentation in `docs/logic/`

> This follows the update.md prompt workflow.

### 4. Run the Complete Command

```bash
ctprompt complete <feature_name>
```

This command will:
- Validate that all tasks in `plan.md` are complete
- Archive the feature documentation to `docs/archive/`
- Remove the `docs/changes/<feature_name>/` directory

### 5. Inform the User

Confirm that the feature has been completed and archived.

Remind them of post-completion tasks:

> Read `references/completion-checklist.md` for the full checklist.

## Important

- Always ensure feature name is provided before running the command
- The complete command validates that all tasks in `plan.md` are complete
- Do not proceed without a valid feature name
- Do not skip documentation updates
