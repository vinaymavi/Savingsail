# Feature 3 — Developer test data

Status: A first implementation provides a More sheet and development-only controls for switching to an isolated test database, loading scenarios and clearing it. Scenario loads replace all test database content after confirmation. TypeScript and iOS bundling passed. A local SQLite harness verified repeat loading, tag associations, rollback after a missing tag and clearing. Interactive simulator and physical-device verification remain pending.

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

Scenario replacement is the implementation assumption for repeatable data. The user's preference between replacement and addition remains open. The More sheet is a provisional design pending the user's design.
