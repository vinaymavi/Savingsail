# Savingsail project context

The user decided that expense search and filtering should stay simple and will not use AI or natural-language interpretation. Supported fields, filters and interactions remain to be defined; the historical DEV-V1 AI search proposals are superseded.

The user chose a yearly window for expense filtering: the Expenses screen's monthly dropdown changes to a yearly dropdown when filtering is active, initially using the year of the month being viewed. Clearing all filters restores the month and year selected before filtering began, even if the filtering year changed.

Expense filters match any selected tag; when a tag selection and an amount condition are both present, an expense must satisfy both.

The expense filter sheet reopens with the currently applied choices. Apply filters commits changes; Cancel discards changes made in the sheet and preserves the applied filters.

Clear all inside the expense filter sheet clears its pending choices; Apply commits that clearing, while Cancel preserves the previously applied filters.

The expense amount filter allows one comparison at a time: greater than, equal to, or less than; greater than and less than exclude the entered amount itself.

The amount entered for expense filtering must be a whole number; decimal input is not allowed. Handling an incomplete amount condition remains open.

Applied expense filters and the selected filter year survive navigation away and back, but reset when the app is closed and reopened.

The user marked the About screen complete on 6 December. A release tagging convention and automation remain separate open work.

The user chose to show only the app version in About and map that version to a GitHub tag. The separate build row was removed. A release tagging convention and automation have not yet been established.

The user marked the Tags flow in More complete on 6 December. Individual device, accessibility and failure-case checks were not specified. The remaining More destinations are tracked separately in the feature draft.

The user selected the proposed list of 100 expense-related named icon choices for the tag picker, replacing the full catalog in the picker. Choices are filtered by device availability and searchable by friendly name or SF Symbol name. The list includes repeated symbols with different labels, as presented to the user. Previously stored symbols retain their existing display support. TypeScript and iOS bundling passed; interactive device verification remains pending.

The user requested a ninth tag color and equal spacing across the palette. The palette now has nine evenly sized choices, with a darker matching icon color for the added shade. TypeScript and iOS bundling passed; visual verification remains pending.

The user requested the full icon library, darker matching icon colors and eight tag colors. The picker now uses the installed SF Symbols 7 name catalog, filters it to symbols available on the device through a native module, and virtualizes search results. The library did not provide a popularity ranking. Two palette colors and matching darker foregrounds were added. A missing native function caused a simulator render error after JavaScript refreshed before rebuilding; a guard now reports the required rebuild, and a new simulator build was installed and launched. TypeScript and simulator build passed. Actual picker interaction, availability filtering, palette appearance and physical-device behavior remain unverified; the iPhone requires an updated native build.

The user requested slightly darker tag color choices. The add/edit palette uses deeper pastel colors; previously saved pastel values remain supported. TypeScript verification and visual review follow the change.

Tag-flow verification on 6 December: TypeScript and iOS bundling passed. Review found inconsistent rendering for newly selected icons and pastel colors; the supported new icons and palette now map to the selected appearance, and the picker displays grouped search results. The booted simulator and physical iPhone were detected, but no interactive visual test was performed in this session. The full Penpot icon catalog and visual design match remain unverified.

The user requested the shared add/edit tag form and icon picker match the Penpot designs, including Done at the top left. The form now has a centered header, name field, preview, icon selector, pastel choices and save action; the picker has searchable icon tiles and the requested Done control. TypeScript passed. The iOS bundle passed before the final header cleanup; device visual verification, the complete categorized icon catalog and consistent rendering of every new icon/color remain outstanding. This is not yet a verified design match.

The user requested that selecting a tag open the same form used for adding tags, populated for editing. Tag rows now open that form and save name, icon and color changes against the same tag ID, with case-insensitive duplicate-name validation. Supported custom appearances render in existing tag displays. TypeScript and iOS bundling passed. The form and icon picker remain provisional relative to the supplied design, and device interaction and visual verification are pending.

