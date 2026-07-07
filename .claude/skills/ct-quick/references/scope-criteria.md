# Quick Task Scope Criteria

## Valid Quick Task Criteria (ALL must be true)

- [ ] Single developer can complete this
- [ ] Requirements are clear and well-understood
- [ ] No architectural decisions needed
- [ ] Follows existing patterns in the codebase
- [ ] No cross-team coordination required

## Escalation Triggers

**Escalate to `/spec` when ANY of these are true:**

### Scope Complexity
- New pages or complex components
- 3+ API integrations
- New API patterns (not following existing conventions)
- Multiple developers/teams involved

### Technical Uncertainty
- Architectural decisions are needed
- Library or tool evaluation required
- Performance optimization with multiple approaches
- State management strategy decisions

### Requirements Issues
- Requirements are unclear or contested
- Multiple stakeholders with different opinions
- Business rules need clarification
- Scope keeps expanding during discussion

### Integration Complexity
- Cross-team coordination required
- External system integrations
- Breaking changes to existing components
- Migration of existing functionality

## Workflow Selection Guide

| Task Type | Workflow | Criteria |
|-----------|----------|----------|
| Bug fix, UI tweak, 1-2 API calls | `/quick` | Single-dev, well-understood, existing patterns |
| New page, 3+ APIs, unclear requirements | `/spec` | Needs requirements clarity |
| Complex feature, new patterns | `/spec` | Architectural decisions needed |

## Remember

Quick tasks are judged by **scope**, not task count. If requirements are clear and a single developer can handle it using existing patterns, it's a quick task.
