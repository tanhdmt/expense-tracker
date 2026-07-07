

# Frontend Testing Guide

This guide provides patterns for writing comprehensive tests for React/Next.js applications with proper mocking, setup, and test organization.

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

**✅ DO Test:**
- User interactions (clicks, typing, form submissions)
- Component rendering with different props
- Conditional rendering (loading, error, empty states)
- Accessibility (ARIA labels, keyboard navigation)
- Business logic (calculations, validations, transformations)
- API integration (with mocked responses)
- User workflows (multi-step flows)

**❌ DON'T Test:**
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

---

## Unit Tests (Business Logic & Utils)

### Purpose
Test pure functions, calculations, and business logic in isolation.

### Example: Utility Function Tests

```typescript
// utils/calculations.ts
export function calculateDiscount(
  price: number,
  discountPercent: number
): number {
  if (price < 0 || discountPercent < 0 || discountPercent > 100) {
    throw new Error('Invalid input')
  }
  return price * (1 - discountPercent / 100)
}

// utils/calculations.test.ts
import { calculateDiscount } from './calculations'

describe('calculateDiscount', () => {
  it('calculates discount correctly', () => {
    expect(calculateDiscount(100, 10)).toBe(90)
    expect(calculateDiscount(50, 20)).toBe(40)
  })

  it('handles 0% discount', () => {
    expect(calculateDiscount(100, 0)).toBe(100)
  })

  it('handles 100% discount', () => {
    expect(calculateDiscount(100, 100)).toBe(0)
  })

  it('throws error for negative price', () => {
    expect(() => calculateDiscount(-10, 10)).toThrow('Invalid input')
  })

  it('throws error for invalid discount percent', () => {
    expect(() => calculateDiscount(100, -10)).toThrow('Invalid input')
    expect(() => calculateDiscount(100, 110)).toThrow('Invalid input')
  })
})
```

---

## Component Tests (React Testing Library)

### Purpose
Test components from the user's perspective - what they see and how they interact.

### Setup Pattern

```typescript
// components/UserCard/UserCard.test.tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { UserCard } from './UserCard'

describe('UserCard', () => {
  const defaultProps = {
    user: {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      role: 'admin'
    },
    onEdit: jest.fn(),
    onDelete: jest.fn()
  }

  it('renders user information', () => {
    render(<UserCard {...defaultProps} />)

    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('john@example.com')).toBeInTheDocument()
    expect(screen.getByText('admin')).toBeInTheDocument()
  })

  it('calls onEdit when edit button is clicked', async () => {
    const user = userEvent.setup()
    const onEdit = jest.fn()

    render(<UserCard {...defaultProps} onEdit={onEdit} />)

    await user.click(screen.getByRole('button', { name: /edit/i }))

    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(onEdit).toHaveBeenCalledWith(defaultProps.user)
  })

  it('shows loading state', () => {
    render(<UserCard {...defaultProps} isLoading />)

    expect(screen.getByTestId('skeleton')).toBeInTheDocument()
    expect(screen.queryByText('John Doe')).not.toBeInTheDocument()
  })

  it('shows error state', () => {
    const error = 'Failed to load user'
    render(<UserCard {...defaultProps} error={error} />)

    expect(screen.getByText(error)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument()
  })

  it('is accessible', () => {
    const { container } = render(<UserCard {...defaultProps} />)

    // Check for proper ARIA labels
    expect(screen.getByRole('article')).toHaveAccessibleName('User card for John Doe')

    // Check for keyboard navigation
    const editButton = screen.getByRole('button', { name: /edit/i })
    expect(editButton).toHaveAttribute('tabIndex', '0')
  })
})
```

### Query Priority (Use in this order)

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

---

## Form Testing