The user requested screens for Reports & Export, Backup & Restore, App Settings and About, opened from More. These screens are now connected and show the requested design rows. Their actions and setting values remain unimplemented; backup status and build number are explicitly unavailable. About uses the app configuration version and current platform. TypeScript and iOS bundling passed; device and visual verification remain pending.

The user requested Tags and Recurring expenses destination screens and empty states. More now opens both screens. Tags reads the active database, displays an empty state for zero tags and opens the existing provisional creation sheet. Recurring expense persistence and scheduling are not implemented, so the screen shows an unavailable message and its add control is disabled. TypeScript and iOS bundling passed. Visual and interactive verification remain pending.

The user requested the More landing screen first, with Developer options at the bottom. The app now shows the six designed destinations on a full More screen, retains bottom navigation, and opens existing developer controls from a development-only row. Destination rows are currently unavailable pending their implementation. TypeScript and iOS bundling passed; visual and interaction checks remain pending.

An initial More-sheet implementation can list stored tags and create a tag with a searchable ten-item icon list and six color choices. Duplicate names show an error. The icon list, color choices and sheet layout are provisional and have not been checked against the full design. Custom tag appearances are stored but are not yet consistently rendered elsewhere. The remaining destinations and end-to-end device verification are incomplete. TypeScript passed.

The user authorized implementation of the complete More feature on 6 December. Work has started with a database operation for creating tags. The user chose an error for duplicate tag names, ignoring capitalization. More navigation, tag screens and the other destinations remain to be built and verified. Recurring, reporting and backup rules remain open.

The user requested a [More feature draft](more-feature-draft.md) on 6 December, based on annotated Penpot screens for More, Tags, Recurring expenses, Reports & Export, Backup & Restore, App Settings and About. The user confirmed that the feature covers the complete section and that the Tags plus button opens the supplied Create tag flow. Destination details remain to be groomed.

Saved expense rows now support swipe-to-delete with confirmation and tap-to-edit. Updates and deletes use database transactions and refresh Expenses and Insights. Simulator and physical-device gesture, accessibility, visual, and persistence verification are pending.

Cancel while editing or adding a draft from review returns to review without applying that draft's changes; the edit screen is titled Edit expense for an existing draft. Interactive verification remains pending.

The [default tags feature](default-tags-feature.md) adds ten user-selected starting tags and stores icon and color; migration and device verification are pending.

The AI expense description field grows to fit multiline input without internal scrolling; the surrounding sheet scrolls when needed. Interactive simulator and device verification remain pending.

The user requested a feature for an [automated testing foundation](automated-testing-feature.md), with automation-first, release-wide coverage and local Mac execution initially. The feature is planned; implementation has not started.

Review findings awaiting verification and fixes: the tag sheet's collapsed height may remain based on the old window size after rotation or resizing, and VoiceOver may reach the underlying Close expense entry backdrop while tag selection is open. These findings are based on code review and have not been verified on a device.

The user requested removal of the Back button from the expense form and supplied designs for its empty tag field and tag selection. The form now shows None when no tags are selected and opens a selection view where Done applies choices and Cancel returns to the form without applying changes. Tag creation remains deferred. Interactive and visual verification are pending.

The manual expense form disables Save until the amount and date pass the existing validation, and displays field validation directly beneath the relevant field with a red-toned error state. The button also stays disabled during saving. Simulator and device interaction verification remain pending.

The user requested that tag selection show Done with the current selection count in the header, and show search when more than eight tags exist. The selector filters tag names without clearing selections; device verification remains pending.

The expense form displays up to three selected tags as colored chips and a count for additional tags. Tapping the tag field, including a chip or the count, opens tag selection. Visual and interaction verification remain pending.

The user selected the medium 36 px chip size for the expense-entry flow. The existing soft colored style is retained; visual verification is pending.

The user selected the 28 px rounded checkbox from the Penpot options for tag selection. The implementation uses a gray outline when unchecked and a purple fill with white checkmark when checked; simulator and device visual verification remain pending.

