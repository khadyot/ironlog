import { db } from './client';
import { exercises, routineExercises, routines, sets, workoutExercises, workouts } from './schema';

/**
 * Reconciled Exercise Dataset imported from `_deprecated-workout-app/Workout app/src/data/exercises.ts` (`EXERCISES`).
 *
 * Mapping Choices & Reconciliation Rules applied across all entries:
 * 1. `primaryMuscles: string[]` & `secondaryMuscles: string[]` -> combined and mapped to `muscle: text` by joining both arrays into a comma-separated string (e.g., "chest, triceps, shoulders").
 * 2. `equipment: string[]` -> mapped to `equipment: text` by joining the array into a comma-separated string (e.g., "bodyweight, pullup_bar").
 * 3. `difficulty` and `type` ('strength' | 'cardio' | 'plyo') -> mapped into `category: text` formatted as `${type} (${difficulty})` (e.g., "strength (intermediate)") to cleanly preserve both dimensions of information without adding new columns.
 * 4. `sampleSets`, `sampleReps`, and `imagePlaceholder` -> dropped because they have no equivalent field in the current schema.
 * 5. `instructions` -> explicitly set to `null` for imported rows rather than fabricating placeholder instruction text.
 *
 * Note: The source dataset `_deprecated-workout-app/Workout app/src/data/exercises.ts` contains 15 complete mock rows (`id: '1'` through `'15'`),
 * with original author notes indicating `// 50+ comprehensive exercises...` and `// ... (Expand to 50+ by fetching from...)`.
 */
const INITIAL_EXERCISES = [
    { name: 'Bench Press', muscle: 'chest, triceps, shoulders', equipment: 'barbell', category: 'strength (intermediate)', instructions: null },
    { name: 'Push Ups', muscle: 'chest, triceps, shoulders', equipment: 'bodyweight', category: 'strength (beginner)', instructions: null },
    { name: 'Pull Ups', muscle: 'back, lats, biceps', equipment: 'bodyweight, pullup_bar', category: 'strength (intermediate)', instructions: null },
    { name: 'Deadlift', muscle: 'back, hamstrings, glutes, traps', equipment: 'barbell', category: 'strength (advanced)', instructions: null },
    { name: 'Squats', muscle: 'quads, glutes, hamstrings, calves', equipment: 'barbell', category: 'strength (intermediate)', instructions: null },
    { name: 'Lunges', muscle: 'quads, glutes, hamstrings', equipment: 'bodyweight, dumbbell', category: 'strength (beginner)', instructions: null },
    { name: 'Overhead Press', muscle: 'shoulders, triceps', equipment: 'dumbbell, barbell', category: 'strength (intermediate)', instructions: null },
    { name: 'Bicep Curls', muscle: 'biceps', equipment: 'dumbbell', category: 'strength (beginner)', instructions: null },
    { name: 'Tricep Dips', muscle: 'triceps, chest', equipment: 'bodyweight', category: 'strength (beginner)', instructions: null },
    { name: 'Plank', muscle: 'core, shoulders', equipment: 'bodyweight', category: 'strength (beginner)', instructions: null },
    { name: 'Burpees', muscle: 'full_body', equipment: 'bodyweight', category: 'cardio (intermediate)', instructions: null },
    { name: 'Romanian Deadlift', muscle: 'hamstrings, glutes, back', equipment: 'barbell', category: 'strength (intermediate)', instructions: null },
    { name: 'Leg Press', muscle: 'quads, glutes', equipment: 'machine', category: 'strength (beginner)', instructions: null },
    { name: 'Calf Raises', muscle: 'calves', equipment: 'bodyweight', category: 'strength (beginner)', instructions: null },
    { name: 'Lateral Raises', muscle: 'shoulders', equipment: 'dumbbell', category: 'strength (intermediate)', instructions: null },
];

export const seedExercises = async () => {
    try {
        const existing = await db.select().from(exercises).limit(1);
        if (existing.length === 0) {
            console.log('Seeding exercises...');
            await db.insert(exercises).values(INITIAL_EXERCISES);
            console.log('Exercises seeded!');
        }
        await seedRoutines();
    } catch (e) {
        console.error('Error seeding exercises or routines:', e);
    }
};

export const seedRoutines = async () => {
    try {
        const existingRoutines = await db.select().from(routines).limit(1);
        if (existingRoutines.length === 0) {
            console.log('Seeding routines...');
            const allExercises = await db.select().from(exercises);

            const presetRoutines = [
                {
                    name: 'Push Day',
                    note: 'Chest, shoulders, and triceps focus',
                    exercises: ['Bench Press', 'Overhead Press', 'Push Ups', 'Tricep Dips', 'Lateral Raises']
                },
                {
                    name: 'Pull Day',
                    note: 'Back and biceps focus',
                    exercises: ['Pull Ups', 'Deadlift', 'Bicep Curls', 'Romanian Deadlift']
                },
                {
                    name: 'Leg Day',
                    note: 'Lower body and calves focus',
                    exercises: ['Squats', 'Lunges', 'Leg Press', 'Romanian Deadlift', 'Calf Raises']
                },
                {
                    name: 'Full Body',
                    note: 'Complete full body workout routine',
                    exercises: ['Bench Press', 'Squats', 'Pull Ups', 'Overhead Press', 'Bicep Curls', 'Lateral Raises']
                }
            ];

            for (const preset of presetRoutines) {
                const [insertedRoutine] = await db.insert(routines).values({
                    name: preset.name,
                    note: preset.note,
                }).returning();

                for (let i = 0; i < preset.exercises.length; i++) {
                    const exName = preset.exercises[i];
                    const foundEx = allExercises.find((e) => e.name === exName);
                    if (foundEx) {
                        await db.insert(routineExercises).values({
                            routineId: insertedRoutine.id,
                            exerciseId: foundEx.id,
                            order: i,
                        });
                    }
                }
            }
            console.log('Routines seeded!');
        }
        await seedWorkoutHistory();
    } catch (e) {
        console.error('Error seeding routines or history:', e);
    }
};