```typescript
// components/LoginForm/LoginForm.test.tsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginForm } from './LoginForm'

describe('LoginForm', () => {
  it('submits form with valid credentials', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn()

    render(<LoginForm onSubmit={onSubmit} />)

    // Fill out form
    await user.type(screen.getByLabelText(/email/i), 'test@example.com')
    await user.type(screen.getByLabelText(/password/i), 'password123')

    // Submit
    await user.click(screen.getByRole('button', { name: /log in/i }))

    // Assert
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123'
      })
    })
  })

  it('shows validation errors for invalid email', async () => {
    const user = userEvent.setup()

    render(<LoginForm onSubmit={jest.fn()} />)

    await user.type(screen.getByLabelText(/email/i), 'invalid-email')
    await user.click(screen.getByRole('button', { name: /log in/i }))

    expect(await screen.findByText(/invalid email format/i)).toBeInTheDocument()
  })

  it('disables submit button while submitting', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn(() => new Promise(resolve => setTimeout(resolve, 1000)))

    render(<LoginForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText(/email/i), 'test@example.com')
    await user.type(screen.getByLabelText(/password/i), 'password123')

    const submitButton = screen.getByRole('button', { name: /log in/i })
    await user.click(submitButton)

    expect(submitButton).toBeDisabled()
    expect(submitButton).toHaveTextContent(/logging in/i)
  })
})
```

---

## Custom Hook Testing

```typescript
// hooks/useCounter.ts
import { useState, useCallback } from 'react'

export function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue)

  const increment = useCallback(() => setCount(c => c + 1), [])
  const decrement = useCallback(() => setCount(c => c - 1), [])
  const reset = useCallback(() => setCount(initialValue), [initialValue])

  return { count, increment, decrement, reset }
}

// hooks/useCounter.test.ts
import { renderHook, act } from '@testing-library/react'
import { useCounter } from './useCounter'

describe('useCounter', () => {
  it('initializes with default value', () => {
    const { result } = renderHook(() => useCounter())
    expect(result.current.count).toBe(0)
  })

  it('initializes with custom value', () => {
    const { result } = renderHook(() => useCounter(10))
    expect(result.current.count).toBe(10)
  })

  it('increments count', () => {
    const { result } = renderHook(() => useCounter(0))

    act(() => {
      result.current.increment()
    })

    expect(result.current.count).toBe(1)
  })

  it('decrements count', () => {
    const { result } = renderHook(() => useCounter(5))

    act(() => {
      result.current.decrement()
    })

    expect(result.current.count).toBe(4)
  })

  it('resets to initial value', () => {
    const { result } = renderHook(() => useCounter(10))

    act(() => {
      result.current.increment()
      result.current.increment()
    })

    expect(result.current.count).toBe(12)

    act(() => {
      result.current.reset()
    })

    expect(result.current.count).toBe(10)
  })
})
```

---

## API Mocking with MSW

### Setup

```typescript
// test/server.ts
import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'

export const handlers = [
  http.get('/api/users', () => {
    return HttpResponse.json({
      users: [
        { id: '1', name: 'John Doe', email: 'john@example.com' },
        { id: '2', name: 'Jane Smith', email: 'jane@example.com' }
      ]
    })
  }),

  http.post('/api/users', async ({ request }) => {
    const body = await request.json()
    return HttpResponse.json({
      user: { id: '3', ...body }
    }, { status: 201 })
  }),

  http.delete('/api/users/:id', ({ params }) => {
    return HttpResponse.json({ success: true })
  })
]

export const server = setupServer(...handlers)

// test/setup.ts
import { server } from './server'

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

### Usage in Tests

```typescript
// components/UserList/UserList.test.tsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/server'
import { UserList } from './UserList'

describe('UserList', () => {
  it('renders users from API', async () => {
    render(<UserList />)

    expect(await screen.findByText('John Doe')).toBeInTheDocument()
    expect(await screen.findByText('Jane Smith')).toBeInTheDocument()
  })

  it('shows error when API fails', async () => {
    server.use(
      http.get('/api/users', () => {
        return HttpResponse.json(
          { error: 'Server error' },
          { status: 500 }
        )
      })
    )

    render(<UserList />)

    expect(await screen.findByText(/failed to load users/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument()
  })

  it('shows loading state', () => {
    render(<UserList />)

    expect(screen.getByTestId('skeleton-list')).toBeInTheDocument()
  })

  it('deletes user on delete button click', async () => {
    const user = userEvent.setup()

    render(<UserList />)

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
    })

    const deleteButtons = screen.getAllByRole('button', { name: /delete/i })
    await user.click(deleteButtons[0])

    await waitFor(() => {
      expect(screen.queryByText('John Doe')).not.toBeInTheDocument()
    })
  })
})
```

---

## Testing with Jotai Atoms

```typescript
// store/userAtoms.ts
import { atom } from 'jotai'

