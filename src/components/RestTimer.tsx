import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

export interface RestTimerRef {
    startTimer: (seconds?: number) => void;
    stopTimer: () => void;
}

export interface RestTimerProps {
    defaultDuration?: number;
}

const RestTimer = forwardRef<RestTimerRef, RestTimerProps>(({ defaultDuration = 90 }, ref) => {
    const [timeLeft, setTimeLeft] = useState(0);
    const [isActive, setIsActive] = useState(false);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            setIsActive(false);
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft]);

    const startTimer = (seconds: number = defaultDuration) => {
        setTimeLeft(seconds);
        setIsActive(true);
    };

    const stopTimer = () => {
        setIsActive(false);
    };

    useImperativeHandle(ref, () => ({
        startTimer,
        stopTimer,
    }));

    if (!isActive) return null;

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    return (
        <View
            style={{
                position: 'absolute',
                bottom: 24,
                left: 16,
                right: 16,
                backgroundColor: '#1C1C1C',
                borderRadius: 100,
                paddingVertical: 12,
                paddingHorizontal: 20,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderWidth: 1.5,
                borderColor: '#C6F135',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.4,
                shadowRadius: 16,
                elevation: 12,
            }}
        >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#C6F135', marginRight: 8 }} />
                <Text style={{ color: '#C6F135', fontWeight: '800', fontSize: 11, letterSpacing: 1.5 }}>
                    RESTING
                </Text>
            </View>
            <Text style={{ color: '#FFFFFF', fontSize: 26, fontWeight: '800', letterSpacing: -0.5 }}>
                {formatTime(timeLeft)}
            </Text>
            <TouchableOpacity
                onPress={stopTimer}
                style={{
                    backgroundColor: '#C6F135',
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderRadius: 100,
                }}
                activeOpacity={0.8}
            >
                <Text style={{ color: '#0A0A0A', fontWeight: '800', fontSize: 13 }}>Dismiss</Text>
            </TouchableOpacity>
        </View>
    );
});

RestTimer.displayName = 'RestTimer';

export default RestTimer;
