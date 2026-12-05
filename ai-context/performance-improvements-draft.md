# Expenses and Insights performance improvements

Status: **Completed and accepted by the user** on 5 December 2026, based on the reported experience that performance is working as expected. The virtualized expense list and navigation changes are committed in `b9456ba`; the date index is included in the current changes. Numeric targets, comparable device timings and the checks listed below were not established or individually verified. Unimplemented proposals remain potential future improvements rather than completed work.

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

The Expenses screen uses a single virtualized FlatList with date-header and expense rows. This preserves a single scrolling surface and the existing sticky monthly summary in the implementation; individual sticky behavior, card appearance, scrolling and tag-sheet checks were not separately reported. The user supplied a scenario with 10,000 total records and 334 in the current month. No before-and-after device timing has been established for this implementation. Further database and Insights query optimization remains a possible future improvement.

The 23:40 development trace showed a 343.6 ms FlatList render and flagged changing renderItem, keyExtractor and stickyHeaderIndices references. These props are now stable across navigation-only updates. The trace does not identify its database size. The earlier trace included significant remaining-effects work whose cause is unconfirmed.

## Historical plan for returning from Insights to Expenses

The following proposals document earlier investigation; the user has accepted the current performance without requiring all of them for completion.

1. **Measure the interaction.** Use the built-in fixture with 1,000 expenses, 334 in the selected month, and both screens already loaded. Record the first Insights visit separately. On the same physical iPhone, capture touch-down to visible button feedback and touch release to the first displayed Expenses frame containing the summary and rows. Keep the starting scroll position and input method fixed. Use a frame recording or native presentation trace for visible changes and app timing marks for press callbacks, data reads and React work. A quiet interval between commits can include the time the user held the button. For a 10,000-record stress run, record its actual month count separately.
2. **Remove fixture generation from navigation.** MoreSheet renders on tab changes. In development with the test database active, it calls testScenarios() even when closed, creating all six datasets to obtain their names. List the scenario names with factory functions and construct only the chosen fixture after load confirmation. Verify zero fixture builds on tab switches and cancellation, and one on confirmed load. Measure before and after in development. For the release comparison, provision the same rows in an isolated test installation because the developer controls require __DEV__.
3. **Test whether revealing the list costs a layout pass.** The 23:54 screenshot shows roughly 11 ms of React render and 24 ms of native layout within the main commit. The Expenses list stays mounted, but its wrapper switches between flex layout and display: none. Compare that behavior with keeping both visited screens at the same dimensions and covering the inactive screen. Disable touch and accessibility on the inactive screen. Measure native layout time, visible frame latency and memory at the top of the list and after scrolling. Keep the alternative only if the device comparison shows a repeatable benefit and scroll position, sticky totals, tag sheets and VoiceOver still work.
4. **Profile data work on the actions that trigger it.** Count database calls during warm navigation, month changes and first Insights visits. Expenses reads on database, month or revision changes. A 12-month Insights selection calls readExpenses 24 times, issuing 24 joined reads and 24 whole-table counts. The daily chart also filters the selected expenses once per day on each Insights render. If Insights loading is slow, first remove redundant counts and compute daily, monthly and tag totals once per data change. If transfer remains expensive, compare purpose-built range queries. Check exact minor-unit totals and multi-tag allocation against the existing results. Validate the date index separately on month changes.
5. **Record the outcome per commit.** Compare the original baseline (`02dc3ba`), current list implementation (`b9456ba`) and each candidate with the same fixture, build configuration and device. Label any uncommitted index separately. Repeat at least 20 warm switches per configuration and report median and p95 for both visible milestones, plus any frame hitches. Use the development trace to attribute work and a release build to confirm user-visible improvements. Record scroll and memory regressions alongside timing changes. Agree on a numeric target once the baseline is repeatable.

## Change and measurement log

- Uncommitted screen visibility experiment relative to `b9456ba`. Expenses and visited Insights keep the same viewport dimensions. The inactive screen has zero opacity and is excluded from touch and accessibility. On an isolated iPhone 16 Plus development simulator with 1,000 test expenses and 334 in the month, the median from requesting a warm return to receiving the native list bounds was 37.4 ms before and 13.3 ms after. Both configurations reported a 390 × 839 pt viewport. The test alternated configurations in the order before, after, after, before, with 12 returns per block and the first two discarded. These timings cover programmatic navigation and layout measurement. Physical touch release to first displayed rows is still unmeasured. TypeScript passed. The updated scroll-position and accessibility test was inconclusive because the shared simulator no longer showed the populated list. The temporary scripted navigation ran outside the project and was stopped.

- `b9456ba` — Navigation feedback, retained screens and virtualized expense list. TypeScript and iOS bundle export passed. A follow-up simulator development trace showed a shorter React render than the initial virtualization attempt; the screenshot alone does not establish an improvement over the original baseline. Physical-device and release-build comparisons remain pending.
- Uncommitted — Added an idempotent date index after the existing amount-schema check. In a synthetic in-memory SQLite dataset of 10,000 expenses, the selected-month query changed from a table scan to an indexed date-range search; median query time across 100 runs was 0.489 ms before and 0.240 ms after for 196 matching expenses on this Mac. This is not an iPhone benchmark. An in-memory check preserved date order, tag order, records and integrity when index creation was repeated. Measure index creation cost and month-loading performance on representative existing and fresh device databases. Returning from Insights does not ordinarily issue this month query, so this index is not expected to resolve that transition directly.
