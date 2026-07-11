# AGENTS.md — IronLog (working name)

This file governs every agent task run against this project. Read this and the relevant skill files in `.agents/skills/` before starting any work.

## Project identity

IronLog is a local-first, privacy-first workout tracking app being built from an existing 75%-complete codebase (`Strong App`, internally renamed IronLog going forward). A parallel earlier attempt (`Workout app`) exists in the same workspace and is being deprecated, not merged, a small number of specific assets are being extracted from it (see Roadmap below) and the rest is archived.

**Positioning:** "The workout log that's actually yours." No account, no subscription, no cloud dependency, full data ownership via local export. This claim is grounded in real market research (Reddit and app store review analysis of Strong, Hevy, Jefit, StrongLifts, FitNotes), not a guess, see `market-research-summary.md` if present for the source findings.

## Skills index

Read all four before touching code:

- `skills/design-aesthetics/SKILL.md` — locked color palette, typography, component patterns, and hard visual requirements (no login screens, no social features, no illustrations)
- `skills/drizzle-db-management/SKILL.md` — schema/migration discipline, known anti-patterns from the audit (hardcoded ordering, orphaned components, dual sources of truth)
- `skills/offline-first-guard/SKILL.md` — the non-negotiable architectural boundary, no cloud, no accounts, no required third-party APIs
- `skills/web-demo-sqlite-wasm/SKILL.md` — specific technical checks required before the Vercel web demo is considered done

## Operating discipline

- One step at a time. Complete and verify each roadmap step before moving to the next, do not batch multiple steps into one pass.
- Flag anything that seems to require a cloud service, an API key, or a login screen back to the architect (Claude) rather than implementing it. Per `offline-first-guard`, this is a hard boundary, not a style call.
- Do not fabricate dependencies, file references, or category names that don't exist in the actual codebase. If something referenced in a prompt doesn't match what's actually in the repo, stop and flag it rather than guessing.
- When a component or service is built, it isn't done until it's actually mounted/wired into a real screen a user can reach. An unintegrated component (see `RestTimer.tsx` in the audit) is incomplete work, not finished work waiting for a hookup step.

## Roadmap (minimum viable showcase scope)

In priority order. Scope creep beyond this list (full routine builder/editor UI, social features, wearable integrations, family/health tracking) is explicitly out unless the architect signs off on expanding scope:

1. Project setup: confirm Strong App/IronLog as the sole codebase going forward, archive `Workout app` into a clearly labeled non-active folder, apply the rename across `app.json`/`package.json`/display name.
2. Remove the Google Fit integration stub button and starter template leftovers (`modal.tsx`, `scripts/reset-project.js`).
3. Fix hardcoded `order: 0` / `order: 999` values per `drizzle-db-management`.
4. Mount `RestTimer.tsx` into `ActiveWorkoutScreen`, auto-triggered on set completion.
5. Import the 50+ exercise dataset from the deprecated `Workout app`'s `src/data/exercises.ts` into IronLog's seed file, reconciling the field-name mismatch (`primaryMuscles`/`equipment` etc. vs. the current schema).
6. Seed 3-4 preset routine templates and wire Quick Start to copy `routine_exercises` into `workout_exercises` on session start.
7. Implement real CSV export on the Profile screen using the already-installed `expo-file-system` + `expo-sharing`.
8. Add last-weight prefill, when logging a new set, pull the previous session's weight/reps for that exercise as the default input value.
9. Verify repeated-exercise-in-one-workout and superset-style flows work cleanly given the existing relational schema, this should already work structurally, confirm with a real test pass.
10. Add set deletion in `SetRow`.
11. Full UI redesign per `design-aesthetics`, applied last, once functional scope is closed, same sequencing used on Expense Tracker.
12. Portfolio hosting: landing page, Vercel web demo (per `web-demo-sqlite-wasm`), downloadable APK via GitHub Releases.

## Non-goals (confirmed out of scope)

- Full routine builder/editor UI
- Family member / blood pressure tracking (orphaned Version A feature)
- Any wearable or health platform integration
- Social features of any kind
- Charts beyond what's already scoped
