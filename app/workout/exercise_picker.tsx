import { db } from '@/src/db/client';
import { exercises, workoutExercises } from '@/src/db/schema';
import { eq, like, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function ExercisePicker() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const workoutId = Number(params.workoutId);
    const [search, setSearch] = useState('');

    const { data = [] } = useLiveQuery(
        db.select().from(exercises).where(like(exercises.name, `%${search}%`))
    );

    const addExercise = async (exerciseId: number) => {
        const [result] = await db
            .select({ maxOrder: sql<number | null>`max(${workoutExercises.order})` })
            .from(workoutExercises)
            .where(eq(workoutExercises.workoutId, workoutId));
        const nextOrder = (result?.maxOrder ?? -1) + 1;

        await db.insert(workoutExercises).values({
            workoutId,
            exerciseId,
            order: nextOrder,
        });
        router.back();
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#0A0A0A', paddingTop: 20, paddingHorizontal: 20 }}>
            <StatusBar style="light" backgroundColor="#0A0A0A" />
            {/* Header Bar */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <View>
                    <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 2, color: '#C6F135', textTransform: 'uppercase', marginBottom: 2 }}>
                        IN-SESSION SELECTOR
                    </Text>
                    <Text style={{ fontSize: 24, fontWeight: '300', color: '#FFFFFF', letterSpacing: -0.5 }}>
                        Select <Text style={{ fontWeight: '800' }}>Exercise</Text>
                    </Text>
                </View>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={{ backgroundColor: '#1E1E1E', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 100, borderWidth: 1, borderColor: '#2A2A2A' }}
                    activeOpacity={0.8}
                >
                    <Text style={{ color: '#AAAAAA', fontWeight: '700', fontSize: 13 }}>Cancel</Text>
                </TouchableOpacity>
            </View>

            {/* Search Input */}
            <View style={{ backgroundColor: '#151515', borderRadius: 100, paddingHorizontal: 20, paddingVertical: 12, borderWidth: 1, borderColor: '#222222', marginBottom: 16 }}>
                <TextInput
                    style={{ fontSize: 15, color: '#FFFFFF', fontWeight: '500' }}
                    placeholder="Search movement to add..."
                    placeholderTextColor="#666666"
                    value={search}
                    onChangeText={setSearch}
                />
            </View>

            <FlatList
                data={data}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{ paddingBottom: 60 }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={{ backgroundColor: '#151515', borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: '#222222', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                        onPress={() => addExercise(item.id)}
                        activeOpacity={0.7}
                    >
                        <View>
                            <Text style={{ fontSize: 17, fontWeight: '800', color: '#FFFFFF', marginBottom: 4 }}>
                                {item.name}
                            </Text>
                            <Text style={{ fontSize: 12, fontWeight: '600', color: '#888888', textTransform: 'capitalize' }}>
                                {item.muscle || 'General'} • {item.equipment || 'Bodyweight'}
                            </Text>
                        </View>
                        <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: '#C6F135', justifyContent: 'center', alignItems: 'center' }}>
                            <Text style={{ color: '#0A0A0A', fontWeight: '900', fontSize: 18, lineHeight: 20 }}>+</Text>
                        </View>
                    </TouchableOpacity>
                )}
                ListEmptyComponent={
                    <View style={{ alignItems: 'center', marginTop: 40, paddingHorizontal: 32 }}>
                        <Text style={{ color: '#666666', fontSize: 15, textAlign: 'center' }}>
                            No exercises found matching &quot;{search}&quot;.
                        </Text>
                    </View>
                }
            />
        </View>
    );
}
