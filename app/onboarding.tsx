import React, { useState, useEffect, useRef } from 'react';
import { 
  View, Text, TouchableOpacity, Dimensions, StyleSheet, Platform, Image, PanResponder
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Animated, { 
  useSharedValue, useAnimatedStyle, withSequence, withTiming, withSpring
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts } from 'expo-font';
import Svg, { Path } from 'react-native-svg';

const { width, height } = Dimensions.get('window');
const DARK_TEXT = '#111827';
const BRAND_ORANGE = '#F97316'; 

const WavyLinesSvg = ({ color = "#ECECEC" }) => (
  <Svg width="100%" height="100%" viewBox="0 0 100 200" preserveAspectRatio="none">
    <Path d="M0 20 C 30 10, 70 30, 100 20" stroke={color} strokeWidth="1" fill="none" />
    <Path d="M0 40 C 30 30, 70 50, 100 40" stroke={color} strokeWidth="1" fill="none" />
    <Path d="M0 60 C 30 50, 70 70, 100 60" stroke={color} strokeWidth="1" fill="none" />
    <Path d="M0 80 C 30 70, 70 90, 100 80" stroke={color} strokeWidth="1" fill="none" />
    <Path d="M0 100 C 30 90, 70 110, 100 100" stroke={color} strokeWidth="1" fill="none" />
    <Path d="M0 120 C 30 110, 70 130, 100 120" stroke={color} strokeWidth="1" fill="none" />
    <Path d="M0 140 C 30 130, 70 150, 100 140" stroke={color} strokeWidth="1" fill="none" />
    <Path d="M0 160 C 30 150, 70 170, 100 160" stroke={color} strokeWidth="1" fill="none" />
    <Path d="M0 180 C 30 170, 70 190, 100 180" stroke={color} strokeWidth="1" fill="none" />
  </Svg>
);

export default function OnboardingScreen() {
  const router = useRouter();
  const [fontsLoaded] = useFonts({ 'Neirizi': require('../fonts/Neizeri.ttf') });
  const [onboardingStep, setOnboardingStep] = useState(1);
  
  const slideX = useSharedValue(0);
  const getStartedBtnWidth = useSharedValue(120);
  const dotsOpacity = useSharedValue(1);
  const glowPulse = useSharedValue(1);

  useEffect(() => {
    glowPulse.value = withSequence(
      withTiming(1.2, { duration: 1000 }),
      withTiming(1, { duration: 1000 })
    );
  }, []);

  useEffect(() => {
    slideX.value = withSpring(-(onboardingStep - 1) * width, { damping: 20, stiffness: 90 });
    if (onboardingStep === 3) {
      getStartedBtnWidth.value = withSpring(width - 56, { damping: 15 });
      dotsOpacity.value = withTiming(0, { duration: 300 });
    } else {
      getStartedBtnWidth.value = withSpring(130, { damping: 15 });
      dotsOpacity.value = withTiming(1, { duration: 300 });
    }
  }, [onboardingStep]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (evt, gestureState) => Math.abs(gestureState.dx) > 20,
      onPanResponderRelease: (evt, gestureState) => {
        if (gestureState.dx > 50 && onboardingStep > 1) {
          setOnboardingStep(prev => prev - 1);
        } else if (gestureState.dx < -50) {
          if (onboardingStep < 3) setOnboardingStep(prev => prev + 1);
          else router.replace('/auth');
        }
      },
    })
  ).current;

  // SAARE HOOKS UPAR HAIN
  const sliderStyle = useAnimatedStyle(() => ({ transform: [{ translateX: slideX.value }] }));
  const morphButtonStyle = useAnimatedStyle(() => ({ width: getStartedBtnWidth.value }));
  const dotsStyle = useAnimatedStyle(() => ({ opacity: dotsOpacity.value }));
  const glowStyle = useAnimatedStyle(() => ({ transform: [{ scale: glowPulse.value }] }));

  const bg1Style = useAnimatedStyle(() => ({ opacity: withTiming(onboardingStep === 1 ? 1 : 0, {duration: 400}) }));
  const bg2Style = useAnimatedStyle(() => ({ opacity: withTiming(onboardingStep === 2 ? 1 : 0, {duration: 400}) }));
  const bg3Style = useAnimatedStyle(() => ({ opacity: withTiming(onboardingStep === 3 ? 1 : 0, {duration: 400}) }));

  // EARLY RETURN SAARE HOOKS KE BAAD
  if (!fontsLoaded) return null;

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <StatusBar style="dark" />
      
      <Animated.View style={[StyleSheet.absoluteFillObject, bg1Style]}>
        <LinearGradient colors={['#dcfce7', '#FAFAFA']} style={StyleSheet.absoluteFillObject} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFillObject, bg2Style]}>
        <LinearGradient colors={['#fce7f3', '#FAFAFA']} style={StyleSheet.absoluteFillObject} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFillObject, bg3Style]}>
        <LinearGradient colors={['#ffedd5', '#FAFAFA']} style={StyleSheet.absoluteFillObject} />
      </Animated.View>

      <View style={styles.cornerHeader}>
        <View style={styles.logoRow}>
          <Image source={require('../assets/logo.png')} style={{ width: 42, height: 42 }} resizeMode="contain" />
          <Text style={[styles.brandNameUrdu, { fontFamily: 'Neirizi' }]}>الباسط</Text>
        </View>
        <TouchableOpacity onPress={() => router.replace('/auth')}>
          <View style={styles.glassSkipPill}><Text style={styles.skipText}>Skip</Text></View>
        </TouchableOpacity>
      </View>

      <Animated.View style={[styles.sliderRow, sliderStyle]}>
        {/* Slide 1 */}
        <View style={styles.slide}>
          <View style={styles.fullImageContainer}>
            <Image source={require('../assets/o1.png')} style={styles.illustrationBig} resizeMode="cover" />
            <LinearGradient colors={['transparent', '#FAFAFA']} style={styles.bottomFade} />
          </View>
          <View style={styles.slideTextContainer}>
            <Text style={styles.title}>Affordable Organic{'\n'}for Everyone</Text>
            <Text style={styles.subtitle}>Get affordable organic groceries made for everyone, every single day.</Text>
          </View>
        </View>

        {/* Slide 2 */}
        <View style={styles.slide}>
          <View style={styles.carouselContainer}>
            <View style={[styles.sideFrame, styles.leftFrame]}><WavyLinesSvg color="rgba(0,0,0,0.05)" /></View>
            <View style={styles.mainImageFrame}>
              <Image source={require('../assets/o2.png')} style={styles.mainImage} resizeMode="cover" />
            </View>
            <View style={[styles.sideFrame, styles.rightFrame]}><WavyLinesSvg color="rgba(0,0,0,0.05)" /></View>
          </View>
          <View style={styles.slideTextContainer}>
            <Text style={styles.title}>Your Grocery{'\n'}List In One Place</Text>
            <Text style={styles.subtitle}>Manage your grocery list easily, all in one convenient, organized place.</Text>
          </View>
        </View>

        {/* Slide 3 */}
        <View style={styles.slide}>
          <View style={styles.fullImageContainer}>
            <Image source={require('../assets/o3.png')} style={styles.illustrationBig} resizeMode="cover" />
            <LinearGradient colors={['transparent', '#FAFAFA']} style={styles.bottomFade} />
          </View>
          <View style={styles.slideTextContainer}>
            <Text style={styles.title}>Fast Delivery{'\n'}To Your Doorstep</Text>
            <Text style={styles.subtitle}>Experience lightning fast delivery straight to your home with fresh items.</Text>
          </View>
        </View>
      </Animated.View>

      <View style={styles.floatingFooter}>
        <Animated.View style={[styles.pagination, dotsStyle]}>
          {[1, 2, 3].map((dot) => (
            <View key={dot} style={[styles.dot, onboardingStep === dot && styles.activeDot]} />
          ))}
        </Animated.View>
        
        <Animated.View style={[styles.glowWrapper, glowStyle, morphButtonStyle]} />
        <Animated.View style={morphButtonStyle}>
          <TouchableOpacity 
            style={styles.nextBtnPill} 
            onPress={() => {
              if(onboardingStep < 3) setOnboardingStep(prev => prev + 1);
              else router.replace('/auth');
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.nextBtnText}>{onboardingStep === 3 ? "Get Started" : "Next"}</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA', overflow: 'hidden' },
  cornerHeader: { position: 'absolute', top: Platform.OS === 'ios' ? 45 : 35, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 50 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brandNameUrdu: { fontSize: 18, color: DARK_TEXT, paddingTop: 4 },
  glassSkipPill: { backgroundColor: 'rgba(255, 255, 255, 0.4)', paddingVertical: 6, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255, 0.5)' },
  skipText: { fontSize: 14, color: DARK_TEXT, fontWeight: '700' },
  sliderRow: { flexDirection: 'row', width: width * 3, flex: 1 },
  slide: { width: width, flex: 1, paddingBottom: 100 },
  slideTextContainer: { paddingHorizontal: 32, marginTop: 20 },
  title: { fontSize: 28, fontWeight: '800', color: DARK_TEXT, marginBottom: 10, lineHeight: 36, textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#6B7280', lineHeight: 24, textAlign: 'center' },
  fullImageContainer: { height: height * 0.55, width: '100%', position: 'relative' },
  illustrationBig: { width: '100%', height: '100%', borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  bottomFade: { position: 'absolute', bottom: -2, left: 0, right: 0, height: 100 },
  carouselContainer: { height: height * 0.55, width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  mainImageFrame: { width: width * 0.75, height: width * 0.9, borderRadius: 24, overflow: 'hidden', backgroundColor: '#fff', elevation: 10, shadowColor: '#000', shadowOffset: {width:0, height: 4}, shadowOpacity: 0.1, shadowRadius: 10, zIndex: 10 },
  mainImage: { width: '100%', height: '100%' },
  sideFrame: { position: 'absolute', top: '20%', height: '60%', width: width * 0.2, backgroundColor: '#F3F4F6', borderRadius: 16, justifyContent: 'center', overflow: 'hidden', opacity: 0.6 },
  leftFrame: { left: -width * 0.12, transform: [{ scale: 0.9 }] },
  rightFrame: { right: -width * 0.12, transform: [{ scale: 0.9 }] },
  floatingFooter: { position: 'absolute', bottom: 40, left: 28, right: 28, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 50 },
  pagination: { flexDirection: 'row', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#D1D5DB' },
  activeDot: { width: 24, backgroundColor: BRAND_ORANGE },
  glowWrapper: { position: 'absolute', right: 0, height: 58, backgroundColor: BRAND_ORANGE, borderRadius: 30, opacity: 0.4, shadowColor: BRAND_ORANGE, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 15 },
  nextBtnPill: { height: 58, backgroundColor: BRAND_ORANGE, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: BRAND_ORANGE, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  nextBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});

