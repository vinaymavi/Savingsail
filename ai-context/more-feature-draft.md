# More and destinations — feature draft

Status: **Grooming draft.** On 6 December the user specified that the feature covers the complete More section, including all six destinations and their functionality. Detailed behavior remains to be agreed. The user supplied annotated Penpot screenshots and confirmed the Tags plus button opens the Create tag flow.

## Intended navigation

- Open More from the existing bottom navigation and present the six destinations in the supplied design.
- Each destination provides a way back to More. The supplied screens show the shared bottom navigation on More, Tags, Recurring expenses and Reports & Export. Its presence on Backup & Restore, App Settings and About needs confirmation.
- Preserve development-only test database and fixture controls currently accessible through More.

## Destinations

| Destination | User request and design evidence | Decisions needed |
| --- | --- | --- |
| Tags | Display all tags with icons and colors. The plus button opens Create tag, using the supplied design with name, live preview, icon choice, background color and Create tag action. Duplicate names show an error, ignoring capitalization. The supplied design also shows tag details and editing. | Define remaining name validation, available icons and colors, edit behavior, and whether deletion is supported and how it affects expenses. |
| Recurring expenses | Display recurring expenses. The design shows an add control and an example with description, amount and interval. | Define recurring data, creation and editing, scheduling and generated expense behavior. There is no recurring-expense store identified in the current application. |
| Reports & Export | Display reports and exports. The design shows report periods of seven days, one month and one year. | Define report calculations, period boundaries, export formats and sharing. |
| Backup & Restore | Display backup and restore. The design shows Backup now, last backup and Restore backup. | Define location, format, protection, restoration and failure behavior before performing either operation. |
| App Settings | Display app settings. The design shows navigation labels, hide navigation on scroll, idle animation and haptic feedback. | Define which settings are actionable and their defaults and persistence. |
| About | Display Expense Manager information. The design shows app version, build and platform. | Confirm whether to show the design's Expense Manager label or the Savingsail product name. |

## Acceptance checks for the proposed navigation

1. More displays the six destinations and opens the selected destination. Each destination returns to More.
2. Tags shows all stored tags with their saved icon and color, including an appropriate empty state.
3. The Tags plus control opens Create tag; the person can enter a name, choose an icon and background color, preview and create a tag, or cancel.
4. Recurring expenses, Reports & Export, Backup & Restore, App Settings and About provide their complete functionality once the decisions above are resolved.
5. The layout and navigation are checked on iPhone and iPad, including larger text and VoiceOver. Existing expense entry, Insights and development-only test data remain accessible.

## Choose an icon

- Choosing an icon from Create tag opens the supplied icon-picker screen.
- The picker presents icons in categories, allows searching by name or keyword, and lets the person select an icon.
- A Done control appears at the top left. It is disabled until an icon is selected. Tapping it applies the selection and returns to Create tag.
- The icon catalog, search matching details and behavior when leaving without selecting remain open.

## Current application

More currently opens a bottom sheet containing development-only test controls. The application already reads tags from SQLite. The screenshots depict a full More screen and destination screens, so navigation and preservation of test controls require design during implementation. No implementation is authorized by this draft alone.
