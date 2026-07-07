# Figma-to-Architecture Workflow

This section only applies when Figma designs are available from spec.md or provided during architecture phase.

## Step 1: Get Clad-UI Guidelines with Figma Context

**Tool**: `get_clad_ui_guidelines` (from Clad-UI MCP server)
**Parameters**: `{ withFigmaMCP: true }` — ONLY when Figma designs are present

This tool provides comprehensive Figma-to-Architecture guidelines, including:
- Complete workflows for analyzing Figma designs
- Mapping to component architecture
- Defining technical implementation strategies

## Step 2: Follow Figma-to-Architecture Workflow

Follow the complete workflow provided by the guidelines tool. It contains detailed instructions for:
- Extracting Figma data
- Identifying patterns
- Mapping to Clad-UI components
- Documenting the architecture

## Step 3: Document Figma Analysis in Architecture

When embedding Figma analysis in the architecture document, use this format:

```markdown
## Figma Design Analysis

**Source**: [Figma Link](URL)
**Node ID**: `17166:90215`
**Node Name**: [Node name/path from Figma]

### Screenshot
![Component Screenshot](screenshot from Figma MCP)

### Component Structure
[Component hierarchy details from Figma]

### Clad-UI Component Mapping

**Matched Component**: `ComponentName` from Clad-UI
**Import**: `import { ComponentName } from 'clad-ui'`

**Figma State → Clad-UI Props**:
| Figma Element | Figma State | Clad-UI Prop | Value |
|---------------|-------------|--------------|-------|
| Border color | Red (#f0325e) | `status` | `"error"` |
| Label asterisk | Red * visible | `required` | `true` |
| Label text | "Giá" | `label` | `"Giá"` |
| Help text | Error message | `helpText` | `"Error message text"` |
| Input value | "240.000.000" | `value` | `"240.000.000"` |
| Suffix | "đ" | `suffix` | `"đ"` |

**Component Usage**:
```tsx
<ComponentName
  label="Label text"
  required={true}
  status="error"
  helpText="Help text"
  value="Value"
/>
```

### Visual Properties
Document colors, typography, and spacing from Figma for reference.

**Reference the guidelines from** `get_clad_ui_guidelines` (with `withFigmaMCP: true`) for:
- Design token mapping
- Typography guidelines
- Custom styling rules
- Linaria best practices

### Interactive States
Document all states visible in Figma:
- Default: [details]
- Error: [details]
- Hover: [details if available]
- Active: [details if available]
- Disabled: [details if available]
- Focused: [details if available]

### Design Tokens Validation
Use `validate_clad_ui_usage` tool to validate component implementation.
```

## If Figma MCP is Not Available

- Inform user that Figma MCP is not configured
- Ask user to manually provide design specifications:
  - Screenshots
  - Component specifications
  - Design tokens
  - Interaction requirements
