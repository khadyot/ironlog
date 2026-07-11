# Offline-First Guard — IronLog

This is the non-negotiable architectural boundary for IronLog, equivalent in weight to the privacy-first-guard skill on Expense Tracker. Read this before adding any dependency, any button, or any feature that touches the network.

## The rule

IronLog's entire value proposition, and its portfolio positioning ("the workout log that's actually yours"), rests on one claim being true at all times: **nothing about core app functionality requires an account, a server, or an internet connection.**

This is not a style preference. It is the product. Every decision that weakens this claim weakens the reason the app exists.

## What this means concretely

- **No cloud database.** No Firebase, no Supabase, no remote Postgres, no backend of any kind. The SQLite database on-device is the only data store that exists.
- **No user authentication.** No login screen, no signup flow, no "Continue with Google/Apple", no email verification, no password reset flow. There is no concept of a user account anywhere in this app.
- **No required third-party API calls.** No Google Fit, no Apple Health, no Strava, no wearable integration, no analytics/telemetry SDK phoning home. If a future task proposes one of these, flag it back to the architect rather than implementing it, this is a scope decision that needs explicit sign-off, not a default.
- **No forced network dependency for any core flow.** Logging a workout, viewing history, exporting data, and using the rest timer must all work with the device in airplane mode.

## Data export, not data sync

The "own your data" claim needs to be provable, not just stated. This means:

- CSV export via `expo-file-system` + `expo-sharing` must actually work and produce a complete, human-readable file, not a stub alert.
- Export happens entirely on-device, no upload step, no intermediate server, the file goes straight to the OS share sheet.
- No feature should ever require the export/import round-trip to work, it's a convenience and a proof point, not a dependency.

## The one thing that's fine

Standard app store distribution (Play Store, or a downloadable APK via GitHub Releases) is not a violation of this rule, that's how the binary reaches the device, not a runtime dependency. The Vercel web demo is also fine, it's a static deployment of the same local-first app, not a backend.
