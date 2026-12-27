# Confirmed decisions

- Expense search and filtering should stay simple and will not use AI or natural-language interpretation. The supported search fields, filters and interactions remain to be decided. This supersedes the AI search proposals in the historical DEV-V1 candidate register.
- Expense filtering uses a yearly window. When filtering is active, the Expenses screen's monthly dropdown changes to a yearly dropdown, initially set to the year of the month being viewed. Clearing all filters restores the month and year selected before filtering began, even if the filtering year changed.
- When filtering by multiple tags, an expense matches if it has any selected tag. When both tags and an amount condition are selected, an expense must satisfy both the tag and amount conditions.
- Reopening the expense filter sheet shows the currently applied choices. Changes take effect only when Apply filters is tapped; Cancel discards changes made in the sheet and preserves the applied filters.
- Clear all in the expense filter sheet clears the pending choices only. Apply filters commits the clearing and returns to monthly browsing; Cancel retains the previously applied filters.
- The expense amount filter supports one comparison at a time: greater than, equal to, or less than. Greater than and less than are strict comparisons and exclude the entered amount itself.
- The expense amount filter accepts whole numbers only; decimal input is not allowed. Validation for an incomplete amount condition remains open.
- Keep applied expense filters and the selected filter year when navigating away and returning to Expenses. Reset them when the app is closed and reopened.

- Backup planning: use a single text-based backup file in iCloud, automatically updated when the app opens or returns to the foreground and a backup is due. Offer weekly, two-week and monthly frequencies, plus Backup now. Include expenses, tags, recurring expenses and app settings. Restore replaces all current Savingsail data and warns before replacement if local data exists. Backup format and implementation remain to be agreed.
- Automatic backup is off by default; the user turns it on and chooses a frequency.
- If a scheduled backup cannot complete because iCloud is unavailable, retain the last successful backup and retry when the app next opens or returns to the foreground. Design updates to avoid replacing a valid backup with an incomplete file; verify the actual iCloud behavior during implementation.
- Show the date and time of the last successful backup and whether a new backup is pending or failed on the Backup & Restore screen.
- If no successful backup exists, show “No backup yet” instead of a date and time.
- Backup now is available even when automatic backup is off. Savingsail manages the single backup in an app-managed iCloud container. After a failed attempt, retry using a fresh snapshot of current local data; clean up temporary files when safe and retain the last successful backup. The iCloud synchronization and replacement guarantees require verification.
- Enabling automatic backup starts the first backup immediately.
- Weekly backups are scheduled for Sunday; two-week backups are scheduled on Sundays every two weeks. Automatic backup must be enabled manually after restore. The user requested no additional app-level backup protection beyond iCloud's default protection; verify actual iCloud behavior and communicate it accurately.
- Keep one uniquely named iCloud backup file per device, identifying its source; a device must not overwrite another device's backup. This supersedes the earlier single shared file proposal. Each device's own file is updated by its subsequent backups.
- Restore presents available device backups for selection, showing the latest device name and backup time. Include a stable app-generated identifier where available to distinguish similarly named devices; identifier persistence after reinstall and device-name availability need technical verification. This supports manual transfer, not automatic synchronization.
- Enabling automatic backup or changing its frequency starts a backup immediately, then follows the configured calendar schedule. Restore uses a clear professional replacement warning. Users cannot delete backup files in the app. Show a generic error when a listed backup is unavailable. The user wants an iCloud financial-data privacy disclosure; placement remains to be agreed.
- For the two-week frequency, the first scheduled backup is the second Sunday after enabling or changing the frequency, followed by every other Sunday. The immediate backup is separate.
- Turning on the backup toggle opens a bottom sheet with weekly, every two weeks and monthly choices. Choosing a frequency saves it, enables the toggle and starts the first backup. The user wants backup to continue after leaving the screen and a notification when it completes; iOS background execution and notification behavior require validation.
- A manual Backup now does not reset or postpone the configured automatic backup schedule.
- Automatic backups strictly follow the configured schedule; late or manual backups do not shift it. Backups due while the app is closed are attempted when it next opens or returns to the foreground. Monthly backups are due on the last day of each calendar month.
- The user chose to restore the earlier Backup & Restore designs, including their bottom-sheet flow, in place of the newly proposed full-screen flow. Do not add a pre-restore safety backup. Do not prevent navigation away while backup or restore is in progress; the operation's behavior after leaving or interruption still needs technical validation.

- The user accepted 20 default tags: Groceries; Dining & Drinks; Transport; Shopping; Clothing; Bills & Utilities; Rent & Housing; Home & Maintenance; Healthcare; Personal Care; Fitness & Sports; Entertainment; Subscriptions; Travel; Education; Family & Childcare; Pets; Gifts & Donations; Insurance; Taxes & Fees. They are seeded in new app databases and added once to existing app databases; developer test scenarios retain their own tags.
- For AI tagging, prefer specific existing tags, use multiple tags when each adds clear meaning, avoid unsupported assumptions, and leave tags empty when uncertain. Respect user changes to the tag list. Suggestions remain subject to user review.

- The navigation button leads to the Insights dashboard from Expenses, and to Expenses from the dashboard and More screens, including More destinations.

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
