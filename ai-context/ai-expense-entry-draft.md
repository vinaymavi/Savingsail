# AI expense entry — first-release requirements draft

Status: **Draft reviewed and accepted for planning; not approved for implementation.** On 3 December the user redirected current work to text-to-expense entry and deferred dedicated speech capture. Device dictation may provide text input. Figma observations below describe the current design, not separate confirmation of every behavior. DEV-V1 remains a candidate source; the complete original req v1 has not been recovered.

## Intended journey

1. The person enters text describing one or more expenses.
2. Savingsail processes the description and presents extracted expense drafts for review.
3. The person checks and adjusts drafts, then explicitly saves the expenses.

## Candidate requirements and acceptance checks

AI-E02 and AI-E07 are deferred speech candidates. Their design references are retained for future review.

| ID | Candidate behavior | Review check | Evidence |
|---|---|---|---|
| AI-E01 | Accept typed natural-language expense descriptions. | A person can enter a description and request review. | [Text entry](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=84-1138); user confirmed typed input. |
| AI-E02 | Accept spoken descriptions through a voice capture flow. | The flow includes microphone permission, recording, stopping and processing. | [Permission](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=94-2766), [recording](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=94-2899), [transcription](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=94-2956); user confirmed voice input. |
| AI-E03 | Extract one or more proposed expenses from a description. | A review example shows two drafts with amounts, dates and tags. | [Review](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=86-1538); DEV-091, DEV-095. |
| AI-E04 | Present drafts for review before the person saves them. | The screen shows the original description, drafts, total and a save action; review is presented even in the high-confidence example. | [Review](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=86-1538); DEV-094, DEV-108. |
| AI-E05 | Allow changes during review. | The design offers edit, remove and add-another controls. The edit screen shows amount, date, optional description and optional tags. | [Review](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=86-1538), [edit draft](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=90-1915); DEV-096. |
| AI-E06 | Show processing and allow cancellation where designed. | Extraction and voice transcription screens show progress and a cancel control. | [Extraction](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=86-1631), [transcription](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=94-2956); DEV-107. |
| AI-E07 | Offer another entry method if microphone access is unavailable. | The designed state offers text and manual entry. | [Microphone unavailable](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=94-2826). |

## Happy-path acceptance criteria — proposed

Using the design example, a person describes spending ₹450 on groceries and ₹200 on coffee today:

1. **Typed entry:** The person enters the description in the [capture sheet](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=84-1138) and selects Review. The app shows the [extraction state](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=86-1631).
2. **Voice entry:** Deferred. The existing design includes [recording](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=94-2899) and [transcription](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=94-2956).
3. **Review:** The [review screen](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=86-1538) presents the original description, two proposed expenses with amounts and dates, and a ₹650 total. AI provides its best guess for uncertain details; the person reviews before submission.
4. **Adjust:** The person can edit a draft's amount, date, optional description and optional tags, or remove a draft or add another. The reviewed details reflect the person's changes before saving.
5. **Save:** The person explicitly chooses Save. The [newly saved batch screen](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=90-2585) shows both expenses in the list, with the day's total, overall total and expense count updated. No draft is saved before the save action. Batch failure behavior remains open.

These criteria illustrate the intended flow; they do not resolve device support, all date and tag rules, or failure cases.

## Known rules and unresolved behavior

- Feature 2 decisions: review supports editing, removing and adding drafts. Any invalid draft or failed save leaves the whole batch unsaved. Closing entry discards unsaved text and drafts. Entry selects existing tags without creating new ones. Future dates are allowed and there is no user-specified maximum amount. Amounts support up to two decimal places, so ₹25, ₹25.5 and ₹25.50 are valid positive amounts. Handling input with more than two decimal places remains to be specified.
- Confirmed expense rules include required amount and date, amount greater than zero, optional tags and description, and one configurable currency. See [decisions](decisions.md); how defaults and validation apply to every AI draft needs specification.
- The user confirmed that a missing amount shows an error on the same screen indicating the amount was not provided. When AI is unavailable, ask the person to switch to manual entry. The capture design contains an unavailable-AI message; its layer was hidden in the inspected state.
- If no expense is found in the input, show a message and leave the next action to the person. A capture-screen text layer includes additional guidance, but the user chose a message without prescribing what to do next. Exact message wording remains open.
- The user confirmed that AI should provide its best guess for uncertain details, which the person reviews before submitting. Missing amounts still produce the confirmed same-screen error.
- Define invalid-date handling and any remaining cancellation and failure details. Dedicated speech capture is deferred.
- Confirm supported languages, iPhone and iPad models and OS versions, privacy and data handling, offline behavior, and what happens when AI is unavailable. AI must run locally; the final model and device support are not chosen. Device dictation privacy remains to be assessed separately.
- Confirm remaining designed behaviors, including confidence indicators, for the first release. Figma examples are not sufficient approval on their own.

## Proposed next step

Review the happy-path criteria, then define the next core journey and first-release scope. Return to unverified error scenarios later. Acceptance of this planning draft does not authorize application implementation.