export const userAtom = atom({ id: '', name: '', email: '' })
export const isLoggedInAtom = atom(false)

// components/UserProfile/UserProfile.test.tsx
import { render, screen } from '@testing-library/react'
import { Provider } from 'jotai'
import { useHydrateAtoms } from 'jotai/utils'
import { UserProfile } from './UserProfile'
import { userAtom } from '@/store/userAtoms'

function TestProvider({ initialValues, children }: any) {
  useHydrateAtoms(initialValues)
  return children
}

function renderWithAtoms(ui: React.ReactElement, initialValues: any) {
  return render(
    <Provider>
      <TestProvider initialValues={initialValues}>
        {ui}
      </TestProvider>
    </Provider>
  )
}

describe('UserProfile', () => {
  it('displays user information from atom', () => {
    const user = { id: '1', name: 'John Doe', email: 'john@example.com' }

    renderWithAtoms(
      <UserProfile />,
      [[userAtom, user]]
    )

    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('john@example.com')).toBeInTheDocument()
  })
})
```

---

## Integration Tests

```typescript
// __tests__/integration/checkout-flow.test.tsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CheckoutPage } from '@/app/checkout/page'

describe('Checkout Flow', () => {
  it('completes full checkout process', async () => {
    const user = userEvent.setup()

    render(<CheckoutPage />)

    // Step 1: Fill shipping information
    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/address/i), '123 Main St')
    await user.type(screen.getByLabelText(/city/i), 'New York')
    await user.click(screen.getByRole('button', { name: /continue to payment/i }))

    // Step 2: Enter payment information
    await waitFor(() => {
      expect(screen.getByLabelText(/card number/i)).toBeInTheDocument()
    })

    await user.type(screen.getByLabelText(/card number/i), '4111111111111111')
    await user.type(screen.getByLabelText(/expiry/i), '12/25')
    await user.type(screen.getByLabelText(/cvv/i), '123')
    await user.click(screen.getByRole('button', { name: /place order/i }))

    // Step 3: Verify success
    await waitFor(() => {
      expect(screen.getByText(/order confirmed/i)).toBeInTheDocument()
      expect(screen.getByText(/order #/i)).toBeInTheDocument()
    })
  })
})
```

---

## Best Practices

### 1. Use Semantic Queries
```typescript
// ✅ Good - Accessible
screen.getByRole('button', { name: /submit/i })

// ❌ Bad - Implementation detail
screen.getByTestId('submit-btn')
```

### 2. Wait for Asynchronous Changes
```typescript
// ✅ Good - Wait for element
expect(await screen.findByText('Loaded')).toBeInTheDocument()

// ❌ Bad - Race condition
expect(screen.getByText('Loaded')).toBeInTheDocument()
```

### 3. Test User Behavior, Not Implementation
```typescript
// ✅ Good - Test what user sees
expect(screen.getByText(/5 items in cart/i)).toBeInTheDocument()

// ❌ Bad - Test internal state
expect(component.state.itemCount).toBe(5)
```

### 4. Mock Only External Dependencies
```typescript
// ✅ Good - Mock API calls
server.use(http.get('/api/data', () => HttpResponse.json(mockData)))

// ❌ Bad - Mock internal components
jest.mock('./InternalComponent')
```

### 5. Test Accessibility
```typescript
// ✅ Good - Test keyboard navigation
const button = screen.getByRole('button')
expect(button).toHaveAccessibleName('Submit form')
fireEvent.keyDown(button, { key: 'Enter' })
```

### 6. Use Descriptive Test Names
```typescript
// ✅ Good
it('shows error message when email is invalid', () => {})

// ❌ Bad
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

---

## Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage

# Run specific test file
pnpm test UserCard.test.tsx
```

---

## Coverage Goals

- **Statements:** >80%
- **Branches:** >80%
- **Functions:** >80%
- **Lines:** >80%

Focus on meaningful coverage, not just hitting percentages.
