# Drizzle DB Management — IronLog

Governs all database schema, query, and migration work against IronLog's `expo-sqlite` + Drizzle ORM local database (`strong.db` / renamed on rebrand). Read this before touching `src/db/schema.ts`, any migration, or any Drizzle query.

## Schema change discipline

- Every schema change goes through `drizzle-kit generate`, producing a versioned migration file in `drizzle/`. Never hand-edit the SQLite file directly, and never change `schema.ts` without a matching migration committed alongside it.
- Migration files are additive history, do not edit a previously-generated migration file after it has been committed. If a mistake needs fixing, generate a new corrective migration.
- Foreign key relationships must be declared explicitly in `schema.ts` (as the existing `workout_exercises` and `sets` junction tables already do), never simulated by matching string fields across tables.

## Known anti-patterns to avoid (carried over from audit findings)

- **Never hardcode sequence/order values.** The audit flagged `order: 0` and `order: 999` as hardcoded placeholders with `// TODO: Fix order` comments left in place. Any insert into an ordered table (`workout_exercises.order`, `sets.order`, `routine_exercises.order`) must compute the correct next value, typically `MAX(order) + 1` scoped to the parent record, not a literal constant.
- **Never leave a component or service half-integrated.** `RestTimer.tsx` was fully built and functional but never mounted anywhere, with a `// TODO: Integrate this` comment left as the only trace. If a task builds a component or service, the task is not complete until it is actually wired into a screen and exercised by a real user flow.
- **Never introduce a second source of truth for the same data.** Version A's failure mode was a live `AppContext` state array and a separate `AsyncStorage` write that could drift apart. IronLog's entire persistence model is the SQLite database via Drizzle, no parallel in-memory caches, no duplicate state that has to be manually kept in sync. If a screen needs reactive data, use `useLiveQuery` directly against the table, not a copy of it in component state.

## Query patterns

- Prefer `useLiveQuery(db.select()...)` for any data a screen displays, so the UI updates automatically on writes, rather than manual refetch-after-mutation patterns.
- Keep query logic in a dedicated data-access layer (mirroring the existing `getWorkoutDetails(workoutId)` pattern) rather than inlining raw Drizzle queries directly inside screen components, this keeps screens readable and queries reusable.
- Seed data changes (`src/db/seed.ts`) should remain idempotent, checking `existing.length === 0` before inserting, exactly as the current `seedExercises()` does, so re-running the app never duplicates seed rows.

## Web build considerations

Drizzle over `expo-sqlite` behaves differently in a browser context than on-device. See the `web-demo-sqlite-wasm` skill before doing any work related to the Vercel web demo specifically, this file covers native/mobile schema and query discipline only.