The user reported that the tag selector filled the screen and dismissed while dragging toward the middle. It now uses the shared bottom-sheet surface over the expense form, starting at half screen with expandable and collapsible detents; dismissing it abandons pending tag changes and preserves the expense draft. Gesture, keyboard and device verification remain pending.

The user confirmed that expense icons still disappeared after the list disabled clipped-subview removal. Expense rows now use expo-symbols' native UIImageView-backed SF Symbols instead of a SwiftUI host; icon names and colors are unchanged. An iPhone 16 Plus simulator test loaded the 300-entry fixture, performed eight fast swipes down and eight back up, and a screenshot showed icons on all visible rows after returning. The user then reported an unregistered SymbolModule on the iPhone's older development build. A new signed build including Expo Symbols was installed and launched on the connected device identified by Xcode as Vinay's iPhone 15 Pro; physical-device display and scrolling remain unverified. The exact cause, other scroll positions and the heavy-user scenario also remain unverified.

The user marked [Expenses and Insights performance improvements](performance-improvements-draft.md) completed on 5 December 2026, reporting that performance works as expected. Navigation and list virtualization are committed in b9456ba; a date index is included in the current changes. Numeric targets, comparable device timings and individual unreported checks remain open; unimplemented proposals are potential future improvements.

Feature 3, [developer test data](developer-test-data-draft.md), was marked completed by the user on 5 December 2026. It has development-only controls and an isolated test database. The user confirmed that loading a scenario replaces the previous test data and reported that the interactive flow works. Individual device and failure-case results were not specified. The newer yearly scenarios were checked for counts, dates and tag associations; their individual device loading remains unreported.

The user confirmed that each tag has a user-selectable icon and color. The existing tag table and queries currently store only IDs and names; appearance storage and presentation are not implemented.

The populated expense list now groups database expenses by date, shows daily subtotals and tag names, and adds bottom scroll clearance. Amounts use grouped digits without a currency symbol until currency formatting is implemented. Tag icons and user-selected colors are pending. TypeScript and iOS bundling passed; visual device verification is pending.

The user selected Expo's native icon approach. The expense list now uses a default SF Symbol through Expo UI on iOS; per-tag icon and color storage and selection remain pending. The new native dependency requires rebuilding the development app before device verification.

For tags without saved appearances, the user chose a consistent icon from five generic symbols and a fixed color per tag. The current fallback assigns a consistent icon and color from predefined pairs using the tag ID. User-selected tag icons and colors still need storage and an editing interface.

The expense list now has a tappable rounded tag overflow chip that opens a read-only sheet with all tags for that expense. The native icon frames were adjusted for centering. TypeScript and iOS bundling passed; the sheet and icon alignment need visual device verification.

The Expenses header, month selector and list now share one scroll view. The monthly summary is configured to stick below the safe area, and the scroll indicator is hidden. Visual scroll behavior still needs device verification.

The user marked the recent expense-screen updates, including the tag overflow sheet and sticky summary, complete. Visual device verification noted above remains outstanding.

The user approved a shared bottom-sheet component with outside-tap and downward-swipe dismissal, including discarding unsaved expense entry on close. Existing sheets now use the shared shell; expense entry retains its expandable gesture and saving guard. Interactive verification of the migrated sheets is pending.

The user requested that the other sheets expand like expense entry. The shared handle now supports dragging up to expand, dragging down to collapse or dismiss, and tapping to toggle. The expansion size is 90% of the window. TypeScript and iOS bundling passed; gesture and layout verification on devices remains pending.

The user requested Insights feature grooming. A proposed [Insights draft](insights-draft.md) captures the candidate scope and open calculation decisions; its scope and design are not yet approved.

The user said to proceed with Insights. A first implementation adds local totals, 1/2/3/6/12-month periods, trend and previous-period comparison, tag totals and matching expenses. It assumes an Untagged group and current-month-anchored periods. The Penpot budget and AI sections, exact visual match, full filtered Expenses interaction and device verification remain outstanding. TypeScript, iOS bundling and a calculation check passed.

