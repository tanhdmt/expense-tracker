# Research Document Template

Write to `docs/changes/<change-name>/research.md`:

```markdown
# Research: <change-name>

## 1. Research Objective
What unknowns are being investigated?

## 2. Research Questions
- Question 1
- Question 2
- Question 3

## 3. Investigation Areas

### 3.1 Technical Exploration: <Topic>
- Findings:
- Analysis:
- Conclusion:

### 3.2 Library/Tool Comparison

| Library/Tool | Pros | Cons | Use Cases | Bundle Impact | Score |
|--------------|------|------|-----------|---------------|-------|
| Option A (Current: clad-ui/Linaria/Jotai) | ... | ... | ... | ... | ... |
| Option B | ... | ... | ... | ... | ... |
| Option C | ... | ... | ... | ... | ... |

Recommended: Which option and why.

Note: Our established standards are clad-ui (components), Linaria (styling), and Jotai (state management). Alternative approaches should only be considered if there are compelling technical reasons.

### 3.3 Component Architecture Analysis

Describe existing component logic relevant to the change. Include diagrams if helpful.

```mermaid
flowchart TD
    A[User Action] --> B[Component Event]
    B --> C[State Update]
    C --> D[UI Re-render]
```

Key Findings:
* Finding 1
* Finding 2
* Finding 3

### 3.4 Browser Compatibility Analysis (if applicable)

| Feature/API | Chrome | Firefox | Safari | Edge | Mobile Support | Polyfill Needed? |
|-------------|--------|---------|--------|------|----------------|------------------|
| Feature A | ✅ | ✅ | ⚠️ | ✅ | ✅ | Yes (Safari) |
| Feature B | ✅ | ✅ | ✅ | ✅ | ✅ | No |

### 3.5 Accessibility Requirements (if applicable)

| Requirement | Pattern | ARIA Attributes | Keyboard Support | Screen Reader Testing |
|-------------|---------|-----------------|------------------|-----------------------|
| Navigation | ... | role, aria-label | Tab, Enter, Esc | Required |
| Form Input | ... | aria-invalid | Standard | Required |

## 4. Performance Benchmarks (if applicable)

### 4.1 Web Vitals

| Approach | LCP (ms) | FCP (ms) | CLS | TBT (ms) | Notes |
|----------|----------|----------|-----|----------|-------|
| Current | ... | ... | ... | ... | ... |
| Option A | ... | ... | ... | ... | ... |
| Option B | ... | ... | ... | ... | ... |

Target Thresholds:
- LCP: < 2.5s (Good), < 4.0s (Needs Improvement)
- FCP: < 1.8s (Good), < 3.0s (Needs Improvement)
- CLS: < 0.1 (Good), < 0.25 (Needs Improvement)
- TBT: < 200ms (Good), < 600ms (Needs Improvement)

### 4.2 Bundle Size Analysis

| Approach | Initial JS (KB) | Total JS (KB) | CSS (KB) | Images (KB) | Total (KB) |
|----------|-----------------|---------------|----------|-------------|------------|
| Current | ... | ... | ... | ... | ... |
| Option A | ... | ... | ... | ... | ... |
| Option B | ... | ... | ... | ... | ... |

Optimization opportunities:
- Code splitting points
- Lazy loading candidates
- Tree-shaking improvements

## 5. Conclusions

### 5.1 Key Findings
1.
2.
3.

### 5.2 Recommended Approach

Clear recommendation based on all findings.

Include:
- Component architecture decision
- Library/tool selection (if deviating from standards, justify)
- Performance optimization strategy
- Accessibility implementation approach
- Browser support strategy

### 5.3 Open Questions / Risks
*
*

## 6. References
* Documentation links (React, Next.js, clad-ui, etc.)
* Articles or blogs
* Code references (e.g., components/Feature/Component.tsx:123)
* Benchmark tools used (Lighthouse, Web Vitals extension, Bundle Analyzer)
* Design resources (Figma, design system docs)

## 7. Next Steps

**Architecture Stage:** [RECOMMENDED / NOT NEEDED]
Reasoning:

**Suggested Workflow:**
Spec → Research → Architecture → Plan → Implement → Complete
or
Spec → Research → Plan → Implement → Complete
```
