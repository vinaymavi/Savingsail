# Feature 3 — Developer test data

Status: Proposal for future implementation. The user liked the idea and asked to save it for later. Implementation has not been authorized in this conversation.

## Goal

Make it easy to exercise empty and populated Savingsail screens with repeatable synthetic expenses and tags.

## Proposed developer workflow

- Provide development-only controls in More → Developer tools, showing the active database name.
- Offer actions to load current-month data, load data across multiple months and years, and clear test data.
- Reload the active Expenses view after data changes.
- Keep named scenarios as readable TypeScript fixtures with synthetic values. Use relative dates where a scenario needs to remain in the current month.
- Use a separate development database. Load and clear expenses, tags and their associations together in a transaction. Reuse the normal validation and saving path where practical.

## Proposed acceptance criteria

1. The developer can see the active database and load each scenario.
2. Current-month records appear in the current month, and records spanning months appear under their corresponding selected month.
3. Loading the same scenario again produces the same dataset without duplicates.
4. Clearing test data returns the app to the applicable empty state.
5. If a load or clear operation fails, the app reports the failure and leaves the database consistent.
6. Developer controls are unavailable in production mode.

## Dependencies and open decisions

Feature 1 supplies the Expenses screen and month-based reads. Feature 2 supplies expense and tag persistence.

Should loading a scenario replace the previous test scenario or add to the existing test data? Replacing it is recommended for predictable results; the user has not yet selected an option. Exact fixture values, the developer-screen design, database isolation details and implementation timing remain open.
