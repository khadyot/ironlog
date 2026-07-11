import { db } from '@/src/db/client';
import { routineExercises, routines, workoutExercises, workouts } from '@/src/db/schema';
import { desc, eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useRouter } from 'expo-router';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function WorkoutTab() {
    const router = useRouter();

    const { data: routinesList = [] } = useLiveQuery(
        db.select().from(routines).orderBy(desc(routines.id))
    );

    const startEmptyWorkout = () => {
        router.push('/workout/active' as any);
    };

    const startRoutine = async (routine: typeof routines.$inferSelect) => {
        try {
            // Create a new workout session named after the routine template
            const [newWorkout] = await db.insert(workouts).values({
                name: routine.name,
                startTime: Date.now(),
                status: 'in_progress'
            }).returning();

            // Fetch exercises configured for this routine
            const rExercises = await db.select().from(routineExercises).where(eq(routineExercises.routineId, routine.id));

            // Copy routine_exercises into workout_exercises for the new session preserving order
            for (const rex of rExercises) {
                await db.insert(workoutExercises).values({
                    workoutId: newWorkout.id,
                    exerciseId: rex.exerciseId,
                    order: rex.order,
                });
            }

            // Route to active workout with the newly created session ID
            router.push({ pathname: '/workout/active', params: { workoutId: newWorkout.id } } as any);
        } catch (e) {
            console.error("Failed to start routine", e);
            Alert.alert("Error", "Could not start routine session");
        }
    };

    return (
        <ScrollView style={{ flex: 1, backgroundColor: '#F7F7F5' }} contentContainerStyle={{ padding: 20, paddingTop: 56, paddingBottom: 100 }}>
            <View style={{ marginBottom: 20 }}>
                <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 2, color: '#AAAAAA', textTransform: 'uppercase', marginBottom: 4 }}>
                    LOCAL-FIRST • ZERO CLOUD • NO ACCOUNTS
                </Text>
                <Text style={{ fontSize: 30, fontWeight: '300', color: '#0A0A0A', letterSpacing: -0.5 }}>
                    Start <Text style={{ fontWeight: '800' }}>Training</Text>
                </Text>
            </View>

            {/* Quick Start Section */}
            <View style={{ marginBottom: 28 }}>
                <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 1.5, color: '#AAAAAA', textTransform: 'uppercase', marginBottom: 10 }}>
                    QUICK START
                </Text>
                <TouchableOpacity
                    style={{ backgroundColor: '#0A0A0A', paddingVertical: 18, paddingHorizontal: 24, borderRadius: 100, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 4 }}
                    onPress={startEmptyWorkout}
                    activeOpacity={0.85}
                >
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#C6F135', marginRight: 12 }} />
                    <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 16, letterSpacing: -0.2 }}>
                        Start an Empty Workout
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Preset Routines Section */}
            <View style={{ marginBottom: 10 }}>
                <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 1.5, color: '#AAAAAA', textTransform: 'uppercase', marginBottom: 12 }}>
                    PRESET ROUTINES
                </Text>
            </View>

            {routinesList.length === 0 ? (
                <View style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: '#E8E8E6' }}>
                    <Text style={{ color: '#888888', fontSize: 14, fontWeight: '500', textAlign: 'center' }}>No workout templates found.</Text>
                </View>
            ) : (
                routinesList.map((routine) => (
                    <View key={routine.id} style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: '#E8E8E6', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 }}>
                        <Text style={{ fontSize: 19, fontWeight: '800', color: '#0A0A0A', marginBottom: 4, letterSpacing: -0.3 }}>
                            {routine.name}
                        </Text>
                        <Text style={{ fontSize: 13, fontWeight: '600', color: '#888888', marginBottom: 16 }}>
                            {routine.note || 'Preset Template'}
                        </Text>
                        <TouchableOpacity
                            style={{ backgroundColor: '#F0F0EE', paddingVertical: 13, borderRadius: 100, alignItems: 'center' }}
                            onPress={() => startRoutine(routine)}
                            activeOpacity={0.75}
                        >
                            <Text style={{ color: '#0A0A0A', fontWeight: '800', fontSize: 14 }}>
                                Start Routine
                            </Text>
                        </TouchableOpacity>
                    </View>
                ))
            )}
        </ScrollView>
    );
}
