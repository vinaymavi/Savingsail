# Savingsail development-readiness package

Status: **Draft for review — not ready for implementation** · 1 December 2026

Latest user confirmations: the linked Neural Aurora Figma file is the latest; the user has a GitHub account and an iPhone and iPad for testing. Apple Account status is unconfirmed. The user expects req v1 to have been part of the referenced chat, but its complete contents have not been recovered from the accessible conversation history.

Update: user confirms they have an Apple Account. User supplied a [DEV-V1 candidate register](DEV-V1-candidate-source.md), containing DEV-001–141. Its own assessment explicitly says it is a first-pass derived register, not a frozen development specification; it mixes reported approved decisions and recommendations. Preserve IDs and trace each item to its source before approval. Its proposed sequence and component names are not commitments.

This is an editable preparation document, not a replacement for the frozen `req v1`. No application repository or code has been created. Requirements and scope must be reconciled with the complete original baseline before implementation approval.

## 1. Evidence and requirements consolidation

| Evidence | What it supports | Confidence / gap |
|---|---|---|
| Project instructions | Individual expense tracking; AI-native; prefer local models; iPhone and iPad; Codex development | Direct project instruction |
| [Preparation conversation](chatgpt-conversation://6b0dce34-ba8c-83ee-9e94-f45c668a50de) | Savingsail name, design exists, environment unprepared; frozen decisions require explicit change approval; revised decisions supersede earlier ones; preserve historical data; backup is source of truth during restoration; offline-first and local AI preferred; English initially | Conversation summary of req v1, not the full source. The previous assistant also proposed SwiftUI, SQLite, storage providers and milestone features; their approval is not established by that summary. |
| [Naming conversation](chatgpt-conversation://6b0dc072-41d4-83e8-b929-05ce97b5739c) | User chose Savingsail and reported domain and store-name checks | Trademark clearance remains a launch task; no independent verification here. |
| [Figma design](https://www.figma.com/design/ElZHhJrfogln4Sig1VZMKj/Expense-Manager-%E2%80%94-Neural-Aurora?node-id=0-1) | Page metadata contains Neural Aurora foundations, light/dark semantic colors, reusable components, Adaptive Aurora navigation, and screen/state frames, including expenses, AI review, reports, recurring and restore | Design presence does not establish feature scope, completion or approval. Inspection was structural, not a full visual, interaction or accessibility audit. Confirm this is the current authoritative file. |
| [Design continuation conversation](chatgpt-conversation://6b0b9e46-f8e8-83e8-8f95-5d121ae62c6f) | Reports a downloadable `Expense_Manager_Design_Continuation_V1.md`, with design references and gaps | Export itself is not in the project mirror or accessible here; previous conversation says original req v1 was unavailable. Obtain the actual file. |
| [Navigation discussion](chatgpt-conversation://6b0b2bae-3cf8-83ec-8dbe-810eb0151ee2) | Reports approved Adaptive Aurora navigation decisions superseding earlier tab bar / persistent entry bar | Exact detail, later revisions and design implementation need reconciliation with original decisions and current Figma. |
| [User-supplied DEV-V1 candidate register](DEV-V1-candidate-source.md) | 141 candidate obligations cover architecture, design system, navigation, screen composition, state, expenses, search, entry, AI, preferences, performance and testing; reports 20 navigation and 14 expenses decisions | Candidate register explicitly not frozen; claimed source decisions require tracing and acceptance criteria. Scope and technical proposals remain open. |

**Source hierarchy for reconciliation:** original frozen req v1 and explicitly approved later changes; user confirmations; approved design decisions and current Figma for presentation; conversation summaries for discovery only. Resolve any disagreement with the user; do not silently change a frozen decision. Maintain the original decision identifiers and revision history once recovered.

### Missing baseline and validation

- Obtain complete `req v1`, its decision register/revisions, and the design continuation export or their accessible locations. Verify versions, author, dates and completeness.
- Extract each requirement verbatim or accurately paraphrased with ID, source, status, dependencies and acceptance checks. Record superseded decisions and the approval that replaced them. Explicitly flag conflicts and missing rules.
- Validate expense fields, currency and date rules, edits/deletion/history, tags, calculations, recurring behavior, AI and voice, privacy, security, backup/restore, sync, supported devices and all exceptions against the baseline. These are investigation topics, not newly imposed requirements.
- Review each requirement with the user for first release, later release or unresolved, without changing its frozen behavior. A frozen product requirement is not automatically an MVP commitment.

## 2. MVP scope validation — pending

### Newly confirmed manual expense inputs

On 1 December 2026, the user confirmed that amount and date are required; tags and description are optional. The date defaults to today and can be changed. No other manual input fields were requested. Validation rules, editing, deletion and other behavior remain to be defined. These decisions should be incorporated into the eventual approved requirements baseline.

Amount validation: an expense amount must be strictly greater than zero. Zero and negative amounts cannot be saved as expenses. Other amount constraints, including precision and maximum, remain to be defined.

Currency: the user confirmed one configurable default currency for all expenses. Per-expense currency selection is not part of the stated input. When the setting changes, existing amounts stay numerically unchanged and display the newly selected currency; no conversion occurs (for example, ₹100 displays as $100). The available currency list remains unresolved.

Initial currency: first use the device's configured region if it identifies a currency; otherwise ask for location permission and select based on location if available; if neither works, default to US dollars (USD). The user can configure the currency. Exact region/location-to-currency mapping, permission timing and available currency list remain to be specified. This choice does not authorize ongoing location tracking.

The supplied register is consistent with optional description (DEV-064/093), manual entry (DEV-087), and validation (DEV-092); it proposes support for multiple tags (DEV-065). The exact number of tags, amount rules, currency change behavior and release scope remain unconfirmed. Its natural-language and voice entries are candidates, not an assertion that they add manual form fields. No direct conflict with the newly confirmed input decisions was identified.

Candidate review priorities: navigation and design tokens DEV-010–045; state preservation DEV-046–056; expense browsing and search DEV-057–085; entry and AI DEV-086–110; preferences and accessibility DEV-111–127; quality DEV-128–141. Map each to an approved source, MVP decision, Figma node and testable acceptance criteria. The example ₹ currency is illustrative and does not decide app currency.

| Candidate area observed in prior discussion/design | Evidence | Release classification |
|---|---|---|
| Individual expense tracking | Project instruction | Core product purpose; exact first-release behavior unvalidated |
| Tags, insights, reports, recurring expenses | Design/conversation mentions | Undecided until req v1 and user review |
| Intelligent text/voice entry and AI review | Design/conversation mentions | Undecided; model feasibility and input behavior need validation |
| Backup and restore | Restore principle in conversation; Figma restore frames | Restore semantics partly known; provider, release scope and full behavior unvalidated |
| Security/settings, budgets and export | Prior proposal and/or design references | Undecided; avoid assuming details or inclusion |

**Scope gate:** user approves a traceable in/out/deferred matrix, exact supported devices and OS, user journeys and testable acceptance criteria. No timeline or complete backlog can be committed before this gate. Do not infer exclusions from missing designs.

## 3. Figma handoff

Confirmed structural references in the linked file: `10:2` Neural Aurora foundations; `11:25` Adaptive Aurora navigation variants; reusable expense row `13:129`; AI suggestion banner `13:140`; restore progress `214:4762`. These are discovery anchors, not a sign-off. Check file ownership, latest revisions and whether this is the final design with the user.

1. Inventory approved screens, frames and their node links against each approved MVP journey. Record owner, version, approval and missing screens.
2. For each screen capture populated, empty, loading, error, permission, offline and destructive-action states where applicable; document navigation, transitions, focus and recovery. Confirm which are designed and approved.
3. Audit components and variants, color/semantic tokens, typography, spacing, icons, assets and licensing. Check dark/light appearance and any Savingsail branding changes. Figma's displayed palette is evidence of design, not proof every token is finalized.
4. Specify iPhone and iPad layouts, resizing, orientations and multitasking behavior, keyboard, Dynamic Type, VoiceOver, contrast, Reduce Motion and touch targets. Mark missing designs and feasibility questions.
5. Walk the prototype and record real links from requirements to screens and expected behavior. Verify animation feasibility and performance on representative devices. Resolve conflicts with frozen requirements before sign-off.

**Exit:** each MVP journey has approved screens/states, assets, behavior and adaptive/accessibility notes, or an explicitly accepted gap. A screenshot or frame alone is not a functional specification.

## 4. Architecture — recommendations to review

- **App:** evaluate native Swift and SwiftUI for iPhone/iPad, with small presentation, domain/rules, persistence, AI and backup boundaries. These are recommendations, pending confirmation against req v1.
- **Data:** local-first durable store with explicit migrations and transactional writes. SQLite with native APIs versus a maintained Swift library needs evaluation against migration, testing, license and maintenance needs. Preserve historical behavior and values as req v1 specifies; never infer deletion or retention rules.
- **Backup:** design an independently testable export/import contract, versioning, validation and failure recovery. Restoration must honor the recovered backup-as-source-of-truth principle. Decide providers, overwrite/merge semantics, encryption, conflicts, and device transfer only after the original requirements are reviewed. Test corrupt, interrupted and older backups using synthetic data.
- **AI:** evaluate on-device options against supported iPhone/iPad models, OS, languages, extraction accuracy, latency, memory, model licensing and offline availability. Provide a deterministic user-editable path if approved. Never treat model output as authoritative financial data without the specified review flow. Apple Foundation Models supports on-device use on eligible devices but also exposes cloud options; choose and verify the on-device configuration explicitly if consistent with req v1. Device coverage and fallback remain open. [Apple documentation](https://developer.apple.com/documentation/foundationmodels).
- **Security and privacy:** document actual data flows, backup destinations, permissions, logging and access-control requirements from req v1; use synthetic data for development. No real expense data, secrets, signing keys or tokens in source control.
- **Testing:** unit-test financial rules and migrations; integration-test persistence and restoration; validate key flows on simulators and representative physical iPhone/iPad devices. Add accessibility and offline checks. Choose performance targets only with user approval.

Architecture decision records should capture context, options, compatibility, privacy, decision, evidence and consequences. Do not present these recommendations as frozen product decisions.

## 5. Staged environment setup — after package approval

No changes have been made to the machine or any repository. A read-only check on 1 December 2026 found a Mac Studio with Apple M2 Max, 64 GB memory, macOS 27.2.1, Xcode 27.2 selected, and Git 2.52.0. The filesystem reported about 65 GiB available at the time of the check. Account and physical-device availability remain unverified. Simulator runtimes could not be checked from this restricted session because access to the simulator service was denied; this does not establish that simulators are broken. Verify from Xcode on the Mac.

1. **Mac inventory:** identify Mac model/chip, memory, free disk space and macOS version; record target iPhone/iPad models and OS versions. Check the selected Xcode's current macOS compatibility and simulator requirements on Apple's official download page before upgrading. Back up the Mac before any OS upgrade. Leave sufficient space for Xcode, simulators and builds.
2. **Apple tools:** install a compatible stable Xcode from the Mac App Store or Apple Developer; open it, complete initial setup and install iOS simulator runtimes. Verify Xcode opens and an iPhone and iPad simulator can start. Select the intended developer directory and install command-line tools if prompted; check `xcodebuild -version` and `git --version`. Resolve license/setup prompts interactively.
3. **Apple account and devices:** sign in to Xcode with the user's Apple Account and verify a personal test device can be registered and used when a test project is authorized. Apple says free account/device testing is possible; paid Apple Developer Program membership is needed for distribution and certain capabilities, including TestFlight. Check capability constraints before selecting backup or other entitlements. [Apple account overview](https://developer.apple.com/help/account/basics/about-your-developer-account/) · [program overview](https://developer.apple.com/help/account/membership/programs-overview/).
4. **Git and GitHub:** decide repository owner and private visibility; secure account with two-factor authentication, set Git author identity, and authenticate using GitHub's current supported method. After approval, create or connect the selected repository, protect the main branch as appropriate, and verify clone, branch, commit and pull request using non-sensitive material. Confirm ownership and access before creating anything remotely. [GitHub repository guidance](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository) · [Git authentication](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github).
5. **Codex:** confirm sign-in, project access, model/usage availability and permissions; connect the selected workspace and Figma reference as appropriate. Use a small read-only orientation task first. Agree on approval boundaries for installs, network access, changes, commits and publishing. Codex's development model and the app's on-device AI model are separate decisions. [Codex documentation](https://developers.openai.com/codex/).
6. **Readiness proof:** record installed versions, simulator/device availability and account capability status in a checklist; verify no credentials are exposed. After repository approval, run a small clean build and test on both device families as part of the first setup milestone. Document unresolved failures before feature work.

## 6. Repository and Codex instructions — draft for later adoption

**Suggested structure:** `README.md`, `docs/requirements/`, `docs/decisions/`, `docs/design/`, `docs/testing/`, app source and tests. Copy the approved baseline, not speculative summaries, with source and version recorded. A private repository named `Savingsail` is a proposal; owner/name and existing repository are open.

**Proposed repository AGENTS.md content:**

> Read the approved req v1, decision register, MVP scope and relevant Figma handoff before changing a feature. Preserve approved requirements and record conflicts; ask before changing frozen decisions or inventing missing behavior. Work on one approved milestone at a time. Separate financial rules, persistence, UI, AI and backup responsibilities. Preserve historical data and follow approved restore semantics. Test behavior and failure paths appropriate to each change, including migrations and restore where applicable. Use synthetic data and keep secrets and signing material out of the repository. Summarize changes, tests and unresolved issues for review. Do not deploy, publish or change scope without authorization.

This is a draft in the readiness package only; no repository instruction file has been created. Add build/test commands only after the actual project and toolchain exist.

## 7. Implementation backlog — provisional, dependent on scope approval

All feature entries are candidates, not approved release commitments. Split into small tickets after requirements and design sign-off; each ticket needs a req ID, Figma node, explicit acceptance criteria, test cases and dependencies.

| Order | Candidate work | Dependency / completion evidence |
|---|---|---|
| 0 | Recover and reconcile baseline; approve MVP and architecture | User-approved scope, decisions, handoff and environment checklist |
| 1 | Repository and app skeleton | Approval; clean build/test on chosen iPhone and iPad simulator; agreed CI and signing plan |
| 2 | Shared design foundations and navigation | Approved component references; adaptive and accessibility checks |
| 3 | Local persistence and core expense journeys | Approved data rules; migration, calculation and CRUD tests for specified behavior |
| 4 | Tags and other approved organization | Approved rules and UI; history and edge cases verified |
| 5 | Insights/reports/budgets if included | Approved calculation definitions and representative test fixtures |
| 6 | Recurring expenses if included | Approved scheduling rules; date boundaries, changes and history tested |
| 7 | AI-assisted text/voice if included | On-device feasibility and device coverage approved; review, failure and offline paths tested |
| 8 | Backup/restore if included | Approved providers and semantics; round-trip, old-version, interruption and corruption tests |
| 9 | Security, accessibility and release preparation | Requirements verified, real-device QA, privacy disclosures, signing and distribution checks |

Order is a planning hypothesis: backup, migration and security design must be considered from the beginning even if their user-facing delivery comes later. Reorder against approved dependencies and MVP.

## 8. Decision and readiness register

| Decision / input | Status | Next action |
|---|---|---|
| Product name Savingsail; iPhone/iPad; individual expense management; local model preference | Confirmed by user/project context | Preserve; confirm final branding assets |
| Frozen req v1 and approved amendments | Missing complete source | Obtain originals and reconcile; do not reconstruct from guesses |
| MVP inclusion, supported OS/device floor and acceptance criteria | Unresolved | Review after baseline recovery |
| Current Figma source and design approval | User confirms linked file is latest; screen approval remains to be audited | Complete handoff audit and recover continuation export if available |
| SwiftUI, SQLite implementation, AI framework/model and fallback | Recommendations/open | Evaluate against actual requirements and device compatibility |
| Backup destinations, encryption and restoration details | Unresolved | Recover original decisions before choosing or implementing |
| Mac specs, Xcode, physical devices and GitHub account | Mac/Xcode checked; user has iPhone, iPad and GitHub account | Verify simulators, device models, GitHub owner and repository after approval |
| Apple Account | User confirms they have one | Verify Xcode sign-in and needed capabilities during setup; keep credentials private |
| Codex access | Current session exists; future repository permissions unverified | Confirm connection and operating boundaries |
| Release, budget and deadline | Unresolved | Establish once scope and prerequisites are known |

**Ready for implementation when:** full baseline and revisions are accessible; conflicts resolved; user approves MVP and architecture, design handoff is sufficient for the first milestone, environment and account capabilities are verified, and the user explicitly approves starting development and repository changes.
