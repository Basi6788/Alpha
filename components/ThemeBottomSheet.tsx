import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Dimensions, TouchableWithoutFeedback, PanResponder } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withRepeat,
  withSequence,
  runOnJS,
  Easing,
  interpolate,
  interpolateColor,
  Extrapolation,
  withDelay,
  useDerivedValue
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle } from 'react-native-svg';

const { width, height } = Dimensions.get('window');
const AnimatedText = Animated.createAnimatedComponent(Text);
const AnimatedIonicons = Animated.createAnimatedComponent(Ionicons);

// --- Constants for Independent Sheet & Segment Math ---
const SHEET_WIDTH = width * 0.92; 
const CONTAINER_PADDING = 24;
const SEGMENT_PADDING = 4;
const AVAILABLE_WIDTH = SHEET_WIDTH - (CONTAINER_PADDING * 2) - (SEGMENT_PADDING * 2);
const SEGMENT_WIDTH = AVAILABLE_WIDTH / 3;

// --- Custom Component for Rays ---
const AnimatedRay = ({ index, totalRays, progress }) => {
  if (index === 4) return null; // Bottom ray removed
  const animatedStyle = useAnimatedStyle(() => {
    const appearThreshold = index / totalRays;
    const isVisible = progress.value > appearThreshold ? 1 : 0;
    const angle = interpolate(progress.value, [0, 1], [0, (360 / totalRays) * index], Extrapolation.CLAMP);

    return {
      opacity: withTiming(isVisible, { duration: 350 }),
      transform: [
        { rotate: `${angle}deg` },
        { translateY: -55 }
      ]
    };
  });

  return (
    <Animated.View style={[styles.rayWrapper, animatedStyle]}>
      <View style={styles.ray} />
    </Animated.View>
  );
};

