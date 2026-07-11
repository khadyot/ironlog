import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const exercises = sqliteTable('exercises', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    muscle: text('muscle'),
    equipment: text('equipment'),
    category: text('category'),
    instructions: text('instructions'),
});

export const workouts = sqliteTable('workouts', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(), // e.g., "Morning Routine" or "Leg Day"
    startTime: integer('start_time').notNull(), // timestamp. If null, it's a template? No, templates are different.
    endTime: integer('end_time'),
    duration: integer('duration'), // in seconds
    note: text('note'),
    status: text('status').default('in_progress'), // in_progress, completed
});

export const workoutExercises = sqliteTable('workout_exercises', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    workoutId: integer('workout_id').references(() => workouts.id).notNull(),
    exerciseId: integer('exercise_id').references(() => exercises.id).notNull(),
    order: integer('order').notNull(),
});

export const sets = sqliteTable('sets', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    workoutExerciseId: integer('workout_exercise_id').references(() => workoutExercises.id).notNull(),
    type: text('type').default('normal'), // normal, warmup, drop, failure
    weight: real('weight'),
    reps: integer('reps'),
    rpe: real('rpe'),
    completed: integer('completed', { mode: 'boolean' }).default(false),
    order: integer('order').notNull(),
});

export const measurements = sqliteTable('measurements', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    type: text('type').notNull(), // weight, body_fat, calories, etc.
    value: real('value').notNull(),
    unit: text('unit').default('kg'),
    date: integer('date').notNull(), // timestamp
});

export const routines = sqliteTable('routines', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    note: text('note'),
});

export const routineExercises = sqliteTable('routine_exercises', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    routineId: integer('routine_id').references(() => routines.id).notNull(),
    exerciseId: integer('exercise_id').references(() => exercises.id).notNull(),
    order: integer('order').notNull(),
});