export const seedWorkoutHistory = async () => {
    try {
        const existingWorkouts = await db.select().from(workouts).limit(1);
        if (existingWorkouts.length === 0) {
            console.log('Seeding demo workout history...');
            const allExercises = await db.select().from(exercises);
            if (allExercises.length === 0) return;

            const now = Date.now();
            const oneDayMs = 86400 * 1000;

            // Define 6 weeks of realistic history (weekIdx 0 is 5 weeks ago, weekIdx 5 is current week)
            for (let weekIdx = 0; weekIdx < 6; weekIdx++) {
                const weeksAgo = 5 - weekIdx;
                
                // 4 sessions per week: Push (6 days into week), Pull (4 days), Leg (2 days), Full Body (1 day)
                const sessionTemplates = [
                    {
                        name: 'Push Day',
                        daysAgo: weeksAgo * 7 + 6,
                        exercises: ['Bench Press', 'Overhead Press', 'Push Ups', 'Tricep Dips', 'Lateral Raises']
                    },
                    {
                        name: 'Pull Day',
                        daysAgo: weeksAgo * 7 + 4,
                        exercises: ['Pull Ups', 'Deadlift', 'Bicep Curls', 'Romanian Deadlift']
                    },
                    {
                        name: 'Leg Day',
                        daysAgo: weeksAgo * 7 + 2,
                        exercises: ['Squats', 'Lunges', 'Leg Press', 'Calf Raises']
                    },
                    {
                        name: 'Full Body',
                        daysAgo: weeksAgo * 7 + 1,
                        exercises: ['Bench Press', 'Squats', 'Overhead Press', 'Bicep Curls', 'Lateral Raises']
                    }
                ];

                for (const session of sessionTemplates) {
                    if (session.daysAgo <= 0) continue;

                    const dayStart = now - (session.daysAgo * oneDayMs);
                    const hour = (session.daysAgo % 2 === 0) ? 17 : 8; // Alternate morning/evening sessions
                    const minutes = (session.daysAgo * 13) % 45;
                    const startTime = dayStart + (hour * 3600 * 1000) + (minutes * 60 * 1000);
                    const duration = 2700 + ((session.daysAgo * 110) % 900); // 45 to 60 minutes
                    const endTime = startTime + (duration * 1000);

                    const [insertedWorkout] = await db.insert(workouts).values({
                        name: session.name,
                        startTime,
                        endTime,
                        duration,
                        status: 'completed'
                    }).returning();

                    for (let i = 0; i < session.exercises.length; i++) {
                        const exName = session.exercises[i];
                        const foundEx = allExercises.find((e) => e.name === exName);
                        if (!foundEx) continue;

                        const [insertedWEx] = await db.insert(workoutExercises).values({
                            workoutId: insertedWorkout.id,
                            exerciseId: foundEx.id,
                            order: i
                        }).returning();

                        // Calculate progressive weights and reps based on weekIdx
                        let weight = 0;
                        let reps = 10;

                        switch (exName) {
                            case 'Bench Press':
                                weight = 75 + weekIdx * 2.5;
                                reps = 8;
                                break;
                            case 'Overhead Press':
                                weight = 42.5 + Math.floor(weekIdx / 2) * 2.5;
                                reps = 8;
                                break;
                            case 'Push Ups':
                            case 'Tricep Dips':
                            case 'Pull Ups':
                                weight = 0;
                                reps = 12 + weekIdx;
                                break;
                            case 'Lateral Raises':
                                weight = 10 + Math.floor(weekIdx / 2) * 2;
                                reps = 12;
                                break;
                            case 'Deadlift':
                                weight = 110 + weekIdx * 4;
                                reps = 5;
                                break;
                            case 'Bicep Curls':
                                weight = 14 + Math.floor(weekIdx / 2) * 2;
                                reps = 10;
                                break;
                            case 'Romanian Deadlift':
                                weight = 80 + weekIdx * 2;
                                reps = 8;
                                break;
                            case 'Squats':
                                weight = 95 + weekIdx * 3;
                                reps = 8;
                                break;
                            case 'Lunges':
                                weight = 20 + Math.floor(weekIdx / 2) * 4;
                                reps = 10;
                                break;
                            case 'Leg Press':
                                weight = 150 + weekIdx * 6;
                                reps = 10;
                                break;
                            case 'Calf Raises':
                                weight = 40 + Math.floor(weekIdx / 2) * 10;
                                reps = 15;
                                break;
                        }

                        // Insert 3 sets per exercise
                        for (let s = 0; s < 3; s++) {
                            await db.insert(sets).values({
                                workoutExerciseId: insertedWEx.id,
                                type: 'normal',
                                weight,
                                reps,
                                completed: true,
                                order: s
                            });
                        }
                    }
                }
            }
            console.log('Demo workout history seeded!');
        }
    } catch (e) {
        console.error('Error seeding workout history:', e);
    }
};