After the user reported a design mismatch and requested persistent bottom navigation, the dashboard was revised against Penpot with a comparison banner, total card, vertical trend chart, tag bars and period/tag sheets. The shared bottom navigation stays visible on Insights. The banner uses a calculated comparison rather than generated AI. Budget data and the full filtered Expenses journey remain unimplemented; visual and interaction verification is pending.

Savingsail is an expense management app for individuals, intended for iPhone and iPad, with local-only AI. Detailed scope and supported device and OS versions remain open.

The user wants lightweight project management across chats without AI-DLC. Use the [decision log](decisions.md) and [open questions](open-questions.md) for current context. Record meaningful changes there as work progresses.

The user identified [Neural Aurora in Figma](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=0-1) as the latest design. Individual screen and interaction approvals still need review.

The recovered [readiness package](references/Savingsail-development-readiness.md) and [DEV-V1 candidate register](references/DEV-V1-candidate-source.md) are historical inputs copied on 1 December 2026. Their statements about repository existence, environment, approval and next steps describe the earlier preparation and may be outdated. DEV-V1 is not a frozen specification. The complete original req v1 was not recovered.

The [AI expense-entry requirements draft](ai-expense-entry-draft.md) captures the current focus on text input and traces the design. Dedicated speech capture is deferred. The draft is not implementation approval.

The [view-expense happy-path draft](view-expense-draft.md) traces the list and details screens; its scope and acceptance criteria remain proposed.

The user authorized a minimal Expo/React Native/TypeScript setup for feasibility testing. This is not approval of the final stack, first-release scope, or application implementation. Review the readiness package and define the first release with the user; further work requires readiness approval or explicit authorization for the specific work.

Setup verification on 1 December 2026: Node.js 24.12.0, npm 11.6.2 and Xcode 27.2 were available; TypeScript checking, Expo iOS prebuild and an iOS simulator build passed. CocoaPods dependencies installed using the existing rbenv CocoaPods. An iOS 26 iPhone simulator booted and launched the development client; display of the JavaScript screen was not verified. No physical iPhone was listed and physical-device signing remains unverified. npm audit reported a moderate minimatch advisory through Expo's fingerprint dependency; monitor an SDK-compatible fix. AI, speech, Aurora and database feasibility are not yet validated.

Later device setup: the user connected an iPhone 15 Pro, enabled Developer Mode, selected a signing team, and confirmed the initial setup screen appeared on the phone. The user authorized a quick prototype for typed AI extraction and speech first; Aurora and storage checks are deferred. The prototype uses the on-device Apple system model and requires on-device English (India) speech recognition for this test; that speech setting is a test choice, not an approved product language or privacy decision. It has been built and installed; hands-on results remain pending.

Feasibility observations: a typed two-expense example returned only one draft, while a later spoken two-expense example returned both correctly. Initial silent microphone input occurred while Device Hub was interacting with the phone; speech worked after Device Hub was quit. The user authorized an experiment with 2–4-word descriptions and selection of zero or more existing tags. The updated prototype has been built and installed; tag quality and description behavior await device testing and are not approved product rules.

On 2 December the user reported that speaking “two fifty” could produce 50 during the AI-E02 voice test. The stage that lost “two” is still unknown. The prototype now signals readiness on the first microphone buffer and waits for the recognizer’s final text before enabling extraction. The person can also select an alternative if Apple supplies one. The extraction prompt includes a rupee shorthand example and distinguishes it from explicit paise. The updated build launched on the iPhone 15 Pro. Compare the final transcript and draft for “two fifty rupees,” “two hundred and fifty rupees,” and “fifty rupees” to evaluate accuracy on the device.

The follow-up AI-E02 test produced “iPad two ₹50 For lunch For lunch” in the transcript box, before extraction. For this recording the first number word survived, but the price was split. A revised prototype was installed, but the device was locked at the first launch attempt and physical retesting was not recorded.

On 3 December the user redirected feasibility work to text-to-expense entry. Dedicated speech capture and further testing are deferred. Device-provided dictation can be used to enter text, subject to its own settings and privacy characteristics. Continue evaluating local AI extraction of amounts, dates, short descriptions and existing tags. The prototype retains the earlier speech experiment.

