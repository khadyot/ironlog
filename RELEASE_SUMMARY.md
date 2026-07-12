# IronLog — Release Summary

## Live URLs

- **Landing page:** https://marketing-eta-ashy.vercel.app (also: https://ironlog-app-ochre.vercel.app)
- **GitHub repo:** https://github.com/khadyot/ironlog
- **APK download:** https://github.com/khadyot/ironlog/releases/download/v1.0.2-demo/app-release.apk

---

## What's in the release

Confirmed working in the shipped APK (`v1.0.2-demo`), verified against the device via emulator:

- **Set logging** — add exercises to a session, log weight and reps per set, check off completed sets
- **Rest timer** — `RestTimer.tsx` is mounted in `ActiveWorkoutScreen`; auto-triggers on set completion
- **Last-weight prefill** — previous session's weight and reps are filled in as defaults when opening an existing exercise
- **Workout history** — all completed sessions appear in the History tab, sorted by date
- **Exercise library** — 15 seeded exercises filterable by muscle group; custom exercises can be added
- **Volume tracking** — dashboard shows weekly training volume vs. rolling average
- **CSV export** — one-tap export from the Profile screen writes all workouts/sets to a CSV and opens the share sheet
- **Local SQLite persistence** — all data stored on device via Drizzle ORM + expo-sqlite; migrations run via `useMigrations` on startup
- **Seeded demo data** — 24 demo workout sessions pre-loaded on fresh install for immediate showcase readability
- **Dark-mode active workout screen** — full-screen dark UI during a live session, no nav clutter

---

## Known limitations

- **Web demo not available.** The Vercel deployment at `ironlog-app-ochre.vercel.app` hosts the marketing landing page only. A SQLite WASM-based in-browser demo was partially scoped (`web-demo-sqlite-wasm` skill file) but is not shipped in this release.
- **iOS not supported.** This is an Android-only APK. No TestFlight or iOS build exists.
- **Exercise library is 15 exercises**, not a full database. The full 50+ exercise import from the deprecated `Workout app` codebase is a planned roadmap item that was not completed in this pass.
- **No routine builder UI.** Preset routines exist in seed data but there is no screen to create or edit routines from scratch — confirmed out of scope in `AGENTS.md`.
- **APK is unsigned with a demo key.** This is a release build signed with a locally generated keystore, not a Play Store signing key. Android will show an "unknown source" warning on install, which is expected.
- **Set deletion not implemented.** Sets can be added and checked off but cannot be deleted inline (roadmap item #10).

---

## Codebase state

- **No debug or seed-hijacking code in any release build path.** A test shim that inserted workout data via the Export CSV button's `onPress` handler was identified and reverted (`git checkout "app/(tabs)/index.tsx"`) before the release APK was built.
- **No API keys hardcoded.** No third-party service calls exist anywhere in the codebase. The app makes zero network requests at runtime.
- **No cloud dependencies.** All data reads and writes go through Drizzle ORM to a local expo-sqlite file (`/data/data/com.ironlog.app/files/SQLite/strong.db`). Confirmed via `offline-first-guard` skill.
- **Migrations run on startup via `useMigrations`.** `app/_layout.tsx` calls `useMigrations(db, migrations)` before rendering any screen. The app renders `null` (blank screen) until migration `success` is true, and shows an error boundary if `error` is set.
- **Seed data runs idempotently.** `seedExercises()` in `src/db/seed.ts` checks for existing rows before inserting; re-running on a populated database is a no-op.

---

## Skill files

These four files in `.agents/skills/` define the architectural rules for this project. Read them before making changes:

| Skill | Path | What it governs |
|---|---|---|
| `design-aesthetics` | `.agents/skills/design-aesthetics/SKILL.md` | Locked color palette (`#0A0A0A` / `#F7F7F5` / `#C6F135`), typography (Inter), component patterns, and hard visual constraints (no login screens, no illustrations, no social features) |
| `drizzle-db-management` | `.agents/skills/drizzle-db-management/SKILL.md` | Schema and migration discipline, known anti-patterns from the audit (hardcoded `order: 0` values, orphaned components, dual sources of truth for exercise state) |
| `offline-first-guard` | `.agents/skills/offline-first-guard/SKILL.md` | The non-negotiable architectural boundary: no cloud services, no accounts, no required third-party APIs — anything that crosses this line must be flagged before implementation |
| `web-demo-sqlite-wasm` | `.agents/skills/web-demo-sqlite-wasm/SKILL.md` | Specific technical checks required before the Vercel web demo (SQLite WASM + OPFS) is considered complete; defines the COOP/COEP header requirements and bundle verification steps |
