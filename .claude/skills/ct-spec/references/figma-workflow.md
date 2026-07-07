# Figma Design Integration Workflow

## Automatic Figma Link Detection

When you detect a Figma URL in user messages, automatically fetch design data using Figma MCP.

### Figma URL Patterns
- `https://www.figma.com/file/...`
- `https://www.figma.com/design/...`
- `https://figma.com/board/...` (FigJam)
- `https://figma.com/file/...`

### Node ID Extraction
- From URL: `?node-id=1-2` → Extract as `1:2`
- From URL: `?node-id=17166-90215` → Extract as `17166:90215`

## Integration Workflow

### Step 1: Get Complete Figma Integration Workflow

**Tool**: `get_clad_ui_guidelines` (from Clad-UI MCP server)
**Parameters**: `{ withFigmaMCP: true }`

This tool provides the complete workflow for:
- Extracting Figma design data using Figma MCP tools
- Analyzing and matching Clad-UI components using Clad-UI MCP tools
- Mapping visual properties to design tokens and component props

### Step 2: Follow the Workflow

Follow the complete workflow provided by the guidelines tool. It contains detailed instructions for all necessary steps.

### Step 3: Document Findings

Extract and document in the `## 5. UI/UX Requirements` section:

**UI Components:**
- List all components and their hierarchy

**Visual Requirements:**
- Colors (use design tokens)
- Typography (font sizes, weights, line heights)
- Spacing tokens

**Interaction Patterns:**
- Hover states
- Variants
- Transitions

**Responsive Behavior:**
- Breakpoints
- Layout adaptations

**Clad-UI Component Mapping:**
- Which Clad-UI components match the design
- Props needed to achieve the design

## If Figma MCP is Not Available

Inform the user:
```
Figma MCP is not configured. To enable automatic design analysis, add Figma MCP to mcp.json and set FIGMA_PERSONAL_ACCESS_TOKEN.
```

Ask user to manually provide:
- Screenshots of the designs
- Component specifications
- Design tokens (colors, typography, spacing)
- Interaction requirements
