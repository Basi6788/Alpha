import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

export default function Skeleton({ width, height, borderRadius = 10, style, isDark = false }: any) {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 800 }),
        withTiming(0.3, { duration: 800 })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const bgColor = isDark ? '#334155' : 'rgba(255,255,255,0.4)';

  return (
    <Animated.View style={[{ width, height, borderRadius, backgroundColor: bgColor }, animatedStyle, style]} />
  );
}

