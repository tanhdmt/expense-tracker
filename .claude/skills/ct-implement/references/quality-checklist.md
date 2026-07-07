# Code Quality Checklist

## Before Marking Any Task Complete

Run through this checklist for every task:

- [ ] TypeScript compiles without errors
- [ ] ESLint passes (no errors or warnings)
- [ ] All imports organized correctly (external → internal → relative)
- [ ] Accessibility requirements met (ARIA labels, keyboard nav)
- [ ] No performance anti-patterns (object creation in render, missing deps)
- [ ] clad-ui components used where applicable
- [ ] Responsive design implemented (mobile, tablet, desktop)

## TypeScript Validation

```bash
# Check for TypeScript errors
pnpm tsc --noEmit
```

- No `@ts-ignore` (use `@ts-expect-error` with description if needed)
- No non-null assertions (`!`) without justification
- All types explicitly defined (no implicit `any`)

## ESLint Validation

```bash
# Check for lint errors
pnpm lint
```

- Zero errors
- Zero warnings (or justified exceptions)

## Import Organization

```typescript
// 1. External packages
import { useState } from 'react';
import { Button } from 'clad-ui';

// 2. Internal packages (@/)
import { userService } from '@/services/user';

// 3. Relative imports
import { UserCard } from './UserCard';

// Empty line after imports
```

## Accessibility Checklist

- [ ] All images have alt text
- [ ] All interactive elements are keyboard accessible
- [ ] ARIA labels on icon-only buttons
- [ ] Focus management for modals/drawers
- [ ] Semantic HTML (`<main>`, `<nav>`, `<section>`)
- [ ] Form labels linked with `htmlFor`
- [ ] No positive `tabIndex`
- [ ] Proper heading hierarchy

## Performance Checklist

- [ ] No object/array creation in render
- [ ] No inline function definitions in JSX props (use useCallback)
- [ ] All hook dependencies included
- [ ] Large components use React.memo where appropriate
- [ ] Lists with many items use virtualization
- [ ] Images use next/image for optimization

## React Patterns

- [ ] Arrow function components (not function declarations)
- [ ] Functional updates for state: `setState(prev => prev + 1)`
- [ ] Cleanup in useEffect for subscriptions/timers
- [ ] No async functions directly in useEffect
