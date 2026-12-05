# Feature: Automated testing foundation

Status: **Planned; implementation not started.** The user requested creation of this feature, not implementation.

## Goal

Establish a repeatable, automation-first testing approach for Savingsail's current functionality and a way to add coverage for future features. Begin with local execution on the developer's Mac.

## Planned work

- Add an Expo-compatible Jest and React Native Testing Library setup for financial logic and component behavior.
- Add integration tests against real, disposable SQLite databases, covering exact amounts, validation, month boundaries, tag associations, transactional saves and rollback, and Insights totals.
- Add Maestro simulator journeys for expense entry, tag selection, Expenses and Insights. Use isolated test installations and synthetic data; cover navigation, bottom sheets and the icon-scrolling regression. Use XCTest when native iOS interaction requires it.
- Test AI success, failure and unavailable states with a mocked native module. Keep a separate synthetic evaluation set for the real on-device model on a physical device; no server-based AI or cloud fallback.
- Document local commands, test ownership and a matrix for iPhone, iPad, accessibility, offline use and release regression. Backup, restore and dedicated speech checks depend on future product decisions.
- Record results and update the living project context as implementation progresses. Preserve the user's completed status for performance and developer fixtures.

## Acceptance criteria

1. Documented automated checks run locally on the Mac.
2. Financial and database tests use synthetic data and do not modify real expense data.
3. Key simulator journeys run against an isolated test installation and report useful failures.
4. Mocked, simulator and physical-device AI checks are clearly distinguished.
5. Release gaps, including the unconfirmed iPad and OS matrix, remain visible.

## Dependencies and open questions

- Verify test-tool versions against the installed Expo SDK before setup. Maestro needs a compatible Java runtime and CLI; neither was installed as part of this feature record.
- Hosted CI, its costs and signing configuration remain later decisions.
- The supported device matrix, numeric performance targets and AI quality thresholds are not yet approved.
- This feature record does not approve changes to release scope or unresolved product behavior.
