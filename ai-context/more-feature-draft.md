# More and destinations — feature draft

Status: **Grooming draft.** On 6 December the user specified that the feature covers the complete More section, including all six destinations and their functionality. Detailed behavior remains to be agreed. The user supplied annotated Penpot screenshots and confirmed the Tags plus button opens the Create tag flow.

The user subsequently deferred Reports & Export to the backlog and requested that its More option be disabled.

The user marked the Tags flow complete on 6 December. Individual device and failure-case checks were not specified.

The user marked the About screen complete on 6 December. The version-to-GitHub-tag workflow remains to be established.

## Intended navigation

- Open More from the existing bottom navigation and present the six destinations in the supplied design.
- Each destination provides a way back to More. The supplied screens show the shared bottom navigation on More, Tags, Recurring expenses and Reports & Export. Its presence on Backup & Restore, App Settings and About needs confirmation.
- Preserve development-only test database and fixture controls currently accessible through More.

## Destinations

| Destination | User request and design evidence | Decisions needed |
| --- | --- | --- |
| Tags | Display all tags with icons and colors. The plus button opens Create tag, using the supplied design with name, live preview, icon choice, background color and Create tag action. Duplicate names show an error, ignoring capitalization. The supplied design also shows tag details and editing. | Define remaining name validation, available icons and colors, edit behavior, and whether deletion is supported and how it affects expenses. |
| Recurring expenses | Add and edit recurring rules with optional tags, eight intervals, pause/resume and automatic catch-up. See decisions log for scheduling. | Interactive device, accessibility and iPad verification; background generation is not part of the agreed implementation. |
| Reports & Export | Deferred to the backlog; the More option is disabled. The design shows report periods of seven days, one month and one year. | If prioritized later, define report calculations, period boundaries, export formats and sharing. |
| Backup & Restore | Display backup and restore. The design shows Backup now, last backup and Restore backup. | Define location, format, protection, restoration and failure behavior before performing either operation. |
| App Settings | Four persistent toggles control navigation labels, hide on scroll, idle animation and haptic feedback. See decisions log for defaults. | Verify controls, scrolling, animation, Reduce Motion and haptics on devices. |
| About | Complete as marked by the user. Displays the app version and platform without a separate build number. | Establish the version-to-GitHub-tag workflow separately. |

The user chose the earlier Penpot backup and restore flow over the proposed full-screen designs; the earlier boards were restored and the new boards removed. No pre-restore safety backup or navigation prevention was requested. The backup toggle belongs at the top; enabling it opens a frequency sheet, then starts a backup, with progress and completion sheets and a completion notification. The user wants backup to continue after leaving the screen; background execution and notification behavior require validation. Clarify which controls should be disabled when backup is off: disabling manual Backup now would conflict with the earlier decision to keep it available. Backup format and failure recovery require definition and validation before implementation.

## Acceptance checks for the proposed navigation

1. More displays the six destinations and opens each enabled destination. Reports & Export is disabled. Each enabled destination returns to More.
2. Tags shows all stored tags with their saved icon and color, including an appropriate empty state.
3. The Tags plus control opens Create tag; the person can enter a name, choose an icon and background color, preview and create a tag, or cancel.
4. Recurring expenses, Reports & Export, Backup & Restore and App Settings provide their complete functionality once the decisions above are resolved.
5. The layout and navigation are checked on iPhone and iPad, including larger text and VoiceOver. Existing expense entry, Insights and development-only test data remain accessible.

## Choose an icon

- Choosing an icon from Create tag opens the supplied icon-picker screen.
- The picker presents icons in categories, allows searching by name or keyword, and lets the person select an icon.
- A Done control appears at the top left. It is disabled until an icon is selected. Tapping it applies the selection and returns to Create tag.
- The icon catalog, search matching details and behavior when leaving without selecting remain open.

## Current application

More currently opens a bottom sheet containing development-only test controls. The application already reads tags from SQLite. The screenshots depict a full More screen and destination screens, so navigation and preservation of test controls require design during implementation. No implementation is authorized by this draft alone.

## Recurring expense implementation

Initial implementation is in place. TypeScript, iOS bundling and a local SQLite catch-up check passed; device verification remains open. SQLite stores recurring rules, tag associations and an occurrence ledger. Automatic processing runs on opening or returning to the app and generates expenses transactionally. The user supplied the schedule and form designs. Interactive visual and device verification remains open. Loading a developer test-data scenario replaces recurring rules in the test database along with its other test data.

Recurring and expense entry now share the same tag picker and selected tag chips. Changes in the picker are applied with Done and discarded with Cancel. Interactive verification of both flows remains open.

Recurring rows display their tags, schedule and next date or paused status, and support the expense row swipe-to-delete and edit interaction. Deleting a rule retains its generated expenses; interactive verification remains open.

The recurring list omits its introductory subtitle. Its empty state includes an illustration and an action to create the first rule; visual verification remains open.

Recurring edit uses the supplied medium Active toggle. Its change is saved together with other edits; Cancel discards it. Due occurrences are processed before saving, and resuming starts at the next boundary. Device verification is open.

Recurring rows display the next occurrence in a lavender badge and paused status in a muted badge. Dates include the year when it differs from the current year. Visual and accessibility verification remain open.

App settings are stored in the normal local app database, including when the developer test database is active. Toggles update navigation without restarting. Visual and physical-device testing remains open.
