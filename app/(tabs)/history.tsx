import { db } from '@/src/db/client';
import { workouts } from '@/src/db/schema';
import { desc, eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { FlatList, Text, View } from 'react-native';

export default function HistoryTab() {
    const { data: history = [] } = useLiveQuery(
        db.select().from(workouts).where(eq(workouts.status, 'completed')).orderBy(desc(workouts.startTime))
    );

    const formatDuration = (start: number, end: number | null) => {
        if (!end) return 'N/A';
        const mins = Math.round((end - start) / 60000);
        return `${mins} min`;
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#F7F7F5', paddingTop: 56, paddingHorizontal: 20 }}>
            <View style={{ marginBottom: 16 }}>
                <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 2, color: '#AAAAAA', textTransform: 'uppercase', marginBottom: 4 }}>
                    LOCAL-FIRST • ARCHIVED SESSIONS
                </Text>
                <Text style={{ fontSize: 30, fontWeight: '300', color: '#0A0A0A', letterSpacing: -0.5 }}>
                    Workout <Text style={{ fontWeight: '800' }}>History</Text>
                </Text>
            </View>

            <FlatList
                data={history}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{ paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <View style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: '#E8E8E6', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                            <Text style={{ fontSize: 19, fontWeight: '800', color: '#0A0A0A', flex: 1, marginRight: 8, letterSpacing: -0.3 }}>
                                {item.name}
                            </Text>
                            <View style={{ backgroundColor: '#F0F0EE', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100 }}>
                                <Text style={{ fontSize: 11, fontWeight: '700', color: '#666666' }}>
                                    {formatDuration(item.startTime, item.endTime)}
                                </Text>
                            </View>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ fontSize: 13, fontWeight: '600', color: '#888888' }}>
                                {new Date(item.startTime).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} at {new Date(item.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </Text>
                        </View>
                    </View>
                )}
                ListEmptyComponent={
                    <View style={{ alignItems: 'center', marginTop: 60, paddingHorizontal: 32 }}>
                        <Text style={{ color: '#888888', fontSize: 15, textAlign: 'center', lineHeight: 22 }}>
                            No completed workouts yet. Start a session from the Workout tab to log your history!
                        </Text>
                    </View>
                }
            />
        </View>
    );
}
