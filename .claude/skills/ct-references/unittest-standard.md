# Frontend Testing Guide

## Preferred Testing Libraries

- **`jest`** - Testing framework and test runner
- **`@testing-library/react`** - Component testing utilities
- **`@testing-library/jest-dom`** - Custom DOM matchers
- **`@testing-library/user-event`** - User interaction simulation
- **`msw`** - API mocking (Mock Service Worker)
- **`@testing-library/react-hooks`** - Custom hook testing (if needed)

## Test File Organization

```
src/
├── components/
│   ├── UserCard/
│   │   ├── UserCard.tsx
│   │   ├── UserCard.test.tsx          # Component tests
│   │   └── UserCard.styles.ts
├── hooks/
│   ├── useUser.ts
│   └── useUser.test.ts                # Hook tests
├── utils/
│   ├── calculations.ts
│   └── calculations.test.ts           # Unit tests
└── __tests__/
    └── integration/
        └── user-workflow.test.tsx     # Integration tests
```

## Testing Philosophy

### What to Test (Test Behavior, Not Implementation)

**DO Test:**
- User interactions (clicks, typing, form submissions)
- Component rendering with different props
- Conditional rendering (loading, error, empty states)
- Accessibility (ARIA labels, keyboard navigation)
- Business logic (calculations, validations, transformations)
- API integration (with mocked responses)
- User workflows (multi-step flows)

**DON'T Test:**
- Implementation details (state variable names, internal functions)
- Third-party library internals (clad-ui, React Query)
- CSS styles (unless critical for functionality)
- TypeScript types (TypeScript compiler handles this)

### Testing Pyramid

```
    /\
   /E2E\          Few tests - Critical user journeys
  /______\
  /Integration\   Some tests - Feature workflows
 /______________\
 /  Unit Tests   \  Many tests - Business logic, utils
/__________________\
```

## Query Priority (Use in this order)

1. **getByRole** - Best for accessibility
   ```typescript
   screen.getByRole('button', { name: /submit/i })
   screen.getByRole('textbox', { name: /email/i })
   ```

2. **getByLabelText** - Good for form inputs
   ```typescript
   screen.getByLabelText(/email/i)
   ```

3. **getByPlaceholderText** - For inputs with placeholders
   ```typescript
   screen.getByPlaceholderText(/enter email/i)
   ```

4. **getByText** - For non-interactive text
   ```typescript
   screen.getByText(/welcome/i)
   ```

5. **getByTestId** - Last resort (use sparingly)
   ```typescript
   screen.getByTestId('user-card-skeleton')
   ```

## Best Practices

### 1. Use Semantic Queries
```typescript
// Good - Accessible
screen.getByRole('button', { name: /submit/i })

// Bad - Implementation detail
screen.getByTestId('submit-btn')
```

### 2. Wait for Asynchronous Changes
```typescript
// Good - Wait for element
expect(await screen.findByText('Loaded')).toBeInTheDocument()

// Bad - Race condition
expect(screen.getByText('Loaded')).toBeInTheDocument()
```

### 3. Test User Behavior, Not Implementation
```typescript
// Good - Test what user sees
expect(screen.getByText(/5 items in cart/i)).toBeInTheDocument()

// Bad - Test internal state
expect(component.state.itemCount).toBe(5)
```

### 4. Mock Only External Dependencies
```typescript
// Good - Mock API calls
server.use(http.get('/api/data', () => HttpResponse.json(mockData)))

// Bad - Mock internal components
jest.mock('./InternalComponent')
```

### 5. Test Accessibility
```typescript
// Good - Test keyboard navigation
const button = screen.getByRole('button')
expect(button).toHaveAccessibleName('Submit form')
fireEvent.keyDown(button, { key: 'Enter' })
```

### 6. Use Descriptive Test Names
```typescript
// Good
it('shows error message when email is invalid', () => {})

// Bad
it('works', () => {})
```

### 7. Arrange-Act-Assert Pattern
```typescript
it('updates cart total when item added', async () => {
  // Arrange
  const user = userEvent.setup()
  render(<Cart />)

  // Act
  await user.click(screen.getByRole('button', { name: /add item/i }))

  // Assert
  expect(screen.getByText(/total: \$20/i)).toBeInTheDocument()
})
```

## Coverage Goals

- **Statements:** >80%
- **Branches:** >80%
- **Functions:** >80%
- **Lines:** >80%

Focus on meaningful coverage, not just hitting percentages.
