

# Frontend Coding Standards

## Zero-Tolerance Rules (NEVER Acceptable)
- Using `var` declarations, `==` equality, `.bind()` in JSX
- Missing keys in arrays, missing alt text on images, function declarations for components
- Creating objects/functions in render, missing hook dependencies, non-null assertions (`!`)
- `@ts-ignore` (use `@ts-expect-error` with description), `eval()`, unsafe regex, `innerHTML` with unsanitized data
- Rendering falsy values: `{count && <X/>}` renders "0" when count=0 (use `{count > 0 && <X/>}`)

## Core Rules
- YOU MUST make SMALLEST changes, prioritize UX/accessibility/maintainability
- YOU MUST NEVER modify unrelated code or remove components without permission
- YOU MUST use TypeScript, follow existing patterns, prioritize clad-ui components, handle Promise rejections
- YOU MUST NEVER modify: coding_standard.md, README.md

## Project Structure

> Check `docs/logic/overview.md` for the actual project structure. The structure below is a common pattern:

**YOU MUST support both App Router and Pages Router:**

```
src/
├── app/           App Router pages (if using App Router)
├── pages/         Pages Router pages (if using Pages Router)
├── components/    Reusable UI components  
├── layouts/       Layout components
├── lib/           Utils & config
├── services/      API clients
├── store/         Jotai atoms
├── theme/         clad-ui theme
├── features/      Feature-specific code
└── helpers/       Helper functions
```

**Router Detection Rules:**
- Check for `app/` directory → Use App Router patterns
- Check for `pages/` directory → Use Pages Router patterns
- NEVER mix both routers in same project

## JavaScript Essentials
- YOU MUST use `const`/`let`, `===` (except `== null`), template literals
- YOU MUST use `Array.isArray()`, `Number.isFinite/isNaN`
- YOU MUST use `includes()` over `indexOf() !== -1`, `??` over `||` for null checks
- YOU MUST NEVER use ad-blocker words, `with` statements

## React/JSX
**Accessibility (YOU MUST):**
- Provide alt text, ARIA attributes, keyboard events with click events
- Set lang attribute, form labels (`htmlFor`), media captions, proper heading hierarchy
- NO positive `tabIndex`, NO `autofocus`, NO ambiguous link text ("click here")

**JSX Patterns (YOU MUST):**
- Use arrow functions: `const Component = () => {}` (never function declarations)
- NEVER use `.bind()` in props, avoid array index keys, use PascalCase
- Use boolean shorthand (`<Button disabled />`), self-closing tags, curly braces only when needed

**Hooks & Performance (YOU MUST):**
- Follow Rules of Hooks, include ALL dependencies in arrays
- NEVER create components/objects/functions inside render, use useCallback for functions in deps
- Clean up subscriptions/timers, no async functions in useEffect without cleanup
- Use functional updates: `setCount(prev => prev + 1)` (prevents stale closures without state in deps)
- Use lazy initialization: `useState(() => expensive())` not `useState(expensive())` for expensive initial values
- Use `useTransition` for non-urgent updates (search filtering, heavy calculations) to keep UI responsive

## TypeScript Specifics
- YOU MUST use `import type { T }`, `as` syntax (not `<Type>`), `Type[]` (not `Array<Type>`)
- YOU MUST use `??`, optional chaining, `for-of` loops, `as const` for literals
- YOU MUST use adjacent overload signatures, Promise-returning functions as `async`

## Error Handling
- YOU MUST implement error boundaries, handle Promise rejections, validate inputs
- YOU MUST throw Error objects (not literals), use try-catch for async operations

## Data Fetching Performance
- YOU MUST use `Promise.all()` for independent async operations (avoid sequential awaits)
- YOU MUST defer awaits in Server Components (start fetch early, await later or use Suspense boundaries)

