From this discussion, we can derive a substantial set of **development requirements that go beyond UI/UX design**. These requirements will guide Codex in application architecture, component development, state management, configuration, AI integration and testing.

I would maintain these separately as **Development Requirements V1 (DEV-V1)**, traceable to our frozen functional, UX, SCR and NAV decisions.

# **1. Application architecture**

| ID      | Development requirement                                            |
| ------- | ------------------------------------------------------------------ |
| DEV-001 | Support native iPhone and iPad applications.                       |
| DEV-002 | Maintain a shared application architecture across both platforms.  |
| DEV-003 | Follow a modular, component-based architecture.                    |
| DEV-004 | Separate UI, business logic, data persistence and AI processing.   |
| DEV-005 | Support developer-configurable screen composition.                 |
| DEV-006 | Support developer-configurable navigation destinations.            |
| DEV-007 | Centralize design tokens and visual configurations.                |
| DEV-008 | Support offline-first operation, preferring local AI models.       |
| DEV-009 | Avoid duplicating business logic across screens and entry methods. |

The choice of architectural pattern, framework and dependency injection strategy remains a technical decision.

# **2. Design system implementation**

Neural Aurora should be implemented as a shared design system rather than styling individual screens independently.

| ID      | Development requirement                                       |
| ------- | ------------------------------------------------------------- |
| DEV-010 | Centralized semantic color tokens.                            |
| DEV-011 | Light and Dark appearance support.                            |
| DEV-012 | System appearance with persisted user override.               |
| DEV-013 | Reusable typography tokens with Dynamic Type support.         |
| DEV-014 | Tabular numerals for financial values.                        |
| DEV-015 | Centralized spacing tokens.                                   |
| DEV-016 | Centralized corner radius tokens.                             |
| DEV-017 | Reusable Aurora Glass material.                               |
| DEV-018 | Shared gradient definitions.                                  |
| DEV-019 | Centralized animation specifications.                         |
| DEV-020 | Shared semantic colors for success, warning and error states. |
| DEV-021 | Accessible contrast across supported appearances.             |
| DEV-022 | Opaque material fallback for Reduce Transparency.             |

### **Approved design tokens**

Electric Violet

\#6654E8

Soft Lavender

\#927BFF

Aurora Cyan

\#39BFE8

Light Canvas

\#F6F7FC

Dark Canvas

\#10101D

Dark Surface

\#1C1B30

Spacing tokens

4 pt

8 pt

12 pt

16 pt

20 pt

24 pt

32 pt

Corner radius tokens

4 pt

8 pt

12 pt

16 pt

20 pt

# **3. Navigation architecture**

This is one of the most important development requirements derived from our recent discussion.

The Adaptive Aurora Navigation Panel must be implemented as a **shared application-level component**, not independently inside each screen.

| ID      | Development requirement                                    |
| ------- | ---------------------------------------------------------- |
| DEV-023 | Implement a reusable Adaptive Aurora Navigation Panel.     |
| DEV-024 | Support exactly three controls.                            |
| DEV-025 | Support a contextual left navigation control.              |
| DEV-026 | Fixed central Aurora Entry control.                        |
| DEV-027 | Fixed More control.                                        |
| DEV-028 | Developer-configurable contextual destination mapping.     |
| DEV-029 | Screen-specific navigation visibility.                     |
| DEV-030 | User-configurable scroll-aware visibility.                 |
| DEV-031 | Hide navigation during active search.                      |
| DEV-032 | Hide navigation during focused creation and editing tasks. |
| DEV-033 | Support optional navigation labels.                        |
| DEV-034 | Respect native safe areas and system gestures.             |
| DEV-035 | Implement selective navigation state preservation.         |
| DEV-036 | Support native More bottom sheet presentation.             |
| DEV-037 | Support Aurora morphing expense-entry presentation.        |
| DEV-038 | Prevent navigation from obstructing scrollable content.    |

### **Proposed navigation architecture**

Proposed logical architecture, independent of the final implementation framework.

The navigation component should receive screen context and configuration rather than internally knowing the business logic of every screen.

# **4. Screen composition engine**

We have previously approved developer-configurable screen composition. This should translate into a controlled configuration mechanism.

| ID      | Development requirement                                         |
| ------- | --------------------------------------------------------------- |
| DEV-039 | Define screens using reusable sections.                         |
| DEV-040 | Support configurable section ordering.                          |
| DEV-041 | Support conditional section visibility.                         |
| DEV-042 | Allow sections to be enabled or disabled by the developer.      |
| DEV-043 | Separate screen composition from data retrieval.                |
| DEV-044 | Prevent empty conditional sections from reserving screen space. |
| DEV-045 | Reuse shared screen components across application destinations. |

