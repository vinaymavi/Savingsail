# Expenses and Insights performance improvements

Status: The user authorized the performance feature and requested expense-list virtualization first. The first virtualized-list implementation is in progress; measurable targets and device validation remain open.

## Goal

Keep Expenses and Insights responsive as the number of saved expenses grows, while preserving existing financial calculations and screen behavior.

## Proposed scope

1. Measure a baseline on a physical iPhone using the existing 300-entry and 1,000-entry developer fixtures. Record screen opening and switching times, scrolling responsiveness, tag-sheet interaction and memory. Also measure the Insights periods, including 12 months; supplement the fixtures with data across the full comparison period if needed.
2. Virtualize the expense list so off-screen rows do not all need to be mounted. Preserve date grouping, descending order, daily subtotals, the sticky monthly summary, accessibility and the persistent bottom navigation.
3. Improve month queries with an appropriate database index and verify the query plan. Ensure existing databases receive the index safely without changing or losing data.
4. Reduce Insights database reads and transferred data with purpose-built queries or aggregation where justified by measurement. Keep correct current and previous periods, daily and monthly charts, and exact amounts. Overall totals count each expense once; each associated tag receives the full amount of that expense.
5. Avoid repeating Insights calculations and rebuilding the expense list for unrelated sheet interactions. Preserve the existing tag-sheet behavior and refresh results after data changes.
6. Repeat the baseline measurements under the same conditions and compare results. Check the first visit separately from subsequent screen switches; retain selection and current data across navigation.

## Acceptance checks

- Expenses show the same entries, order, grouping, daily and monthly totals, tag appearances and interactions before and after the change. Large lists scroll and the tag sheet opens without rendering defects.
- Insights totals, previous-period comparisons, chart buckets and tag totals match the existing financial rules, including untagged expenses, multiple tags, empty periods and month/year boundaries. Amounts retain exact two-decimal precision.
- Data refreshes after saving expenses, changing the selected month or period, and switching test databases. Verify behavior across a month boundary and app foregrounding.
- Existing data survives schema/index changes and the app remains usable offline. Verify on a populated existing database and a fresh database.
- Compare before-and-after device measurements for the same scenarios, including screen opening, switching, scrolling and memory. Record test device, build type, dataset and results; simulator results alone do not establish device performance.
- Check VoiceOver, large text and the current iPhone layout; test iPad when a representative device is available. Automated tests cover financial aggregation and database query results, with interaction checks on device.

## Open decisions and dependencies

- Agree measurable response-time, scrolling and memory targets after obtaining a baseline; no target is currently confirmed.
- Confirm the representative iPad model and OS, and whether additional larger datasets are required. The existing 1,000-entry fixture spans three months, so it does not cover a fully populated 12-month comparison by itself.
- Select the list, index and aggregation implementation after profiling. Preserve the existing design and functionality; this feature does not authorize changes to product rules or release scope.
- The existing 300-entry and 1,000-entry fixtures are developer-only and use an isolated test database.

## Virtualization progress

The Expenses screen uses a single virtualized FlatList with date-header and expense rows. This preserves a single scrolling surface and the existing sticky monthly summary in the implementation; actual sticky behavior, card appearance, scrolling and tag-sheet interaction still require device verification. The user supplied a scenario with 10,000 total records and 334 in the current month. No before-and-after device timing has been established for this implementation. Database and Insights query optimization remain subsequent work.

The 10,000-record return-to-Expenses development trace showed a long FlatList render and flagged changing renderItem, keyExtractor and stickyHeaderIndices references. These props are now stable across navigation-only updates. The earlier trace included significant remaining-effects work whose cause is unconfirmed; repeat the same scenario and compare a release build before claiming an improvement.
