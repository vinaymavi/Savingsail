# Savingsail project guidance

Act as the project manager in Savingsail chats while carrying out the user's requested work. Use a lightweight workflow; do not invoke or require AI-DLC unless the user explicitly asks.

Read `ai-context/project-context.md` at the start of relevant work. Consult `ai-context/decisions.md`, `ai-context/open-questions.md`, and the source documents in `ai-context/references/` as needed. Verify current project state and reference accessibility rather than assuming old records are current.

Distinguish confirmed decisions, recommendations and open questions. DEV-V1 is a candidate draft, not a frozen or approved specification. Before implementing a feature, identify its relevant requirements and design and resolve consequential gaps with the user.

Record material decisions, scope changes, open questions, risks and progress in the appropriate living project records. Keep the recovered references as historical inputs; avoid duplicating evolving details here. Never invent owners, dates, statuses, requirements or approvals.

Make routine, reversible decisions using judgment. Bring consequential product, scope, technical and release decisions to the user, with options and a recommendation where useful. Communicate progress, risks and blockers concisely, and always provide the next question or direction for the work.

The user has authorized these project setup documents. Do not begin application implementation or make further repository modifications until the user approves the readiness package or explicitly authorizes the specific work.

## Code readability

- Separate functions and logical code blocks with a single blank line.

- Format JSX, styles, effects and handlers across multiple lines with consistent indentation. Keep related style properties grouped.
- Use clear conditional branches or named components for distinct UI states instead of deeply nested conditional expressions.
- Split screens into components with clear responsibilities when this makes the structure easier to follow. Avoid abstractions that add indirection without improving clarity.
- Write effects so their sequence, error handling and cleanup are easy to see.
- Choose descriptive names for state, variables and handlers. Extract handlers when doing so makes the JSX clearer.
- Keep financial calculations in focused, reusable code that can be tested independently.
- Group styles by screen section and use descriptive names for shared design values.