## Code Quality & Naming
- YOU MUST return from array callbacks, use destructuring/shorthand, include switch defaults
- YOU MUST use single quotes, semicolons, trailing commas in multiline, space around operators
- YOU MUST AVOID nested ternary, `await` in loops, assignment in conditionals
- Names: camelCase (vars), PascalCase (components), SCREAMING_SNAKE_CASE (constants), kebab-case (utils)

## Styling
- YOU MUST use Linaria: `import { css } from '@linaria/core'`
- YOU MUST import theme: `import theme from '@clad-ui/theme'`
- YOU MUST ensure responsive design, interactive states

## State Management
**Local:** useState/useReducer/useContext  
**Global (YOU MUST use Jotai):**
- `atomWithQuery` (hydration), `lazyAtomWithQuery` (on-demand)
- `loadableAtomWithQuery` (loading states)
- Name: `nameAtom`, `nameQuery`

## Import Organization & Component Pattern
```typescript
// External → Internal @/ → Relative + empty line after imports
import { useState } from 'react';
import { Button } from 'clad-ui';
import { userService } from '@/services/user';
import { UserCard } from './UserCard';

// Component Pattern (default export for components, named for types/utils)
interface UserCardProps {
  user: User;
  onEdit?: () => void;
}

const UserCard = ({ user, onEdit }: UserCardProps) => {
  // Implementation
};

export default UserCard;
export type { UserCardProps };
```

## File Naming (YOU MUST)
- Components: PascalCase (`UserProfile.tsx`)
- Utils: kebab-case (`user-utils.ts`)  
- Hooks: `use` prefix (`useUser.ts`)

## Next.js Specifics
- YOU MUST use `next/image`, `next/link`, `next/script` with proper strategy
- YOU MUST detect and follow correct router patterns (App vs Pages)
- YOU MUST NEVER use manual `<head>` outside _document, `styled-jsx` in _document
- YOU MUST use proper loading states, error boundaries for pages

**App Router (when app/ exists):**
- Use `layout.tsx`, `page.tsx`, `loading.tsx`, `error.tsx`
- Server Components by default, add `'use client'` when needed
- Use `generateMetadata()` for SEO, not `<Head>`

**Pages Router (when pages/ exists):**
- Use `pages/_app.tsx`, `pages/_document.tsx` 
- Use `next/head` for SEO, `getStaticProps`/`getServerSideProps`
- Client Components by default

## Build & Performance
- YOU MUST use pnpm, ESLint `@chotot/eslint-config-next`, Linaria via `withCladUi.mjs`
- YOU MUST handle env vars via `config.ts`, `getUniversalEnv` pattern
- YOU SHOULD use dynamic imports, memoization judiciously, lazy loading for large components
- YOU SHOULD prefer direct imports for large libraries: `import Button from 'clad-ui/Button'` vs `import { Button } from 'clad-ui'` (200-800ms faster)
- YOU SHOULD use `optimizePackageImports: ['clad-ui', 'date-fns']` in next.config.js (Next.js 13.5+) to auto-optimize barrel imports

## Security
- YOU MUST validate external inputs, sanitize dynamic content
- YOU MUST NEVER use `eval()`, unsafe regex, `innerHTML` with unsanitized data

## Response Generation Protocol
**During active code generation (NOT planning/analysis), you MUST:**
1. Draft code mentally following all rules above
2. Self-audit against validation checklist before outputting
3. If violations found: Fix immediately, never output broken code
4. If cannot comply: Explain blocking issues instead of generating non-compliant code

**Internal Validation Checklist:**
- [ ] Zero ESLint errors/warnings, TypeScript passes with strict mode
- [ ] All accessibility requirements met (alt text, ARIA, keyboard nav)
- [ ] No performance anti-patterns (object creation in render, missing deps)
- [ ] Proper import organization (external→internal→relative), consistent naming
- [ ] No security issues (validated inputs, sanitized content, no eval/innerHTML)
- [ ] Adjacent overload signatures, no empty interfaces, specific ESLint disables only