export default function ThemeBottomSheet({ visible, onClose, themeMode, setThemeMode, isDarkApp }) {
  const targetIsLight = themeMode === 'light' || (themeMode === 'system' && !isDarkApp);
  const themeProgress = useSharedValue(targetIsLight ? 1 : 0);

  useEffect(() => {
    themeProgress.value = withTiming(targetIsLight ? 1 : 0, { duration: 1000, easing: Easing.inOut(Easing.ease) });
  }, [targetIsLight]);

  // --- Smooth Color Interpolation ---
  const animatedSheetBg = useDerivedValue(() => interpolateColor(themeProgress.value, [0, 1], ['#1F2937', '#FFFFFF']));
  const animatedTextColor = useDerivedValue(() => interpolateColor(themeProgress.value, [0, 1], ['#F9FAFB', '#111827']));
  const animatedSubTextColor = useDerivedValue(() => interpolateColor(themeProgress.value, [0, 1], ['#9CA3AF', '#6B7280']));
  const animatedSegmentBg = useDerivedValue(() => interpolateColor(themeProgress.value, [0, 1], ['#374151', '#F3F4F6']));
  const animatedIconColor = useDerivedValue(() => interpolateColor(themeProgress.value, [0, 1], ['#FFFFFF', '#111827']));

  const indicatorBg = isDarkApp ? 'rgba(255, 255, 255, 0.15)' : '#FFFFFF';
  const indicatorBorder = isDarkApp ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.05)';

  const sheetTranslateY = useSharedValue(height + 100); 
  
  // --- BUG FIX: PAN RESPONDER ---
  const panResponder = useRef(
    PanResponder.create({
      // Pehle ye "true" tha jo taps ko block kar raha tha. Ab false hai.
      onStartShouldSetPanResponder: () => false,
      onStartShouldSetPanResponderCapture: () => false,
      // Ab ye sirf tab active hoga jab user waqai drag karega (10px se zyada)
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dy) > 10;
      },
      onPanResponderMove: (e, gestureState) => { 
        if (gestureState.dy > 0) sheetTranslateY.value = gestureState.dy; 
      },
      onPanResponderRelease: (e, gestureState) => {
        if (gestureState.dy > 120) {
          sheetTranslateY.value = withTiming(height + 100, { duration: 500, easing: Easing.out(Easing.ease) }, () => {
            runOnJS(onClose)();
          });
        } else {
          sheetTranslateY.value = withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) });
        }
      },
    })
  ).current;

  useEffect(() => {
    if (visible) {
      sheetTranslateY.value = height + 100;
      sheetTranslateY.value = withTiming(0, { duration: 700, easing: Easing.out(Easing.cubic) });
    }
  }, [visible]);

  // Shared Values for Graphics
  const indicatorPosition = useSharedValue(0);
  const phoneOpacity = useSharedValue(1);
  const phoneRotate = useSharedValue(0); 
  const wifiScale = useSharedValue(0.5);
  const wifiOpacity = useSharedValue(0);

  const circleScale = useSharedValue(0);
  const raysProgress = useSharedValue(0); 
  const eclipseTranslateY = useSharedValue(-80); 
  const eclipseTranslateX = useSharedValue(80); 
  const moonOpacity = useSharedValue(0);
  
  const cloudLeftTranslateX = useSharedValue(-80);
  const cloudRightTranslateX = useSharedValue(80);
  const cloudsOpacity = useSharedValue(0);
  
  const starsOpacity = useSharedValue(0);
  const starTwinkle = useSharedValue(0.3);

  // Bottom Sheet Internal Theme Reveal
  const sheetRevealScale = useSharedValue(0);
  const sheetRevealOpacity = useSharedValue(0);
  const [revealColor, setRevealColor] = useState('#FBBF24');

  useEffect(() => {
    const index = themeMode === 'system' ? 0 : themeMode === 'light' ? 1 : 2;
    indicatorPosition.value = withTiming(index * SEGMENT_WIDTH, { duration: 700, easing: Easing.out(Easing.cubic) });

    starTwinkle.value = withRepeat(withSequence(withTiming(1, { duration: 1500 }), withTiming(0.4, { duration: 1500 })), -1, true);

    phoneRotate.value = withRepeat(
      withSequence(
        withTiming(-3, { duration: 180 }), withTiming(3, { duration: 180 }),
        withTiming(-3, { duration: 180 }), withTiming(3, { duration: 180 }),
        withTiming(0, { duration: 180 }), withTiming(0, { duration: 2500 }) 
      ), -1, false
    );

    wifiScale.value = withRepeat(
      withSequence(withTiming(1.2, { duration: 900 }), withTiming(0.5, { duration: 0 }), withTiming(0.5, { duration: 2500 })), -1, false
    );
    wifiOpacity.value = withRepeat(
      withSequence(withTiming(1, { duration: 400 }), withTiming(0, { duration: 500 }), withTiming(0, { duration: 2500 })), -1, false
    );

    if (visible) {
      setRevealColor(targetIsLight ? '#FDE047' : '#6366F1');
      sheetRevealScale.value = 0; 
      sheetRevealOpacity.value = 0.6;
      sheetRevealScale.value = withTiming(60, { duration: 1300, easing: Easing.out(Easing.ease) });
      sheetRevealOpacity.value = withDelay(500, withTiming(0, { duration: 800 }));
    }

    if (themeMode === 'system') {
      phoneOpacity.value = withTiming(1, { duration: 800 });
      circleScale.value = withTiming(0, { duration: 600 }); 
      moonOpacity.value = withTiming(0, { duration: 500 });
      cloudsOpacity.value = withTiming(0, { duration: 500 });
      raysProgress.value = withTiming(0, { duration: 500 }); 
      starsOpacity.value = withTiming(!targetIsLight ? 1 : 0, { duration: 600 });
    } 
    else if (themeMode === 'light') {
      phoneOpacity.value = withTiming(0, { duration: 500 });
      circleScale.value = withTiming(1, { duration: 1000, easing: Easing.out(Easing.back(1.2)) }); 
      
      raysProgress.value = 0;
      raysProgress.value = withSequence(withTiming(0.1, { duration: 350 }), withTiming(0.15, { duration: 350 }), withTiming(1, { duration: 1000, easing: Easing.out(Easing.exp) }));
      
      eclipseTranslateY.value = -80; eclipseTranslateX.value = 80; 
      moonOpacity.value = withTiming(0, { duration: 500 });
      
      cloudLeftTranslateX.value = withTiming(0, { duration: 1400, easing: Easing.out(Easing.back(0.8)) });
      cloudRightTranslateX.value = withTiming(0, { duration: 1400, easing: Easing.out(Easing.back(0.8)) });
      cloudsOpacity.value = withTiming(1, { duration: 1000 });
      starsOpacity.value = withTiming(0, { duration: 500 });
    } 
    else if (themeMode === 'dark') {
      phoneOpacity.value = withTiming(0, { duration: 500 });
      circleScale.value = withTiming(1, { duration: 1000, easing: Easing.out(Easing.back(1.2)) });
      raysProgress.value = withTiming(0, { duration: 500 }); 
      cloudsOpacity.value = withTiming(0, { duration: 500 });
      
      eclipseTranslateY.value = withTiming(-15, { duration: 1500, easing: Easing.inOut(Easing.ease) }); 
      eclipseTranslateX.value = withTiming(15, { duration: 1500, easing: Easing.inOut(Easing.ease) }); 
      moonOpacity.value = withTiming(1, { duration: 1200 });
      starsOpacity.value = withTiming(1, { duration: 1000 });
    }
  }, [themeMode, targetIsLight, visible]);

  // --- Animated Styles ---
  const sheetAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ translateY: sheetTranslateY.value }], backgroundColor: animatedSheetBg.value }));
  const indicatorStyle = useAnimatedStyle(() => ({ transform: [{ translateX: indicatorPosition.value }] }));
  
  const phoneStyle = useAnimatedStyle(() => ({
    opacity: phoneOpacity.value, transform: [{ scale: phoneOpacity.value }, { rotateZ: `${phoneRotate.value}deg` }], position: 'absolute', zIndex: 10,
  }));
  const wifiStyle = useAnimatedStyle(() => ({
    opacity: wifiOpacity.value * phoneOpacity.value, transform: [{ scale: wifiScale.value }], position: 'absolute', zIndex: 9
  }));
  
  const dynamicIconColorStyle = useAnimatedStyle(() => ({ color: animatedIconColor.value }));
  const circleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: circleScale.value }], opacity: interpolate(circleScale.value, [0, 0.5, 1], [0, 1, 1], Extrapolation.CLAMP),
  }));
  const eclipseStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: eclipseTranslateY.value }, { translateX: eclipseTranslateX.value }], backgroundColor: animatedSheetBg.value,
  }));
  const moonStyle = useAnimatedStyle(() => ({ opacity: moonOpacity.value, transform: [{ rotateZ: '-25deg' }] }));
  
  const cloudLeftStyle = useAnimatedStyle(() => ({ opacity: cloudsOpacity.value, transform: [{ translateX: cloudLeftTranslateX.value }] }));
  const cloudRightStyle = useAnimatedStyle(() => ({ opacity: cloudsOpacity.value, transform: [{ translateX: cloudRightTranslateX.value }] }));
  
  const starsStyle = useAnimatedStyle(() => ({ opacity: starsOpacity.value }));
  const starTwinkleStyle = useAnimatedStyle(() => ({ opacity: starTwinkle.value }));
  const sheetRevealStyle = useAnimatedStyle(() => ({ transform: [{ scale: sheetRevealScale.value }], opacity: sheetRevealOpacity.value }));
  
  const titleStyle = useAnimatedStyle(() => ({ color: animatedTextColor.value }));
  const subTitleStyle = useAnimatedStyle(() => ({ color: animatedSubTextColor.value }));
  const segmentContainerStyle = useAnimatedStyle(() => ({ backgroundColor: animatedSegmentBg.value }));
  const segmentTextStyle = useAnimatedStyle(() => ({ color: animatedTextColor.value }));

  return (
    <Modal visible={visible} transparent={true} animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        <Animated.View {...panResponder.panHandlers} style={[styles.sheetContainer, sheetAnimatedStyle]}>
          
          {/* Internal Glow Reveal */}
          <Animated.View style={[styles.sheetRevealGlow, { backgroundColor: revealColor }, sheetRevealStyle]} />

          <View style={styles.dragHandleContainer}><View style={styles.dragHandle} /></View>

          <View style={styles.graphicContainer}>
            {/* Galaxy Style Stars */}
            <Animated.View style={[styles.absoluteFill, starsStyle, starTwinkleStyle]}>
              <Svg height="140" width="140" viewBox="0 0 140 140">
                <Path d="M 20 10 L 22 18 L 30 20 L 22 22 L 20 30 L 18 22 L 10 20 L 18 18 Z" fill="#E0E7FF" opacity="0.9" />
                <Path d="M 110 20 L 111 25 L 116 26 L 111 27 L 110 32 L 109 27 L 104 26 L 109 25 Z" fill="#C7D2FE" opacity="0.8" />
                <Circle cx="80" cy="120" r="2" fill="#C7D2FE" opacity="0.8" />
                <Circle cx="60" cy="110" r="1.5" fill="#E0E7FF" opacity="0.6" />
                <Circle cx="95" cy="100" r="1" fill="#FFF" opacity="0.5" />
                <Circle cx="120" cy="90" r="2" fill="#C7D2FE" opacity="0.7" />
                <Circle cx="40" cy="130" r="1" fill="#E0E7FF" opacity="0.4" />
                <Circle cx="130" cy="130" r="1.5" fill="#FFF" opacity="0.6" />
              </Svg>
            </Animated.View>

            <View style={styles.raysCenterOrigin}>
              {[...Array(8)].map((_, i) => <AnimatedRay key={i} index={i} totalRays={8} progress={raysProgress} />)}
            </View>

            {/* Smooth WiFi Waves */}
            <Animated.View style={[wifiStyle, { left: -10 }]}>
               <AnimatedIonicons name="wifi" size={32} style={[dynamicIconColorStyle, { transform: [{ rotate: '-90deg' }] }]} />
            </Animated.View>
            <Animated.View style={phoneStyle}>
              <AnimatedIonicons name="phone-portrait" size={56} style={dynamicIconColorStyle} />
            </Animated.View>
            <Animated.View style={[wifiStyle, { right: -10 }]}>
               <AnimatedIonicons name="wifi" size={32} style={[dynamicIconColorStyle, { transform: [{ rotate: '90deg' }] }]} />
            </Animated.View>

            {/* Sun/Moon Circle */}
            <Animated.View style={[styles.bigCircle, circleStyle]}>
              <LinearGradient colors={['#FCD34D', '#F97316']} style={StyleSheet.absoluteFillObject} />
              <Animated.View style={[styles.absoluteFill, moonStyle]}>
                <LinearGradient colors={['#312E81', '#6366F1', '#A5B4FC']} style={StyleSheet.absoluteFillObject} />
                <View style={[styles.crater, { top: 15, left: 20, width: 20, height: 20 }]} />
                <View style={[styles.crater, { top: 45, left: 50, width: 24, height: 24 }]} />
                <View style={[styles.crater, { top: 60, left: 10, width: 10, height: 10 }]} />
              </Animated.View>
              <Animated.View style={[styles.eclipse, eclipseStyle]} />
            </Animated.View>

            {/* Clouds */}
            <Animated.View style={[styles.absoluteFill, cloudLeftStyle, { left: -45, top: 45, zIndex: 20 }]}>
               <Svg height="60" width="100" viewBox="0 0 100 60">
                  <Path d="M 20 60 A 15 15 0 0 1 20 30 A 20 20 0 0 1 50 15 A 25 25 0 0 1 90 35 A 15 15 0 0 1 90 60 Z" fill="#FFFFFF" />
               </Svg>
            </Animated.View>
            <Animated.View style={[styles.absoluteFill, cloudRightStyle, { left: 45, top: 65, zIndex: 20 }]}>
               <Svg height="60" width="100" viewBox="0 0 100 60">
                  <Path d="M 10 60 A 15 15 0 0 1 10 35 A 20 20 0 0 1 40 20 A 25 25 0 0 1 80 40 A 15 15 0 0 1 80 60 Z" fill="#FFFFFF" opacity="0.95" />
               </Svg>
            </Animated.View>

          </View>

          <AnimatedText style={[styles.title, titleStyle]}>Choose a style</AnimatedText>
          <AnimatedText style={[styles.subtitle, subTitleStyle]}>Pop or subtle. Day or night.{'\n'}Customize your interface.</AnimatedText>

          {/* BUG FIX: Added zIndex to segmentContainer to prevent cloud overlap blocking touches */}
          <Animated.View style={[styles.segmentContainer, segmentContainerStyle, { zIndex: 50 }]}>
            <Animated.View style={[styles.activeIndicator, { backgroundColor: indicatorBg, borderColor: indicatorBorder }, indicatorStyle]} />
            {['system', 'light', 'dark'].map((mode) => (
              <TouchableOpacity key={mode} style={styles.segmentBtn} onPress={() => setThemeMode(mode)}>
                <AnimatedText style={[styles.segmentText, segmentTextStyle, { fontWeight: themeMode === mode ? '700' : '500' }]}>
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </AnimatedText>
              </TouchableOpacity>
            ))}
          </Animated.View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  
  sheetRevealGlow: { position: 'absolute', top: 120, left: width / 2 - 10, width: 20, height: 20, borderRadius: 10, zIndex: 0 },
  
  sheetContainer: { 
    width: SHEET_WIDTH,
    alignSelf: 'center', 
    marginBottom: 24, 
    borderRadius: 35, 
    paddingHorizontal: CONTAINER_PADDING, 
    paddingBottom: 40, 
    paddingTop: 12, 
    alignItems: 'center', 
    elevation: 20, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 10 }, 
    shadowOpacity: 0.2, 
    shadowRadius: 15, 
    zIndex: 10, 
    overflow: 'hidden' 
  },
  dragHandleContainer: { width: '100%', alignItems: 'center', paddingBottom: 15, paddingTop: 5, zIndex: 10 },
  dragHandle: { width: 45, height: 5, borderRadius: 3, backgroundColor: '#D1D5DB' },
  graphicContainer: { width: 140, height: 140, justifyContent: 'center', alignItems: 'center', marginBottom: 20, zIndex: 10 },
  absoluteFill: { position: 'absolute', width: '100%', height: '100%', zIndex: 1 },
  bigCircle: { width: 80, height: 80, borderRadius: 40, elevation: 10, zIndex: 10, overflow: 'hidden' },
  eclipse: { position: 'absolute', width: 80, height: 80, borderRadius: 40, zIndex: 5 },
  raysCenterOrigin: { position: 'absolute', width: 0, height: 0, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  rayWrapper: { position: 'absolute', justifyContent: 'center', alignItems: 'center' },
  ray: { width: 7, height: 20, backgroundColor: '#FDE047', borderRadius: 4 },
  crater: { position: 'absolute', backgroundColor: 'rgba(0, 0, 0, 0.2)', borderRadius: 50 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 8, textAlign: 'center', zIndex: 10 },
  subtitle: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 30, zIndex: 10 },
  segmentContainer: { flexDirection: 'row', width: '100%', height: 50, borderRadius: 25, position: 'relative', padding: SEGMENT_PADDING },
  
  activeIndicator: { position: 'absolute', top: SEGMENT_PADDING, left: SEGMENT_PADDING, width: SEGMENT_WIDTH, height: 42, borderRadius: 21, borderWidth: 1, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8 },
  segmentBtn: { flex: 1, justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  segmentText: { fontSize: 15, textAlign: 'center' },
});

