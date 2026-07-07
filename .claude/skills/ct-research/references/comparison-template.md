# Library/Tool Comparison Template

## Comparison Table Format

```markdown
### Library/Tool Comparison

| Library/Tool | Pros | Cons | Use Cases | Bundle Impact | Score |
|--------------|------|------|-----------|---------------|-------|
| Option A (Current: clad-ui/Linaria/Jotai) | ... | ... | ... | ... | ... |
| Option B | ... | ... | ... | ... | ... |
| Option C | ... | ... | ... | ... | ... |

**Recommended:** Which option and why.

**Note:** Our established standards are clad-ui (components), Linaria (styling), and Jotai (state management). Alternative approaches should only be considered if there are compelling technical reasons.
```

## Evaluation Criteria

### For Component Libraries
- **Accessibility support** — WCAG compliance, screen reader testing
- **TypeScript definitions** — Type quality and completeness
- **Bundle size** — Impact on initial load
- **Customization** — Theming, styling flexibility
- **Documentation** — Quality and completeness
- **Community** — Maintenance status, adoption

### For State Management
- **Consistency with codebase** — Does it match existing patterns?
- **Team familiarity** — Learning curve
- **Debugging experience** — DevTools support
- **Server state integration** — React Query compatibility
- **TypeScript support** — Type safety

### For Styling Solutions
- **Bundle size** — CSS extraction, tree-shaking
- **TypeScript support** — Type-safe themes
- **Theme integration** — Design system compatibility
- **Developer experience** — Colocation, tooling

## Score Guidelines

Use a 1-5 scale:
- **5** — Excellent, no concerns
- **4** — Good, minor limitations
- **3** — Acceptable, some trade-offs
- **2** — Marginal, significant concerns
- **1** — Poor, not recommended

## Browser Compatibility Table

```markdown
| Feature/API | Chrome | Firefox | Safari | Edge | Mobile Support | Polyfill Needed? |
|-------------|--------|---------|--------|------|----------------|------------------|
| Feature A | ✅ | ✅ | ⚠️ | ✅ | ✅ | Yes (Safari) |
| Feature B | ✅ | ✅ | ✅ | ✅ | ✅ | No |
```

## Accessibility Requirements Table

```markdown
| Requirement | Pattern | ARIA Attributes | Keyboard Support | Screen Reader Testing |
|-------------|---------|-----------------|------------------|-----------------------|
| Navigation | ... | role, aria-label | Tab, Enter, Esc | Required |
| Form Input | ... | aria-invalid | Standard | Required |
```
