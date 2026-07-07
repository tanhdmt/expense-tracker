# Post-Completion Checklist

After running `ctprompt complete <feature_name>`, remind the user of these tasks:

## Documentation Tasks

- [ ] Update user-facing documentation (README, component library docs)
- [ ] Update component documentation (if applicable)
- [ ] Update API documentation (if applicable)

## Project Management Tasks

- [ ] Close related issue/ticket
- [ ] Update project board/tracker
- [ ] Notify stakeholders of completion

## Release Tasks (if applicable)

- [ ] Tag release
- [ ] Update changelog
- [ ] Deploy to staging/production
- [ ] Monitor for errors after deployment

## Communication Message Template

```
## Feature Complete

**Feature:** <feature_name>
**Status:** Completed and archived

**Documentation Updated:**
- [x] Business logic documentation
- [x] System overview (if applicable)

**Remaining Tasks:**
- [ ] Update user-facing documentation
- [ ] Close related issue/ticket
- [ ] Tag release (if applicable)

The feature has been moved to `docs/archive/<feature_name>/`.
```
