# Specification Template

Write to `docs/changes/<feature_name>/spec.md`:

```markdown
# Specification: <Feature Name>

## 1. Problem Statement
_What problem does this feature solve? Why is it needed?_

## 2. Goals
_What should this feature achieve?_

## 3. Non-Goals
_What is explicitly out of scope?_

## 4. User Stories (if applicable)
_As a [user], I want [action] so that [benefit]_

## 5. UI/UX Requirements

### Design Reference
- Figma link: [link or "N/A - no UI changes"]
- Design system: clad-ui components to use
- Responsive requirements: Mobile, Tablet, Desktop

### User Interactions
- How users trigger the feature
- Interactive elements (buttons, forms, modals, drawers)
- Loading states
- Error states
- Empty states
- Success feedback

### Accessibility Requirements
- Keyboard navigation
- Screen reader support
- ARIA labels
- Focus management

## 6. Business Logic Requirements

### Rules & Calculations
- Business rules that apply
- Data transformations
- Validations

### Permissions & Authorization
- Who can access this feature
- Role-based restrictions

## 7. Data Requirements

### API Integration
- Endpoints needed (existing or new)
- Request/response schemas
- Authentication requirements

### State Management
- What data needs to be cached
- Real-time requirements
- Sync requirements

## 8. Functional Requirements
- [ ] Requirement 1
- [ ] Requirement 2

## 9. Non-Functional Requirements
- **Performance:** Load time, interaction responsiveness
- **Reliability:** Error handling, fallbacks
- **Security:** Data validation, sanitization
- **Accessibility:** WCAG compliance level
- **Browser Support:** Target browsers and versions
- **Mobile:** Touch interactions, viewport considerations

## 10. Dependencies & Integrations
_List npm packages, APIs, services, external systems, or third-party integrations the feature depends on._

## 11. Impact & Considerations
_Affected pages/components, breaking changes, migration needs, etc._

## 12. Success Metrics
_How to measure success (e.g., user engagement, performance benchmarks, conversion rates, etc.)_

## 13. Open Questions / Risks
_List unresolved points or potential risks._
```

## Template Usage Notes

- Fill in all sections that apply
- Mark non-applicable sections as "N/A" with brief reason
- Use checkboxes for functional requirements (trackable)
- Include specific numbers where possible (performance targets, browser versions)
- List concrete examples in business logic section
