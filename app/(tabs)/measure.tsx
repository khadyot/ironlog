import { db } from '@/src/db/client';
import { measurements } from '@/src/db/schema';
import { desc, eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function MeasureTab() {
    const [weight, setWeight] = useState('');

    const { data: history = [] } = useLiveQuery(
        db.select().from(measurements).where(eq(measurements.type, 'weight')).orderBy(desc(measurements.date))
    );

    const addWeight = async () => {
        if (!weight || isNaN(parseFloat(weight))) return;
        try {
            await db.insert(measurements).values({
                type: 'weight',
                value: parseFloat(weight),
                unit: 'kg',
                date: Date.now()
            });
            setWeight('');
            Alert.alert("Success", "Weight logged!");
        } catch (e) {
            console.error(e);
            Alert.alert("Error", "Failed to log weight");
        }
    };

    // Prepare chart data (take up to 7 most recent entries, chronological order for chart)
    const chartData = [...history].slice(0, 7).reverse();
    const values = chartData.map(d => d.value);
    const minVal = values.length > 0 ? Math.min(...values) - 2 : 60;
    const maxVal = values.length > 0 ? Math.max(...values) + 2 : 100;
    const range = Math.max(maxVal - minVal, 5);

    return (
        <ScrollView style={{ flex: 1, backgroundColor: '#F7F7F5' }} contentContainerStyle={{ padding: 20, paddingTop: 56, paddingBottom: 100 }}>
            <View style={{ marginBottom: 16 }}>
                <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 2, color: '#AAAAAA', textTransform: 'uppercase', marginBottom: 4 }}>
                    LOCAL-FIRST • BODY METRICS
                </Text>
                <Text style={{ fontSize: 30, fontWeight: '300', color: '#0A0A0A', letterSpacing: -0.5 }}>
                    Body <Text style={{ fontWeight: '800' }}>Measure</Text>
                </Text>
            </View>

            {/* Rounded-Top Bar Chart Section */}
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#E8E8E6', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 }}>
                <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 1.5, color: '#AAAAAA', textTransform: 'uppercase', marginBottom: 16 }}>
                    WEIGHT PROGRESSION (KG)
                </Text>

                {chartData.length === 0 ? (
                    <View style={{ height: 140, justifyContent: 'center', alignItems: 'center' }}>
                        <Text style={{ color: '#888888', fontSize: 14, fontWeight: '600' }}>
                            No weight entries logged yet.
                        </Text>
                        <Text style={{ color: '#AAAAAA', fontSize: 12, marginTop: 4 }}>
                            Use the form below to track your progression.
                        </Text>
                    </View>
                ) : (
                    <View style={{ height: 150, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', paddingTop: 20 }}>
                        {chartData.map((item, index) => {
                            const barHeight = Math.max(((item.value - minVal) / range) * 110, 16);
                            const isLatest = index === chartData.length - 1;
                            return (
                                <View key={item.id} style={{ alignItems: 'center', flex: 1 }}>
                                    <Text style={{ fontSize: 11, fontWeight: '800', color: isLatest ? '#0A0A0A' : '#888888', marginBottom: 6 }}>
                                        {item.value}
                                    </Text>
                                    <View
                                        style={{
                                            width: 24,
                                            height: barHeight,
                                            backgroundColor: isLatest ? '#0A0A0A' : '#E2E2DF',
                                            borderTopLeftRadius: 10,
                                            borderTopRightRadius: 10,
                                        }}
                                    />
                                    <Text style={{ fontSize: 10, fontWeight: '600', color: '#AAAAAA', marginTop: 8 }}>
                                        {new Date(item.date).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })}
                                    </Text>
                                </View>
                            );
                        })}
                    </View>
                )}
            </View>

            {/* Log Input Card */}
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#E8E8E6', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#0A0A0A', marginBottom: 12 }}>
                    Log Body Weight (kg)
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TextInput
                        style={{ flex: 1, backgroundColor: '#F7F7F5', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 100, borderWidth: 1, borderColor: '#E8E8E6', color: '#0A0A0A', fontSize: 16, fontWeight: '700' }}
                        placeholder="e.g. 78.5"
                        placeholderTextColor="#AAAAAA"
                        keyboardType="numeric"
                        value={weight}
                        onChangeText={setWeight}
                    />
                    <TouchableOpacity
                        style={{ backgroundColor: '#0A0A0A', paddingVertical: 14, paddingHorizontal: 28, borderRadius: 100, marginLeft: 10 }}
                        onPress={addWeight}
                        activeOpacity={0.8}
                    >
                        <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 15 }}>Log</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* History List */}
            <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 1.5, color: '#AAAAAA', textTransform: 'uppercase', marginBottom: 10 }}>
                RECENT LOGS
            </Text>
            {history.length === 0 ? (
                <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: '#E8E8E6' }}>
                    <Text style={{ color: '#888888', fontSize: 13, fontWeight: '500' }}>No history logged yet.</Text>
                </View>
            ) : (
                history.map((item) => (
                    <View key={item.id} style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: '#E8E8E6', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                            <Text style={{ fontSize: 20, fontWeight: '800', color: '#0A0A0A', marginRight: 4 }}>
                                {item.value}
                            </Text>
                            <Text style={{ fontSize: 13, fontWeight: '700', color: '#888888' }}>
                                {item.unit}
                            </Text>
                        </View>
                        <Text style={{ fontSize: 13, fontWeight: '600', color: '#888888' }}>
                            {new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </Text>
                    </View>
                ))
            )}
        </ScrollView>
    );
}
