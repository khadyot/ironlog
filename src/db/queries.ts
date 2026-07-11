import { and, asc, desc, eq } from 'drizzle-orm';
import { db } from './client';
import { exercises, sets, workoutExercises, workouts } from './schema';

export const getWorkoutDetails = (workoutId: number) => {
    return db.select({
        id: workoutExercises.id,
        exerciseId: workoutExercises.exerciseId,
        workoutId: workoutExercises.workoutId,
        name: exercises.name,
        order: workoutExercises.order,
    })
        .from(workoutExercises)
        .innerJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
        .where(eq(workoutExercises.workoutId, workoutId))
        .orderBy(asc(workoutExercises.order));
};

export const getSetsForExercise = (workoutExerciseId: number) => {
    return db.select().from(sets).where(eq(sets.workoutExerciseId, workoutExerciseId)).orderBy(asc(sets.order));
};

export const getMostRecentPreviousSet = async (exerciseId: number) => {
    const result = await db.select({
        weight: sets.weight,
        reps: sets.reps,
    })
        .from(sets)
        .innerJoin(workoutExercises, eq(sets.workoutExerciseId, workoutExercises.id))
        .innerJoin(workouts, eq(workoutExercises.workoutId, workouts.id))
        .where(
            and(
                eq(workoutExercises.exerciseId, exerciseId),
                eq(workouts.status, 'completed')
            )
        )
        .orderBy(desc(workouts.startTime), desc(sets.order))
        .limit(1);

    return result[0] ?? null;
};

export const getPrefillSetData = async (workoutExerciseId: number, exerciseId: number) => {
    // 1. If any sets already exist for this exact workoutExerciseId in the current session, prefill from the most recent one within that same instance.
    const currentInstanceSet = await db.select({
        weight: sets.weight,
        reps: sets.reps,
    })
        .from(sets)
        .where(eq(sets.workoutExerciseId, workoutExerciseId))
        .orderBy(desc(sets.order))
        .limit(1);

    if (currentInstanceSet.length > 0 && currentInstanceSet[0] !== null) {
        return {
            weight: currentInstanceSet[0].weight ?? 0,
            reps: currentInstanceSet[0].reps ?? 0,
        };
    }

    // 2. Only if no sets exist yet for this workoutExerciseId, fall back to getMostRecentPreviousSet (most recent set from the last completed workout containing this exerciseId).
    const previousCompletedSet = await getMostRecentPreviousSet(exerciseId);
    if (previousCompletedSet) {
        return {
            weight: previousCompletedSet.weight ?? 0,
            reps: previousCompletedSet.reps ?? 0,
        };
    }

    // 3. If neither exists, fall back to 0 as before.
    return { weight: 0, reps: 0 };
};

export const getCompletedWorkoutsCSV = async (): Promise<string> => {
    const completedWorkouts = await db.select()
        .from(workouts)
        .where(eq(workouts.status, 'completed'))
        .orderBy(asc(workouts.startTime));

    const header = ['Workout Name', 'Date', 'Exercise Name', 'Set Number', 'Weight', 'Reps', 'Completed'];
    const rows: string[] = [header.join(',')];

    for (const workout of completedWorkouts) {
        const dateStr = new Date(workout.startTime).toISOString().split('T')[0];
        const workoutName = `"${(workout.name || 'Workout').replace(/"/g, '""')}"`;
        
        const wExercises = await getWorkoutDetails(workout.id);
        for (const wEx of wExercises) {
            const exerciseName = `"${(wEx.name || 'Exercise').replace(/"/g, '""')}"`;
            const exSets = await getSetsForExercise(wEx.id);
            
            exSets.forEach((set, idx) => {
                const setNumber = idx + 1;
                const weight = set.weight ?? '';
                const reps = set.reps ?? '';
                const completed = set.completed ? 'true' : 'false';
                
                rows.push([
                    workoutName,
                    dateStr,
                    exerciseName,
                    setNumber,
                    weight,
                    reps,
                    completed
                ].join(','));
            });
        }
    }

    return rows.join('\n');
};

export interface WeeklyVolumeMetrics {
    currentVolume: number; // in kg
    targetVolume: number | null; // in kg, or null if insufficient history (< 1 prior window)
    percentage: number | null; // current / target * 100
}

export const getWeeklyVolumeRowsQuery = () => {
    return db.select({
        weight: sets.weight,
        reps: sets.reps,
        completed: sets.completed,
        startTime: workouts.startTime,
        status: workouts.status
    })
        .from(sets)
        .innerJoin(workoutExercises, eq(sets.workoutExerciseId, workoutExercises.id))
        .innerJoin(workouts, eq(workoutExercises.workoutId, workouts.id))
        .where(
            and(
                eq(workouts.status, 'completed'),
                eq(sets.completed, true)
            )
        );
};

export const computeWeeklyVolumeMetrics = (
    rows: { weight: number | null; reps: number | null; startTime: number }[]
): WeeklyVolumeMetrics => {
    const now = Date.now();
    const oneDayMs = 86400 * 1000;
    const sevenDaysMs = 7 * oneDayMs;

    let currentVolume = 0;
    const priorWindowVolumes: number[] = [0, 0, 0, 0]; // Windows 1, 2, 3, 4 prior to current

    for (const row of rows) {
        const weight = row.weight ?? 0;
        const reps = row.reps ?? 0;
        const setVolume = weight * reps;

        const ageMs = now - row.startTime;
        if (ageMs >= 0 && ageMs < sevenDaysMs) {
            currentVolume += setVolume;
        } else if (ageMs >= sevenDaysMs && ageMs < 5 * sevenDaysMs) {
            const windowIdx = Math.floor((ageMs - sevenDaysMs) / sevenDaysMs);
            if (windowIdx >= 0 && windowIdx < 4) {
                priorWindowVolumes[windowIdx] += setVolume;
            }
        }
    }

    const activePriorWindows = priorWindowVolumes.filter(v => v > 0);
    if (activePriorWindows.length === 0) {
        return {
            currentVolume: Math.round(currentVolume),
            targetVolume: null,
            percentage: null
        };
    }

    const sumPrior = activePriorWindows.reduce((sum, v) => sum + v, 0);
    const targetVolume = Math.round(sumPrior / activePriorWindows.length);
    const percentage = targetVolume > 0 ? Math.round((currentVolume / targetVolume) * 100) : null;

    return {
        currentVolume: Math.round(currentVolume),
        targetVolume,
        percentage
    };
};

export const getWeeklyVolumeMetrics = async (): Promise<WeeklyVolumeMetrics> => {
    const rows = await getWeeklyVolumeRowsQuery();
    return computeWeeklyVolumeMetrics(rows);
};
