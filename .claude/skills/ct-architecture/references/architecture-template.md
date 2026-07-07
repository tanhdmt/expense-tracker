# Architecture Document Template

Write to `docs/changes/<feature_name>/architecture.md`:

```markdown
# Architecture: <feature-name>

## 1. Overview
High-level description of the chosen technical approach.
Explain the reasoning based on the spec and research.

---

## 2. UI Architecture

### 2.1 Component Structure

```mermaid
graph TD
    A[FeaturePage] --> B[FeatureLayout]
    B --> C[FeatureHeader]
    B --> D[FeatureContent]
    D --> E[FeatureList]
    D --> F[FeatureDetail]
    A --> G[FeatureDrawer]
```

**Component Responsibilities:**

- **FeaturePage:** Route-level component, data fetching, layout wrapper
- **FeatureLayout:** Common layout, responsive container
- **FeatureHeader:** Title, actions, filters
- **FeatureContent:** Main content area
- **FeatureList:** List rendering with virtualization
- **FeatureDetail:** Detail view for selected item
- **FeatureDrawer:** Side panel for actions

### 2.2 Design System Integration

**CRITICAL**: Get comprehensive design system guidelines before defining this section.

**Tool**: `get_clad_ui_guidelines` (from Clad-UI MCP server)

**Parameters**:
- `{ withFigmaMCP: true }` - ONLY if Figma designs are available
- `{}` or no parameters - For general Clad-UI component architecture

**Document in this section:**

**clad-ui Components Used:**
- List all Clad-UI components and their purposes
- Example: `Button`, `Card`, `Drawer`, `Input`, `Modal`, `Skeleton`

**Custom Components:**
- Document any custom components extending Clad-UI
- Example: `FeatureCard`, `FeatureForm`

**Styling Approach:**
- For Clad-UI components: Use component props only
- For typography: Use Clad-UI typography components (`<BodyPage>`, `<HeaderPage>`, `<TextLabel>`)
  - Apply `as="span"` prop when needed to avoid padding-bottom
- For custom components: Use Linaria with `theme` object from `@clad-ui/theme`

**Important Rules** (details in guidelines tool):
- NO CSS variables - always use `theme` object
- Linaria restrictions on `styled()` usage
- Typography component default behavior

### 2.3 Interactive Behaviors

**UI Logic (Component State):**
- Drawer open/close: `useState` in FeaturePage
- Active tab: `useState` in FeatureContent
- Form state: React Hook Form for validation
- Loading/error states: Derived from React Query

**Animations & Transitions:**
- Drawer: Slide from right, 300ms ease-out
- List items: Fade in on load, stagger effect
- Form submission: Button loading spinner

**User Interactions:**
1. **Add Item Flow:**
   - User clicks "Add" button
   - Drawer opens from right
   - Form displays with validation
   - On submit: Loading state → Success toast → Drawer closes

2. **Edit Item Flow:**
   - User clicks item in list
   - Detail view shows
   - Edit button opens drawer with pre-filled form
   - On submit: Optimistic update → API call → UI refresh

### 2.4 State Management Strategy

**UI State (Jotai Atoms):**
```typescript
// UI-specific state that doesn't need server sync
export const featureDrawerOpenAtom = atom(false)
export const activeTabAtom = atom<'list' | 'detail'>('list')
export const selectedItemIdAtom = atom<string | null>(null)
```

**Server State (React Query):**
```typescript
// Data from API with caching
export const useFeatureListQuery = () => {
  return useQuery({
    queryKey: ['feature', 'list'],
    queryFn: fetchFeatureList,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}
```

**Form State (React Hook Form):**
```typescript
const form = useForm<FeatureFormData>({
  resolver: zodResolver(featureSchema),
  defaultValues: { ... }
})
```

### 2.5 Loading & Error States

**Loading States:**
- Initial load: Skeleton components
- Pagination: Loading indicator at bottom
- Mutations: Button loading spinner + disabled state
- Background refetch: Subtle indicator in header

**Error States:**
- API errors: Error boundary with retry button
- Validation errors: Inline form errors
- Network errors: Toast notification with retry
- Empty state: Custom illustration with CTA

### 2.6 Responsive Design

**Breakpoints:**
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

**Adaptive Behavior:**
- Mobile: Drawer becomes full-screen modal
- Tablet: Side-by-side list and detail
- Desktop: Full feature set with drawer

---

## 3. Business Logic Architecture

### 3.1 Where Logic Lives

**Component Level (UI Logic Only):**
- Drawer open/close handlers
- Tab switching
- Form submission handlers (delegates to hooks)

**Custom Hooks (Business Logic):**
- `useFeatureCalculations()` - Price calculations, discounts
- `useFeatureValidation()` - Business rule validation
- `useFeaturePermissions()` - Role-based access checks

**Utility Functions (Pure Business Logic):**
```typescript
// utils/featureCalculations.ts
export function calculateTotal(items: Item[]): number {
  // Pure function for price calculation
}
```

### 3.2 Key Business Rules

1. **[Rule Name]:** Description
2. **[Rule Name]:** Description

### 3.3 Data Transformations

**API Response → UI Model:**
**Form Data → API Request:**

---

## 4. Data Architecture

### 4.1 API Integration

**Endpoints:**
- `GET /api/features` - List features (paginated)
- `POST /api/features` - Create feature
- `PUT /api/features/:id` - Update feature
- `DELETE /api/features/:id` - Delete feature

**Authentication:**
- Bearer token in Authorization header

**Error Handling:**
- 401: Redirect to login
- 403: Show permission error
- 404: Show not found state
- 500: Show error boundary with retry

### 4.2 Data Flow

```mermaid
sequenceDiagram
    participant User
    participant Component
    participant Hook
    participant ReactQuery
    participant API

    User->>Component: Clicks "Add Item"
    Component->>Hook: useAddItemMutation()
    Hook->>ReactQuery: mutate(data)
    ReactQuery->>API: POST /api/features
    API-->>ReactQuery: Success response
    ReactQuery-->>Hook: onSuccess callback
    Hook-->>Component: Update UI
    Component-->>User: Show success toast
```

### 4.3 Caching Strategy

**React Query Configuration:**
- `staleTime: 5 * 60 * 1000` (5 minutes)
- `cacheTime: 10 * 60 * 1000` (10 minutes)
- `refetchOnWindowFocus: true`

**Invalidation Strategy:**
- On create: Invalidate list query
- On update: Invalidate list + detail queries
- On delete: Invalidate list query, remove from cache

---

## 5. Performance Considerations

### 5.0 Critical Performance Patterns

**Waterfall Detection:**
- Use `Promise.all()` for independent operations
- Defer awaits in Server Components (Suspense boundaries)

**Bundle Optimization:**
- Direct imports: `import Button from 'clad-ui/Button'`
- Use `optimizePackageImports` in next.config.js

### 5.1 Code Splitting

- Route-based: `lazy(() => import('./pages/FeaturePage'))`
- Component-based: `lazy(() => import('./components/FeatureDrawer'))`

### 5.2 Rendering Optimization

- Virtualization for lists >100 items
- `useMemo` for expensive calculations
- `React.memo` for pure components

---

## 6. Accessibility

### 6.1 Keyboard Navigation

- All interactive elements: Tab accessible
- Drawer: ESC to close, focus trap when open
- Forms: Tab order follows visual order

### 6.2 Screen Reader Support

- Semantic HTML
- ARIA labels for icon buttons
- ARIA live regions for dynamic content

### 6.3 Focus Management

- Drawer open: Focus first input
- Drawer close: Return focus to trigger button

---

## 7. Testing Strategy

### 7.1 Unit Tests
- Business logic utils
- Data transformations
- Validation functions

### 7.2 Component Tests
- User interactions
- Conditional rendering
- Accessibility

### 7.3 Integration Tests
- Complete user flows
- API integration with mocks

---

## 8. Migration Strategy (if applicable)

1. **Feature Flag:** Deploy disabled, enable for testing
2. **Data Migration:** Backward compatible changes
3. **Rollback Plan:** Feature flag to disable

---

## 9. Monitoring & Observability

### 9.1 Metrics to Track
- Page load time (LCP)
- Interaction responsiveness (FID)
- Visual stability (CLS)
- API response times
- Error rates

---

## 10. Open Questions

_List any remaining architectural questions._

---

## Next Steps

1. Review and approve this architecture
2. Proceed to create the implementation plan
```