For example, the Expenses screen could be represented by a configuration like this:

```
{
  "screen": "expenses",
  "sections": [
    {
      "id": "monthlySummary",
      "enabled": true
    },
    {
      "id": "aiSuggestions",
      "enabled": true,
      "visibility": "whenAvailable"
    },
    {
      "id": "activeFilters",
      "enabled": true,
      "visibility": "whenApplied"
    },
    {
      "id": "expenseList",
      "enabled": true
    }
  ],
  "navigation": {
    "enabled": true,
    "contextualDestination": "insights"
  }
}
```

This is an illustrative configuration contract. JSON versus typed application configuration has not been finalized for this purpose.

# **5. State management**

Our navigation and screen design decisions establish several state-management requirements.

| ID      | Development requirement                                 |
| ------- | ------------------------------------------------------- |
| DEV-046 | Separate persistent preferences from session state.     |
| DEV-047 | Preserve selected month during navigation.              |
| DEV-048 | Preserve applied filters.                               |
| DEV-049 | Preserve valid scroll position.                         |
| DEV-050 | Preserve selected Insights period.                      |
| DEV-051 | Reset temporary search state when navigating away.      |
| DEV-052 | Reset temporary sheet presentation states.              |
| DEV-053 | Protect unsaved expense entries from accidental loss.   |
| DEV-054 | Refresh affected screens after data mutations.          |
| DEV-055 | Avoid stale expense totals and summaries.               |
| DEV-056 | Maintain a consistent source of truth for expense data. |

### **State separation**

**Persistent state**

Expenses, tags, recurring rules, user preferences and other stored application data.

**Session state**

Selected month, filters, scroll position and browsing context.

**Transient state**

Open sheets, keyboard, animation, focus and active search.

**Derived state**

Monthly totals, daily totals, expense counts and filtered summaries.

# **6. Expenses screen development**

Derived directly from SCR-001.

| ID      | Development requirement                                                  |
| ------- | ------------------------------------------------------------------------ |
| DEV-057 | Support month-based expense browsing.                                    |
| DEV-058 | Calculate monthly expense totals.                                        |
| DEV-059 | Calculate monthly expense counts.                                        |
| DEV-060 | Group expenses by calendar date.                                         |
| DEV-061 | Present newest date groups first.                                        |
| DEV-062 | Calculate daily expense subtotals.                                       |
| DEV-063 | Support localized date formatting.                                       |
| DEV-064 | Support optional descriptions.                                           |
| DEV-065 | Support multiple tag chips per expense.                                  |
| DEV-066 | Support tag overflow indicators.                                         |
| DEV-067 | Support neutral presentation for untagged expenses.                      |
| DEV-068 | Support adaptive transaction row heights.                                |
| DEV-069 | Support efficient rendering of large expense histories.                  |
| DEV-070 | Implement collapsible monthly summary.                                   |
| DEV-071 | Implement month selection grid.                                          |
| DEV-072 | Support historical month navigation without artificial retention limits. |
| DEV-073 | Support unified elevated list surface.                                   |
| DEV-074 | Support approved expense tap and swipe actions.                          |

# **7. Search and filtering**

| ID      | Development requirement                                                     |
| ------- | --------------------------------------------------------------------------- |
| DEV-075 | Unified interface for traditional and natural-language search.              |
| DEV-076 | Convert supported natural-language queries into structured search criteria. |
| DEV-077 | Display recognized criteria as filter chips.                                |
| DEV-078 | Support individual filter removal.                                          |
| DEV-079 | Support clearing all filters.                                               |
| DEV-080 | Calculate filtered expense totals and counts.                               |
| DEV-081 | Calculate filtered daily subtotals.                                         |
| DEV-082 | Distinguish filtered totals from complete monthly totals.                   |
| DEV-083 | Support native filter sheet presentation.                                   |
| DEV-084 | Provide a dedicated no-results state.                                       |
| DEV-085 | Preserve applied filters independently of transient search state.           |

### **Proposed search architecture**

**Search input**

Food expenses this month above ₹100

**Text search**

**AI interpretation**

**Structured query**

Food

This month

Above ₹100

**Expense query engine**

Matching records and calculated totals

**Expenses screen**

Grouped results and active filters

An important proposed architectural principle is that AI interprets the query, while deterministic application logic retrieves records and calculates financial values.

