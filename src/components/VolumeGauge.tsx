import React from 'react';
import { View, Text } from 'react-native';
import { WeeklyVolumeMetrics } from '@/src/db/queries';

interface VolumeGaugeProps {
  metrics: WeeklyVolumeMetrics;
}

export const VolumeGauge: React.FC<VolumeGaugeProps> = ({ metrics }) => {
  const { currentVolume, targetVolume, percentage } = metrics;

  // Arc rendering is capped at 100% — the visual ring never overflows a full circle.
  // The numeric percentage label in the badge still shows the true uncapped value (e.g. 110%).
  const arcP = Math.min(Math.max(percentage ?? (currentVolume > 0 ? 100 : 0), 0), 100);

  const size = 200;
  const stroke = 16;
  const trackColor = '#E2E2DF'; // always-light surface track
  const accentColor = '#C6F135';

  // Two-half-circle clipping technique:
  // Right half (0% → 50%): rotate 0° → 180° 
  // Left half  (50% → 100%): rotate 0° → 180°
  const rotateRight = Math.min(arcP * 3.6, 180);
  const rotateLeft = arcP > 50 ? (arcP - 50) * 3.6 : 0;

  const formatVolume = (vol: number) => {
    return vol >= 10000 ? `${(vol / 1000).toFixed(1)}k` : vol.toLocaleString();
  };

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', marginVertical: 16 }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>

        {/* Background Track Ring — always light */}
        <View
          style={{
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: stroke,
            borderColor: trackColor,
          }}
        />

        {/* Right Half Arc (0% → 50%): clips the right half of the circle */}
        {arcP > 0 && (
          <View style={{ position: 'absolute', width: size / 2, height: size, left: size / 2, overflow: 'hidden' }}>
            <View
              style={{
                width: size,
                height: size,
                borderRadius: size / 2,
                borderWidth: stroke,
                borderColor: 'transparent',
                borderTopColor: accentColor,
                borderRightColor: accentColor,
                position: 'absolute',
                left: -size / 2,
                transform: [{ rotate: `${rotateRight - 135}deg` }],
              }}
            />
          </View>
        )}

        {/* Left Half Arc (50% → 100%): clips the left half of the circle */}
        {arcP > 50 && (
          <View style={{ position: 'absolute', width: size / 2, height: size, left: 0, overflow: 'hidden' }}>
            <View
              style={{
                width: size,
                height: size,
                borderRadius: size / 2,
                borderWidth: stroke,
                borderColor: 'transparent',
                borderLeftColor: accentColor,
                borderBottomColor: accentColor,
                position: 'absolute',
                left: 0,
                transform: [{ rotate: `${rotateLeft - 45}deg` }],
              }}
            />
          </View>
        )}

        {/* Center Display — always light-mode colors */}
        <View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 20,
          }}
        >
          <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 1.5, color: '#AAAAAA', textTransform: 'uppercase', marginBottom: 4 }}>
            Weekly Volume
          </Text>
          <Text style={{ fontSize: 32, fontWeight: '800', color: '#0A0A0A', letterSpacing: -1 }}>
            {formatVolume(currentVolume)}{' '}
            <Text style={{ fontSize: 18, fontWeight: '700', color: '#888888' }}>kg</Text>
          </Text>

          {targetVolume !== null ? (
            <View style={{ backgroundColor: '#C6F135', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, marginTop: 8 }}>
              <Text style={{ color: '#0A0A0A', fontWeight: '800', fontSize: 10 }}>
                {/* Show true (uncapped) percentage in the badge label */}
                vs {formatVolume(targetVolume)} kg target · {percentage}%
              </Text>
            </View>
          ) : (
            <View style={{ backgroundColor: '#F0F0EE', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, marginTop: 8 }}>
              <Text style={{ color: '#888888', fontWeight: '600', fontSize: 10 }}>
                Gathering rolling data…
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};
