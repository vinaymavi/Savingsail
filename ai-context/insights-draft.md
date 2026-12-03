# Insights — feature draft

Status: Proposed for review. The user confirmed that each associated tag receives the full expense amount. The user supplied the Penpot Insights screens; remaining scope and behavior are open.

## Goal

Help a person understand spending using expenses saved on the device.

## Penpot screen observations

The supplied light design includes a populated dashboard, a scrolled dashboard, a period selector, a full spending-by-tag sheet, Expenses filtered from Insights, and a no-expenses state. The populated dashboard shows a period label, AI summary, total spent, comparison to the previous month, spending chart, tag breakdown with See all, and budget progress. The selector shows 1, 2, 3, 6 and 12 months with Cancel and Apply. The filtered Expenses screen shows active filters, matching count and spending, Clear all, and return to Insights. These screens are design evidence; their exact calculation and interaction rules still need agreement.

## Proposed first slice

- Open Insights from the existing bottom navigation and return to Expenses.
- Select 1, 2, 3, 6 or 12 months and show total spent for the selected period.
- Show a spending trend and a breakdown by tag, with an empty state when no expenses exist.
- Refresh the results when expenses change and use the existing single-currency setting.
- Calculate from local stored expenses using exact financial arithmetic.

## Decisions needed

- Reporting periods, default period, chart style and comparison behavior.
- Treatment of untagged expenses and the denominator used for tag bars or percentages.
- The user confirmed tags on the Insights dashboard and Spending by tag sheet are not interactive. Other filtered-expense entry points remain open.
- Whether local AI-generated explanations and budget progress are included now, and their fallback behavior.
- Accessibility, iPhone/iPad layout and visual states when the user supplies the design.

## Candidate sources

DEV-050 proposes preserving the selected Insights period. DEV-105 proposes approved AI-generated insights. DEV-054–056 discuss refreshing data and consistent totals. DEV-V1 is a candidate register and the original detailed requirements remain unavailable.

## Proposed checks

- Period boundaries include the correct expense dates, including year changes.
- Totals match saved expenses and stay exact for decimal amounts.
- Empty periods show the empty state and changes to expenses refresh the results.
- Each tag total includes the full amount of each linked expense; the overall total counts each expense once. Test untagged expenses once their treatment is agreed.
- The screen is usable offline and accessible on supported iPhone and iPad devices.
