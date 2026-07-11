import { db } from '@/src/db/client';
import { exercises } from '@/src/db/schema';
import { like } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useState } from 'react';
import { FlatList, Text, TextInput, View } from 'react-native';

export default function ExercisesTab() {
    const [search, setSearch] = useState('');

    const { data = [] } = useLiveQuery(
        db.select().from(exercises).where(like(exercises.name, `%${search}%`))
    );

    return (
        <View style={{ flex: 1, backgroundColor: '#F7F7F5', paddingTop: 56, paddingHorizontal: 20 }}>
            <View style={{ marginBottom: 16 }}>
                <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 2, color: '#AAAAAA', textTransform: 'uppercase', marginBottom: 4 }}>
                    LOCAL-FIRST • EXERCISE LIBRARY
                </Text>
                <Text style={{ fontSize: 30, fontWeight: '300', color: '#0A0A0A', letterSpacing: -0.5 }}>
                    Exercise <Text style={{ fontWeight: '800' }}>Directory</Text>
                </Text>
            </View>

            {/* Search Input Bar */}
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 100, paddingHorizontal: 20, paddingVertical: 12, borderWidth: 1, borderColor: '#E8E8E6', marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3, elevation: 1 }}>
                <TextInput
                    style={{ fontSize: 15, color: '#0A0A0A', fontWeight: '500' }}
                    placeholder="Search movements, muscle groups..."
                    placeholderTextColor="#AAAAAA"
                    value={search}
                    onChangeText={setSearch}
                />
            </View>

            <FlatList
                data={data}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{ paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: '#E8E8E6', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 }}>
                        <Text style={{ fontSize: 17, fontWeight: '800', color: '#0A0A0A', marginBottom: 4 }}>
                            {item.name}
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={{ backgroundColor: '#F0F0EE', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 100, marginRight: 8 }}>
                                <Text style={{ fontSize: 11, fontWeight: '700', color: '#666666', textTransform: 'capitalize' }}>
                                    {item.muscle || 'General'}
                                </Text>
                            </View>
                            {item.equipment && (
                                <View style={{ backgroundColor: '#F0F0EE', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 100 }}>
                                    <Text style={{ fontSize: 11, fontWeight: '600', color: '#888888', textTransform: 'capitalize' }}>
                                        {item.equipment}
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>
                )}
                ListEmptyComponent={
                    <View style={{ alignItems: 'center', marginTop: 40, paddingHorizontal: 32 }}>
                        <Text style={{ color: '#888888', fontSize: 15, textAlign: 'center' }}>
                            No exercises found matching &quot;{search}&quot;.
                        </Text>
                    </View>
                }
            />
        </View>
    );
}