# **8. Unified expense-entry architecture**

Manual, natural-language and voice entry should ultimately use the same expense creation pipeline.

| ID      | Development requirement                                          |
| ------- | ---------------------------------------------------------------- |
| DEV-086 | Centralized expense-entry coordinator.                           |
| DEV-087 | Support manual expense entry.                                    |
| DEV-088 | Support natural-language expense entry.                          |
| DEV-089 | Support voice-based expense entry.                               |
| DEV-090 | Support native keyboard dictation.                               |
| DEV-091 | Normalize extracted expense fields into a shared data structure. |
| DEV-092 | Validate required financial fields.                              |
| DEV-093 | Support optional descriptions across entry methods.              |
| DEV-094 | Support extraction confidence and review.                        |
| DEV-095 | Support batch expense review.                                    |
| DEV-096 | Reuse expense form components for editing.                       |
| DEV-097 | Centralize expense persistence logic.                            |
| DEV-098 | Refresh affected screen data after successful saving.            |

This avoids maintaining three separate expense creation implementations.

# **9. AI service architecture**

Because the application is intended to be AI-native and local-model-first, AI should be treated as a shared capability rather than tightly coupled with individual UI components.

| ID      | Development requirement                                                                |
| ------- | -------------------------------------------------------------------------------------- |
| DEV-099 | Centralized AI service interface.                                                      |
| DEV-100 | Prefer local inference where supported.                                                |
| DEV-101 | Abstract AI model implementation from screen components.                               |
| DEV-102 | Support expense information extraction.                                                |
| DEV-103 | Support natural-language search interpretation.                                        |
| DEV-104 | Support recurring expense suggestions.                                                 |
| DEV-105 | Support approved AI-generated insights.                                                |
| DEV-106 | Validate AI output against supported data structures.                                  |
| DEV-107 | Expose processing and failure states to the UI.                                        |
| DEV-108 | Never automatically persist unreviewed AI-extracted expenses where review is required. |
| DEV-109 | Hide contextual suggestion components when no relevant suggestions exist.              |
| DEV-110 | Consolidate multiple suggestions into one banner.                                      |

Model selection, inference frameworks, model distribution and any cloud fallback policy require separate technical decisions.

# **10. User preference management**

A centralized preference store should support the settings established during this discussion.

| Preference                      | Default | Persistence |
| ------------------------------- | ------- | ----------- |
| Application appearance          | System  | Yes         |
| Navigation labels               | Off     | Yes         |
| Hide navigation while scrolling | On      | Yes         |
| Aurora idle animation           | On      | Yes         |
| Haptic feedback                 | On      | Yes         |

| ID      | Development requirement                                        |
| ------- | -------------------------------------------------------------- |
| DEV-111 | Centralized preference management.                             |
| DEV-112 | Persist user preferences across application launches.          |
| DEV-113 | Apply appearance changes immediately.                          |
| DEV-114 | Apply navigation preferences without requiring an app restart. |
| DEV-115 | System accessibility preferences take precedence.              |
| DEV-116 | Separate developer configurations from user preferences.       |

# **11. Animation and performance**

| ID      | Development requirement                                              |
| ------- | -------------------------------------------------------------------- |
| DEV-117 | Reusable Aurora Bloom transition.                                    |
| DEV-118 | Fluid contextual symbol replacement.                                 |
| DEV-119 | Crossfade fallback for unsupported morphs.                           |
| DEV-120 | Subtle breathing animation for Aurora Entry.                         |
| DEV-121 | Pause decorative animation during scrolling.                         |
| DEV-122 | Pause decorative animation during app inactivity.                    |
| DEV-123 | Respect Reduce Motion.                                               |
| DEV-124 | Respect haptic feedback preferences.                                 |
| DEV-125 | Avoid unstable navigation transitions during minor scroll movements. |
| DEV-126 | Maintain responsive scrolling during AI processing.                  |
| DEV-127 | Avoid unnecessary rendering of hidden components.                    |

The Aurora morphing sheet and expressive glass materials are important areas for early technical prototyping because their implementation feasibility and performance have not yet been validated.

# **12. Reusable component library**

We can already identify the core components that Codex should develop.

Navigation components

AuroraNavigationPanel

AuroraEntryButton

ContextualNavigationButton

MoreSheet

AuroraEntrySheet

Expense components

ExpenseRow

ExpenseList

DateGroupHeader

MonthlySummary

MonthSelector

ExpenseForm

AmountField

AI components

AISuggestionBanner

AITextInput

VoiceInput

AIProcessingView

