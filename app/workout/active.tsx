import { db } from '@/src/db/client';
import { getPrefillSetData, getSetsForExercise, getWorkoutDetails } from '@/src/db/queries';
import { sets, workouts } from '@/src/db/schema';
import RestTimer, { RestTimerRef } from '@/src/components/RestTimer';
import { eq, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function ActiveWorkoutScreen() {
    const { workoutId: paramWorkoutId } = useLocalSearchParams<{ workoutId?: string }>();
    const [activeWorkoutId, setActiveWorkoutId] = useState<number | null>(paramWorkoutId ? Number(paramWorkoutId) : null);

    // Create a new workout on mount if no initial workoutId was passed via params
    useEffect(() => {
        if (paramWorkoutId) {
            setActiveWorkoutId(Number(paramWorkoutId));
            return;
        }

        const createWorkout = async () => {
            try {
                const result = await db.insert(workouts).values({
                    name: 'Quick Workout',
                    startTime: Date.now(),
                    status: 'in_progress'
                }).returning();

                setActiveWorkoutId(result[0].id);
            } catch (e) {
                console.error("Failed to start workout", e);
                Alert.alert("Error", "Could not start workout session");
            }
        };

        createWorkout();
    }, [paramWorkoutId]);

    if (!activeWorkoutId) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A0A0A' }}>
                <StatusBar style="light" backgroundColor="#0A0A0A" />
                <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}>Starting Session...</Text>
            </View>
        );
    }

    return (
        <WorkoutRunner workoutId={activeWorkoutId} />
    );
}

