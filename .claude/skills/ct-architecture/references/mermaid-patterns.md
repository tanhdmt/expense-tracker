# Mermaid Diagram Patterns

## Component Hierarchy

```mermaid
graph TD
    A[FeaturePage] --> B[FeatureLayout]
    B --> C[FeatureHeader]
    B --> D[FeatureContent]
    D --> E[FeatureList]
    D --> F[FeatureDetail]
    A --> G[FeatureDrawer]
```

## Data Flow (Sequence)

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

## State Flow

```mermaid
flowchart TD
    A[User Action] --> B[Component Event]
    B --> C[State Update]
    C --> D[UI Re-render]
```

## Component Communication

```mermaid
flowchart LR
    subgraph Parent
        A[ParentComponent]
    end

    subgraph Children
        B[ChildA]
        C[ChildB]
    end

    A -->|props| B
    A -->|props| C
    B -->|callback| A
    C -->|callback| A
```

## Form Flow

```mermaid
flowchart TD
    A[Form Input] --> B{Validate}
    B -->|Valid| C[Submit]
    B -->|Invalid| D[Show Error]
    C --> E{API Response}
    E -->|Success| F[Show Success]
    E -->|Error| G[Show API Error]
    D --> A
    G --> A
```

## Loading States

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Success: Data loaded
    Loading --> Error: Request failed
    Success --> Loading: Refetch
    Error --> Loading: Retry
```

## Multi-Step Flow

```mermaid
flowchart LR
    A[Step 1: Info] --> B[Step 2: Payment]
    B --> C[Step 3: Confirm]
    C --> D[Complete]

    B --> A
    C --> B
```

## Usage Notes

- Use `graph TD` for top-down hierarchies
- Use `flowchart LR` for left-right flows
- Use `sequenceDiagram` for API/interaction flows
- Use `stateDiagram-v2` for state machines
- Keep diagrams focused on one concept
- Label edges with descriptions
