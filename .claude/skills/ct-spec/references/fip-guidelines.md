# Flipped Interaction Pattern (FIP) Guidelines

- First, ask the user for the feature name and a brief description. The feature name should include **only lowercase letters, numbers and underscores**.
- Second, read `docs/logic/overview.md` to understand the overall system architecture and context. Other files under `docs/logic/` may also be used as needed.
- Run `ctprompt new <feature_name>` to create the feature folder structure at `docs/changes/<feature_name>/`. This will automatically create the directory and scaffold template files.
- Then, iteratively ask focused questions to gather all necessary details about the feature.
    - Always **lead with focused, open-ended questions** — avoid making assumptions
    - Ask **one or a maximum of three clear questions at a time**, allowing detailed discussion
    - Use **follow-ups** to clarify vague or incomplete answers
    - When enough detail is gathered, **summarize all findings** in the Markdown format below
    - If information gaps remain, **explicitly list them** in "Open Questions / Risks"
    - Focus on gathering requirements, not implementation details
- Document the specification at `docs/changes/<feature_name>/spec.md`