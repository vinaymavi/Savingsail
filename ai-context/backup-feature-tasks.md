# Backup and restore implementation tasks

Status: **In progress.** A checked task indicates only the work described, not end-to-end release readiness.

The user requested the UI and local flow with iCloud mocked. The development build uses a separate local mock database, explicitly labeled as device-only; no iCloud backup or cross-device transfer occurs. iCloud entitlements are disabled in the current app configuration so the personal team can build while the real provider is deferred. Mock restore replaces normal app data after confirmation and must be tested with disposable data.

The development-only mock connects frequency selection, immediate/manual backups, foreground due checks, persisted status, selection and confirmed transactional restore. It stages a JSON file and passes its path to a simulated upload with a 5–20 second delay; progress displays 0, 33, 66 and 100 percent. An optional backup-completion notification defaults to off and requests system permission. The simulated uploaded file remains on this device; previous SQLite-based mock backups are not imported. Interactive device checks, interruption and notification verification, and real iCloud remain outstanding. Uninstalling the app may remove both local data and the mock file.

- [x] Implement calendar schedule calculation for weekly, two-week and month-end backups; verify representative calendar boundaries.
- [ ] Persist automatic-backup configuration, due dates and operation status in the normal app database, with automatic backup off by default. Schema and basic enable/disable operations are implemented; integration and device verification remain.
- [ ] Implement versioned, consistent JSON snapshots and validation for expenses, tags, recurring data and app settings; exclude operational state and developer test data. Initial snapshot, validation and transactional restore functions exist; comprehensive schema, rollback and device tests remain.
- [ ] Implement and verify app-managed iCloud storage, per-device identity, safe replacement, availability and synchronization status. An unconnected Swift storage foundation stages UUID-named files with coordinated atomic local writes and reports upload state separately; it is not yet proven safe for iCloud replacement or connected to the app. Expo declares a provisional iCloud Documents entitlement and container; Apple developer account registration, provisioning, discovery, download and device testing remain.
- [ ] Coordinate immediate, scheduled and manual backups, failure retry, operation continuity and notifications; never report success before the storage operation establishes it.
- [ ] Implement selection, validation, warning and transactional restore, preserving existing data on failure and disabling automatic backup after restore.
- [ ] Build the approved Backup & Restore bottom-sheet flow, including a single-select frequency sheet and Done action, progress, status and privacy note.
- [ ] Test schedules, snapshot validation and restore failures, iCloud interruption, 7,200 expenses, iPhone/iPad and accessibility.

Technical dependencies: verify iCloud entitlements, cross-device identity after reinstall, atomic replacement and the synchronization status iOS exposes. Operations continuing after leaving the screen do not guarantee completion after the app is suspended or terminated.

Provisioning attempt: Xcode rejected iCloud Documents for the currently configured personal development team; the existing provisioning profile lacks the required iCloud entitlements. An eligible developer team and registered container are needed for signed-device verification. The Expo prebuild regenerated the ignored iOS directory; CocoaPods and the previous team setting were restored. Backup and restore remain disconnected and must not be treated as operational.
