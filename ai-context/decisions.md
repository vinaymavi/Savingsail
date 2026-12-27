# Confirmed decisions

- The user accepted 20 default tags: Groceries; Dining & Drinks; Transport; Shopping; Clothing; Bills & Utilities; Rent & Housing; Home & Maintenance; Healthcare; Personal Care; Fitness & Sports; Entertainment; Subscriptions; Travel; Education; Family & Childcare; Pets; Gifts & Donations; Insurance; Taxes & Fees. They are seeded in new app databases and added once to existing app databases; developer test scenarios retain their own tags.
- For AI tagging, prefer specific existing tags, use multiple tags when each adds clear meaning, avoid unsupported assumptions, and leave tags empty when uncertain. Respect user changes to the tag list. Suggestions remain subject to user review.
- About displays the app version without a separate build number. The app version maps to a GitHub tag for the corresponding release.

These decisions were recorded in the recovered readiness package; reconcile them with original source material if it becomes available.

- Savingsail is for individual expense management on iPhone and iPad. AI must run locally; server-based AI and cloud AI fallback are not allowed.
- Manual expense entry requires amount and date; tags and description are optional. The date defaults to today and can be changed.
- Expense amounts must be greater than zero.
- Feature 2 allows future expense dates and has no user-specified maximum amount. Expense amounts support up to two decimal places.
- Store expense amounts in SQLite INTEGER as the smallest currency unit. The user chose this range and directed that existing test databases not be migrated during this initial phase.
- During Feature 2 review, a person can edit and remove drafts and add another. If any draft is invalid or a batch save fails, the entire batch remains unsaved. Closing entry discards unsaved text and drafts.
- A standalone manually entered expense saves directly from the manual form. A manually added draft within AI review stays in the batch until the person saves it.
- Feature 2 uses existing tags; creating tags during entry is deferred.
- The More feature covers the complete section and its destinations. In Tags, the plus button starts the Create tag flow using the supplied design.
- A duplicate tag name produces an error. Names are compared ignoring capitalization.
- The Create tag icon field opens an icon picker with search and selection. A top-left Done control applies a selected icon and is disabled until an icon is selected.
- Loading a developer test-data scenario replaces the existing test data.
- Insights tag totals include the full expense amount for each associated tag. An expense with multiple tags contributes its full amount to each tag's total.
- Tags on the Insights dashboard and Spending by tag sheet are not interactive.
- Bottom sheets close on an outside tap or a downward swipe. Closing expense entry discards unsaved input; entry cannot close while saving.
- Each tag has a user-selectable icon and color. The tag-management interface, available choices and defaults remain to be defined.
- The initial tag icon choices include document with text, receipt, tag, credit card and wallet. Each tag has one associated color used consistently where it is displayed.
- For a tag without a defined icon, choose a consistent icon from those five and associate a fixed color with the tag.
- Use Expo's native icon component with Apple SF Symbols for expense icons on iPhone and iPad.
- One configurable currency applies to all expenses. Changing it changes displayed currency without converting saved amounts.
- Choose the initial currency from the device region when possible; otherwise request location permission and use location if available, then fall back to USD. Permission timing and mapping remain open.
- The user identified the linked Neural Aurora Figma file as the latest design.
- Manage the project using a lightweight process without AI-DLC unless the user explicitly requests it. Coordinate as project manager in Savingsail chats.
- AI-assisted text-to-expense entry is the current priority. On 3 December the user deferred the app's dedicated speech capture and testing, noting that device dictation can provide text input. The full first-release scope remains open.
- The AI expense-entry requirements draft was reviewed and accepted for planning; its open questions and implementation approval remain outstanding. See [the draft](ai-expense-entry-draft.md).
- If an AI expense description omits the amount, show an error on the same screen indicating that no amount was provided. If AI is unavailable, ask the person to switch to manual entry.
- When no expense is found in the input, show a message and let the person decide what to do next; do not prescribe a next action.
- AI should provide its best guess for uncertain extracted details; the person reviews the details before submitting.
- React Native, Expo and TypeScript are the chosen direction for feasibility testing; final stack selection depends on the results.
- The user has an iPhone 15 Pro running iOS 27.2.1 for physical-device testing. The iPad model and OS remain unconfirmed.

- Recurring expenses are generated automatically when the app opens or returns to the foreground; missed occurrences are caught up on their scheduled dates. Pause skips paused dates; resume starts at the next boundary. Edits affect future expenses after due occurrences are processed. Weekly intervals start next Monday; monthly intervals, including every 12 months, start on the first of next month. Thereafter they repeat at the selected interval. Supported intervals are 1, 2 or 3 weeks and 1, 2, 3, 6 or 12 months.

- Deleting a recurring expense keeps all expenses already created by the rule. Due occurrences are processed before deletion; no future occurrences are generated.

- App settings use boolean toggles. The user confirmed defaults: navigation labels off; hide navigation on scroll, idle animation and haptic feedback on. Settings are saved locally and system Reduce Motion takes precedence.

- App setting defaults are inserted once during database initialization. A one-time migration fills missing settings in existing installations without overwriting saved choices. Later launches read stored values, falling back to the code default for a missing row. A toggle inserts a missing row or updates an existing row with the user-selected value. New settings require a separate migration.