ConfidenceIndicator

ExtractionReview

Shared components

AuroraGlass

TagChip

FilterChip

SearchField

EmptyState

ErrorState

LoadingState

PrimaryButton

SecondaryButton

SettingsRow

These component names are proposed naming conventions, not finalized Swift types.

# **13. Testing and quality requirements**

| ID      | Development requirement                                   |
| ------- | --------------------------------------------------------- |
| DEV-128 | Unit tests for financial calculations.                    |
| DEV-129 | Unit tests for expense grouping and filtering.            |
| DEV-130 | Tests for AI extraction validation.                       |
| DEV-131 | Tests for navigation destination mapping.                 |
| DEV-132 | Tests for navigation visibility rules.                    |
| DEV-133 | Tests for preference persistence.                         |
| DEV-134 | UI tests for expense creation workflows.                  |
| DEV-135 | Visual regression tests for Light and Dark appearances.   |
| DEV-136 | Accessibility testing with Dynamic Type and VoiceOver.    |
| DEV-137 | Reduce Motion and Reduce Transparency testing.            |
| DEV-138 | iPhone and iPad layout validation.                        |
| DEV-139 | Performance testing with large expense histories.         |
| DEV-140 | Offline operation testing.                                |
| DEV-141 | Tests for preventing accidental loss of unsaved expenses. |

# **14. Proposed development sequence**

I would organize the development work into dependency-based milestones rather than starting by implementing the Expenses screen directly.

1. **Application foundation**

   Project structure, architecture, dependency management and configuration.
2. **Data and domain foundation**

   Expense models, persistence, repositories and deterministic financial calculations.
3. **Neural Aurora design system**

   Tokens, typography, colors, materials and reusable components.
4. **Application shell**

   Adaptive Aurora Navigation, screen routing, state preservation and preferences.
5. **Expenses feature**

   Expense list, monthly summary, date grouping, month selection and filtering.
6. **Expense creation**

   Unified manual, text and voice entry, validation and review.
7. **AI foundation**

   Local model integration, extraction, natural-language search and suggestions.
8. **Remaining application features**

   Insights, tags, recurring expenses, reports, backup, restore and settings.
9. **Quality and deployment**

   Functional tests, accessibility, performance, device validation and release preparation.

# **15. Requirements still requiring technical decisions**

We should not prematurely freeze the following just because the UI design is approved.

| Technical area           | Decision required                                     |
| ------------------------ | ----------------------------------------------------- |
| UI framework             | SwiftUI, UIKit or hybrid                              |
| Application architecture | State management and module boundaries                |
| Minimum OS version       | Supported iOS and iPadOS versions                     |
| Local AI                 | Models, inference frameworks and device compatibility |
| Speech processing        | Recognition framework and offline capabilities        |
| Dependency management    | Package and module strategy                           |
| Concurrency              | AI processing, database access and background tasks   |
| Configuration            | Typed configuration versus external configuration     |
| Error handling           | Shared error model and recovery strategy              |
| Logging                  | Diagnostic logging and privacy                        |
| Testing                  | Frameworks and quality gates                          |
| CI/CD                    | Build automation and release process                  |
| Deployment               | Signing, distribution and App Store process           |

# **16. Requirements management for Codex**

I recommend maintaining five separate requirement registers.

| Register   | Responsibility                                                       |
| ---------- | -------------------------------------------------------------------- |
| **REQ-V1** | What the application must do                                         |
| **UX-V1**  | How users experience the application                                 |
| **SCR-V1** | Screen-specific layout requirements                                  |
| **NAV-V1** | Adaptive Aurora navigation requirements                              |
| **DEV-V1** | How the approved requirements translate into development obligations |

Later, we should introduce **TECH-V1** for explicitly approved technology and architecture decisions.

## **Overall assessment**

# **141**

Candidate development requirements

# **20**

Approved navigation decisions

# **14**

Expenses screen design decisions

# **6**

Proposed requirements registers

**My recommendation is to continue deriving development requirements alongside our UI/UX design process.** That way, every approved screen produces not only a Figma design but also a set of implementable and testable requirements for Codex.

The 141 requirements above are a **first-pass derived register**, not yet a frozen development specification. Some are direct consequences of your approved decisions, while others—such as the proposed modular architecture, service boundaries, configuration contracts and testing strategy—are engineering recommendations I have introduced.

We should eventually consolidate, deduplicate, add source-decision references and define acceptance criteria before freezing DEV-V1. This will make the development handoff significantly more reliable than providing Codex with Figma screens alone.