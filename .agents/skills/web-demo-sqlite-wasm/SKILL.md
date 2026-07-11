# Web Demo SQLite WASM — IronLog

Governs the Vercel web build specifically, where `expo-sqlite` has to run inside a browser rather than natively on-device. Read this before starting any work on the web deployment target.

## Why this needs its own skill

This is the same category of risk that was flagged and caught before executing the Expense Tracker web demo: `expo-sqlite`'s web target depends on a WASM SQLite build (`wa-sqlite` or equivalent) that needs to be correctly bundled and served, and browsers require specific cross-origin headers before they'll allow the persistent storage mode SQLite needs (OPFS). Getting either of these wrong doesn't throw a clear error, it silently degrades (data not persisting across reloads, or the app failing to boot on web only). Confirm this setup **before** declaring the web demo done, not after deploying and finding out from broken user testing.

## Required checks before shipping the web demo

1. **Cross-origin isolation headers.** OPFS-backed persistent SQLite storage requires the page to be served with:
   - `Cross-Origin-Opener-Policy: same-origin`
   - `Cross-Origin-Embedder-Policy: require-corp`

   These need to be set in `vercel.json` (or equivalent headers config for whatever hosting is actually used). Verify they are present in the deployed response headers, not just the config file, headers configs are a common place for silent misconfiguration.

2. **WASM asset path.** The SQLite WASM binary must be served from a path the app actually requests it from. Do not assume the default bundler output path is correct, confirm it against whatever `expo-sqlite`'s current web documentation specifies for the installed version, and verify the file is actually present in the built `dist`/`web-build` output before deploying.

3. **Fallback behavior.** If cross-origin isolation can't be achieved on the hosting setup for some reason, confirm what `expo-sqlite` falls back to (likely a non-persistent in-memory mode) and make sure that's an acceptable, clearly-labeled state for the web demo rather than a silent data-loss trap. The web demo does not need to persist across sessions, since its job is to let evaluators try the app, but it must not pretend to persist and then silently fail to.

## What does NOT need special handling

Unlike Expense Tracker, IronLog has no native-only feature like SMS parsing that's structurally impossible on web. Everything in IronLog (logging, history, timer, export) should work on the web build. If any feature turns out to need native-only APIs during implementation, apply the same honesty principle used for Expense Tracker's SMS demo: label it clearly as mobile-only rather than silently breaking or faking it on web.