function WorkoutRunner({ workoutId }: { workoutId: number }) {
    const router = useRouter();
    const restTimerRef = useRef<RestTimerRef>(null);

    // Fetch exercises for this workout
    const { data: exercisesList } = useLiveQuery(getWorkoutDetails(workoutId));

    const finishWorkout = async () => {
        await db.update(workouts)
            .set({
                endTime: Date.now(),
                status: 'completed',
                duration: 0
            })
            .where(eq(workouts.id, workoutId));

        router.dismissAll();
        router.replace('/(tabs)/history');
    };

    const addSet = async (workoutExerciseId: number, exerciseId: number) => {
        const [result] = await db
            .select({ maxOrder: sql<number | null>`max(${sets.order})` })
            .from(sets)
            .where(eq(sets.workoutExerciseId, workoutExerciseId));
        const nextOrder = (result?.maxOrder ?? -1) + 1;

        const prefillData = await getPrefillSetData(workoutExerciseId, exerciseId);

        await db.insert(sets).values({
            workoutExerciseId,
            type: 'normal',
            weight: prefillData.weight,
            reps: prefillData.reps,
            order: nextOrder,
        });
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#0A0A0A', paddingTop: 48 }}>
            <StatusBar style="light" backgroundColor="#0A0A0A" />
            {/* Header Bar */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#1E1E1E' }}>
                <View>
                    <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 2, color: '#C6F135', textTransform: 'uppercase', marginBottom: 2 }}>
                        IN-SESSION
                    </Text>
                    <Text style={{ fontSize: 24, fontWeight: '300', color: '#FFFFFF', letterSpacing: -0.5 }}>
                        Active <Text style={{ fontWeight: '800' }}>Workout</Text>
                    </Text>
                </View>
                <TouchableOpacity
                    onPress={finishWorkout}
                    style={{ backgroundColor: '#C6F135', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 100 }}
                    activeOpacity={0.8}
                >
                    <Text style={{ color: '#0A0A0A', fontWeight: '800', fontSize: 14 }}>Finish</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
                {exercisesList?.length === 0 ? (
                    <View style={{ alignItems: 'center', marginTop: 60, paddingHorizontal: 32 }}>
                        <Text style={{ color: '#888888', fontSize: 15, textAlign: 'center', lineHeight: 22 }}>
                            No exercises added to this session yet. Tap &quot;Add Exercise&quot; below to start logging sets.
                        </Text>
                    </View>
                ) : (
                    exercisesList?.map((ex) => (
                        <ExerciseCard
                            key={ex.id}
                            item={ex}
                            onAddSet={() => addSet(ex.id, ex.exerciseId)}
                            onSetCompleted={() => restTimerRef.current?.startTimer(90)}
                        />
                    ))
                )}
            </ScrollView>

            {/* Rest Timer Overlay */}
            <RestTimer ref={restTimerRef} defaultDuration={90} />

            {/* Footer Add Exercise Button */}
            <View style={{ padding: 20, borderTopWidth: 1, borderTopColor: '#1E1E1E', backgroundColor: '#151515' }}>
                <TouchableOpacity
                    style={{ backgroundColor: '#C6F135', paddingVertical: 15, borderRadius: 100, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}
                    onPress={() => router.push({ pathname: '/workout/exercise_picker', params: { workoutId } })}
                    activeOpacity={0.8}
                >
                    <Text style={{ color: '#0A0A0A', fontWeight: '800', fontSize: 16 }}>+ Add Exercise</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

function ExerciseCard({ item, onAddSet, onSetCompleted }: { item: any, onAddSet: () => void, onSetCompleted?: () => void }) {
    const { data: setList } = useLiveQuery(getSetsForExercise(item.id));

    const deleteSet = async (setId: number) => {
        await db.delete(sets).where(eq(sets.id, setId));
    };

    return (
        <View style={{ backgroundColor: '#151515', borderRadius: 18, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#222222' }}>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#FFFFFF', marginBottom: 14, letterSpacing: -0.3 }}>
                {item.name}
            </Text>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, paddingHorizontal: 4 }}>
                <Text style={{ width: 32, fontSize: 10, fontWeight: '700', color: '#888888', textAlign: 'center', letterSpacing: 1 }}>SET</Text>
                <Text style={{ flex: 1, fontSize: 10, fontWeight: '700', color: '#888888', textAlign: 'center', letterSpacing: 1 }}>KG</Text>
                <Text style={{ flex: 1, fontSize: 10, fontWeight: '700', color: '#888888', textAlign: 'center', letterSpacing: 1 }}>REPS</Text>
                <Text style={{ width: 40, fontSize: 10, fontWeight: '700', color: '#888888', textAlign: 'center', letterSpacing: 1 }}>✓</Text>
                <Text style={{ width: 40, fontSize: 10, fontWeight: '700', color: '#888888', textAlign: 'center', letterSpacing: 1 }}>×</Text>
            </View>

            {setList?.map((set, index) => (
                <SetRow key={set.id} set={set} index={index + 1} onSetCompleted={onSetCompleted} onDeleteSet={() => deleteSet(set.id)} />
            ))}

            <TouchableOpacity
                style={{ marginTop: 10, backgroundColor: '#1E1E1E', paddingVertical: 12, borderRadius: 100, alignItems: 'center', borderWidth: 1, borderColor: '#2A2A2A' }}
                onPress={onAddSet}
                activeOpacity={0.7}
            >
                <Text style={{ color: '#C6F135', fontWeight: '700', fontSize: 14 }}>+ Add Set</Text>
            </TouchableOpacity>
        </View>
    );
}

function SetRow({ set, index, onSetCompleted, onDeleteSet }: { set: any, index: number, onSetCompleted?: () => void, onDeleteSet?: () => void }) {
    const updateSet = async (field: string, value: any) => {
        await db.update(sets).set({ [field]: value }).where(eq(sets.id, set.id));
    };

    return (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, opacity: set.completed ? 0.6 : 1 }}>
            <Text style={{ width: 32, textAlign: 'center', color: '#AAAAAA', fontWeight: '700', fontSize: 14 }}>{index}</Text>
            <TextInput
                style={{ flex: 1, backgroundColor: '#0A0A0A', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, marginHorizontal: 4, textAlign: 'center', color: '#FFFFFF', fontWeight: '800', fontSize: 16, borderWidth: 1, borderColor: '#2A2A2A' }}
                keyboardType="numeric"
                defaultValue={set.weight?.toString()}
                onChangeText={(text) => updateSet('weight', Number(text))}
            />
            <TextInput
                style={{ flex: 1, backgroundColor: '#0A0A0A', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, marginHorizontal: 4, textAlign: 'center', color: '#FFFFFF', fontWeight: '800', fontSize: 16, borderWidth: 1, borderColor: '#2A2A2A' }}
                keyboardType="numeric"
                defaultValue={set.reps?.toString()}
                onChangeText={(text) => updateSet('reps', Number(text))}
            />
            <TouchableOpacity
                style={{ width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', backgroundColor: set.completed ? '#C6F135' : '#222222', borderWidth: set.completed ? 0 : 1, borderColor: '#333333' }}
                onPress={async () => {
                    const nextCompleted = !set.completed;
                    await updateSet('completed', nextCompleted);
                    if (nextCompleted && onSetCompleted) {
                        onSetCompleted();
                    }
                }}
                activeOpacity={0.8}
            >
                {set.completed && <Text style={{ color: '#0A0A0A', fontWeight: '900', fontSize: 16 }}>✓</Text>}
            </TouchableOpacity>
            <TouchableOpacity
                style={{ width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginLeft: 4, backgroundColor: '#1E1E1E', borderWidth: 1, borderColor: '#2A2A2A' }}
                onPress={onDeleteSet}
                activeOpacity={0.7}
            >
                <Text style={{ color: '#FF5555', fontWeight: '800', fontSize: 20, lineHeight: 22 }}>×</Text>
            </TouchableOpacity>
        </View>
    );
}