On 3 December the user said the feasibility work looked good, expressed intent to start building the real application, and requested a requirements split. The first implementation slice and its outstanding product and design choices remain to be agreed. React Native, Expo and TypeScript remain the feasibility direction until the stack decision is confirmed.

On 3 December the user defined Feature 1 as an empty expense screen with database setup and reads, empty screens, a working month-selection dropdown and three bottom options. The populated Expenses design identifies the bottom controls as a contextual Insights control, Intelligent Plus and More, but the empty-state and month-picker designs still need inspection. Figma returned a View-seat tool-call limit while fetching the month picker. No production feature implementation has started.

The user will provide Figma designs during implementation and requested no further Figma checks until then. Feature 2 is the complete expense-entry flow. Its batch review, all-or-nothing save, cancellation, tags, date and two-decimal amount decisions are recorded in the decision log.

The user authorized building Features 1 and 2 before grooming further features. The user will provide the designs during implementation. The behavior for amounts with more than two decimal places remains unresolved.

Feature 1 implementation started on 3 December. Figma MCP supplied first-use, empty-month and month-picker designs. The project now has an Expo SQLite expense table and month reads, an Expenses screen and month picker. The three navigation destinations currently show placeholders. TypeScript, Metro bundling and an iOS simulator build passed. The simulator displayed an iOS confirmation before opening the development client, so rendered layout, interaction, database reads and physical-device behavior remain unverified. Currency formatting and populated expense presentation need completion.

Subsequent simulator review on the iPhone 16 Plus: the first-use screen rendered with its artwork and three controls. After the user selected August 2026, the simulator showed the corresponding empty-month screen and zero expenses. The simulator SQLite database exists, its expense table is empty and its integrity check passed. The year controls, populated month reads, accessibility, iPad and physical iPhone remain unverified. Navigation destinations are placeholders and currency formatting is incomplete.

The user marked Feature 1 complete on 3 December. The verification gaps, placeholder destinations and currency formatting noted above remain open. The plus button has press animation, a lavender halo and light haptic feedback; physical-device haptic verification remains outstanding.

Feature 2 work started on branch codex/feature-2-expense-entry. The database now has batch validation and an exclusive transaction for expense inserts; the entry screens, tag storage and AI integration remain to be implemented and verified. The preliminary validation rejects more than two decimal places pending the user's decision.

On 3 December the user reported slow switching between Expenses and Insights and insufficient button feedback. The navigation now retains visited screens, refreshes Insights when its data changes, and gives the side navigation buttons pressed and haptic feedback. Interactive verification of the perceived speed and haptics remains pending.

The user supplied the Penpot design and session for Feature 2. The capture, text entry, review and manual entry screens were inspected. A first implementation connects the plus button to text extraction, manual drafts, review and transactional saving with existing-tag associations. TypeScript and an iOS Metro export passed. Device interaction, model accuracy, transaction failure and visual matching remain unverified. The current interface uses a text date field and lacks the designed date picker, review total and populated expense tag presentation. Tag creation remains deferred, so a fresh database currently contains no tags. Feature 2 is incomplete.

On 6 December the user authorized implementation of recurring expenses and supplied the form and eight-interval schedule designs. Recurring rules generate expenses automatically on app open/foreground, including missed occurrences; see the decisions log for boundary and pause/resume rules. The initial implementation passed TypeScript, iOS bundling and a local SQLite catch-up check; interactive device verification remains open.

The user confirmed the four app-setting defaults and requested toggles. Settings now persist in the normal local app database and control navigation labels, scroll visibility, decorative idle animation and navigation haptics. TypeScript, iOS bundling and local persistence checks passed; interactive and physical-device verification remains open.

Settings initialization now seeds defaults once, with a one-time migration for existing databases that preserves saved choices. A missing setting uses its default in memory until the user changes it; the toggle then creates the missing row. Local SQLite migration and persistence checks passed; device restart verification remains open.
