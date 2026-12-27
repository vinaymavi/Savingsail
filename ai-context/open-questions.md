# Open questions

- For the More feature, define report/export formats and backup and restore semantics. See [More feature draft](more-feature-draft.md).
- How will app versions map to GitHub tags during releases, and should that process be automated?
- Where are the complete original req v1 and approved revisions? Reconcile them with the candidate register when available.
- What belongs in the first release, and what acceptance criteria and supported device and OS versions apply?
- What are the rules for editing and deleting saved expenses and managing tags? Which colors should be available, and which single fallback icon and color should existing tags without appearance data receive?
- What currency options, region and location mappings, and location permission timing should be used?
- Which Figma screens, interactions and states are approved and ready for implementation?
- If dedicated speech capture is revisited, what privacy, language and fallback behaviors should apply? The privacy characteristics of device-provided dictation remain to be assessed separately.
- Do React Native, Expo and TypeScript meet the text-to-expense AI, Aurora design and local-data feasibility checks? What architecture, local model and device coverage should be selected?
- What are the approved backup, restoration, privacy and security requirements?
- What environment setup remains, and what repository and distribution decisions are needed?

The recovered readiness package provides further detail and recommendations. These questions do not imply feature commitments.

- Recurring expenses: verify add/edit, tag selection, pause/resume, catch-up and layout on physical iPhone and iPad. Decide whether background generation is needed in a later scope.
