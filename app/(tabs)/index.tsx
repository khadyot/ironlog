import { computeWeeklyVolumeMetrics, getCompletedWorkoutsCSV, getWeeklyVolumeRowsQuery } from '@/src/db/queries';
import { VolumeGauge } from '@/src/components/VolumeGauge';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { Alert, ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function ProfileTab() {
  const [exporting, setExporting] = useState(false);
  const { data: rows = [] } = useLiveQuery(getWeeklyVolumeRowsQuery());

  // Compute live metrics for gauge and stat cards
  const metrics = computeWeeklyVolumeMetrics(rows);

  const totalSets = rows.length;
  const uniqueWorkouts = new Set(rows.map((r) => r.startTime));
  const totalWorkouts = uniqueWorkouts.size;

  const now = Date.now();
  const sevenDaysMs = 7 * 86400 * 1000;
  const recentWorkouts = new Set(rows.filter((r) => now - r.startTime < sevenDaysMs).map((r) => r.startTime));
  const sevenDayWorkouts = recentWorkouts.size;

  const allTimeVolume = rows.reduce((sum, r) => sum + (r.weight ?? 0) * (r.reps ?? 0), 0);
  const formatStatVolume = (vol: number) => {
    return vol >= 10000 ? `${(vol / 1000).toFixed(1)}k` : vol.toLocaleString();
  };

  const handleExportCSV = async () => {
    try {
      setExporting(true);
      const csvString = await getCompletedWorkoutsCSV();
      const fileName = `IronLog_Export_${new Date().toISOString().split('T')[0]}.csv`;
      const file = new File(Paths.document, fileName);
      if (!file.exists) {
        file.create();
      }
      file.write(csvString);

      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(file.uri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export IronLog Workout Data',
          UTI: 'public.comma-separated-values-text',
        });
      } else {
        Alert.alert("Export Saved", `CSV file saved locally to device storage: ${file.uri}`);
      }
    } catch (error) {
      console.error("Error exporting CSV:", error);
      Alert.alert("Export Error", "An error occurred while generating or sharing the CSV file.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#F7F7F5' }}
      contentContainerStyle={{ padding: 20, paddingTop: 56, paddingBottom: 100 }}
    >
      {/* Header Section */}
      <View style={{ marginBottom: 16 }}>
        <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 2, color: '#AAAAAA', textTransform: 'uppercase', marginBottom: 4 }}>
          LOCAL-FIRST • ZERO CLOUD • YOUR DATA
        </Text>
        <Text style={{ fontSize: 30, fontWeight: '300', color: '#0A0A0A', letterSpacing: -0.5 }}>
          IronLog <Text style={{ fontWeight: '800' }}>Dashboard</Text>
        </Text>
      </View>

      {/* Centerpiece Volume Gauge */}
      <VolumeGauge metrics={metrics} />

      {/* Training Summary Stat Grid */}
      <View style={{ marginTop: 16, marginBottom: 24 }}>
        <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 2, color: '#AAAAAA', textTransform: 'uppercase', marginBottom: 12 }}>
          TRAINING SUMMARY
        </Text>

        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
          <StatCard label="Workouts Logged" value={String(totalWorkouts)} sub="All-time sessions" />
          <StatCard label="Sets Completed" value={String(totalSets)} sub="Finished sets" />
        </View>

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <StatCard label="7-Day Sessions" value={String(sevenDayWorkouts)} sub="Active window" />
          <StatCard label="All-Time Volume" value={`${formatStatVolume(allTimeVolume)} kg`} sub="Cumulative lifted" />
        </View>
      </View>

      {/* App Settings & Export Section */}
      <View style={{ marginBottom: 24 }}>
        <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 2, color: '#AAAAAA', textTransform: 'uppercase', marginBottom: 12 }}>
          PREFERENCES & DATA
        </Text>

        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#E8E8E6', marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 }}>
          <SettingItem label="Duration Units" value="min" />
          <SettingItem label="Weight Units" value="kg" />
          <SettingItem label="Distance Units" value="km" />
          <SettingItem label="Start Week On" value="Monday" />
        </View>

        {/* Secondary-weight export action — outline style, de-emphasized */}
        <TouchableOpacity
          style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 13, paddingHorizontal: 24, borderRadius: 100, borderWidth: 1.5, borderColor: '#CCCCCC', backgroundColor: 'transparent' }}
          onPress={handleExportCSV}
          disabled={exporting}
          activeOpacity={0.6}
        >
          <Text style={{ color: '#555555', fontWeight: '600', fontSize: 14, marginRight: exporting ? 8 : 0 }}>
            Export Local Data (CSV)
          </Text>
          {exporting && <ActivityIndicator size="small" color="#555555" />}
        </TouchableOpacity>
      </View>

      <Text style={{ textAlign: 'center', fontSize: 11, fontWeight: '600', color: '#AAAAAA', marginBottom: 24 }}>
        IronLog v1.0.0 • Local-First Storage
      </Text>
    </ScrollView>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#E8E8E6', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 }}>
      <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 1.2, color: '#AAAAAA', textTransform: 'uppercase', marginBottom: 4 }}>
        {label}
      </Text>
      <Text style={{ fontSize: 28, fontWeight: '800', color: '#0A0A0A', lineHeight: 32 }}>
        {value}
      </Text>
      <Text style={{ fontSize: 11, fontWeight: '600', color: '#AAAAAA', marginTop: 4 }}>
        {sub}
      </Text>
    </View>
  );
}

function SettingItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F0F0EE' }}>
      <Text style={{ fontSize: 15, fontWeight: '500', color: '#0A0A0A' }}>{label}</Text>
      <Text style={{ fontSize: 13, fontWeight: '600', color: '#888888' }}>{value}</Text>
    </View>
  );
}
