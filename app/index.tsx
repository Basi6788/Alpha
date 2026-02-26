import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  View, Text, TouchableOpacity, Dimensions, StyleSheet, Platform, Image, PanResponder
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Animated, { 
  useSharedValue, useAnimatedStyle, withSequence, withTiming, runOnJS, Easing,
  interpolate, Extrapolate, withRepeat, withDelay, interpolateColor
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts } from 'expo-font';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import ThemeBottomSheet from '../components/ThemeBottomSheet';
import { useTheme } from '../hooks/useTheme';

const { width, height } = Dimensions.get('window');
const BRAND_ORANGE = '#F97316'; 

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);
const AnimatedImage = Animated.createAnimatedComponent(Image);

const WavyLinesSvg = ({ color = "#ECECEC" }) => (
  <Svg width="100%" height="100%" viewBox="0 0 100 200" preserveAspectRatio="none">
    <Path d="M0 20 C 30 10, 70 30, 100 20" stroke={color} strokeWidth="1" fill="none" />
    <Path d="M0 40 C 30 30, 70 50, 100 40" stroke={color} strokeWidth="1" fill="none" />
    <Path d="M0 60 C 30 50, 70 70, 100 60" stroke={color} strokeWidth="1" fill="none" />
    <Path d="M0 80 C 30 70, 70 90, 100 80" stroke={color} strokeWidth="1" fill="none" />
    <Path d="M0 100 C 30 90, 70 110, 100 100" stroke={color} strokeWidth="1" fill="none" />
  </Svg>
);

// --- MINI THEME ICON COMPONENT ---
const MiniThemeIcon = ({ mode, isDarkApp }) => {
  const isActualDark = mode === 'dark' || (mode === 'system' && isDarkApp);
  
  if (mode === 'system') {
    return <Ionicons name="phone-portrait" size={16} color={isDarkApp ? "#FFF" : "#111827"} />;
  }

  return (
    <View style={styles.miniIconCircle}>
      {isActualDark ? (
        <>
          <LinearGradient colors={['#312E81', '#6366F1']} style={StyleSheet.absoluteFillObject} />
          <View style={[styles.miniCrater, { top: 3, left: 4, width: 6, height: 6 }]} />
          <View style={[styles.miniCrater, { top: 12, left: 10, width: 8, height: 8 }]} />
        </>
      ) : (
        <LinearGradient colors={['#FCD34D', '#F97316']} style={StyleSheet.absoluteFillObject} />
      )}
    </View>
  );
};

export default function SplashAndOnboarding() {
  const router = useRouter();
  const [fontsLoaded] = useFonts({ 'Neirizi': require('../fonts/Neizeri.ttf') });
  const { themeMode, setThemeMode, isDark, colors } = useTheme();
  const [isThemeModalVisible, setIsThemeModalVisible] = useState(false);
  
  const [appStage, setAppStage] = useState('splash');
  const [onboardingStep, setOnboardingStep] = useState(1);
  
  const [cIndex, setCIndex] = useState(1); 
  const cImages = [require('../assets/o1.png'), require('../assets/o2.png'), require('../assets/o3.png')];
  const leftIndex = (cIndex + 2) % 3;
  const rightIndex = (cIndex + 1) % 3;
  const autoPlayRef = useRef(null);

  // --- LOGO SLIDE SHARED VALUES ---
  const logoX = useSharedValue(width / 2 - 80);
  const logoY = useSharedValue(height / 2 - 80);
  const logoSize = useSharedValue(160); 
  const logoProgress = useSharedValue(0); 

  const splashOpacity = useSharedValue(1);
  const splashGradientPulse = useSharedValue(0);
  const loadingWidth = useSharedValue(0);
  const uiOpacity = useSharedValue(0);
  
  const slideX = useSharedValue(0);
  const getStartedBtnWidth = useSharedValue(110);
  const dotsOpacity = useSharedValue(1);
  const rippleScale = useSharedValue(1);
  const rippleOpacity = useSharedValue(0.6);

  const headerBtnsY = useSharedValue(-50);
  const headerBtnsOpacity = useSharedValue(0);

  const cSwipeX = useSharedValue(0);
  const cSwipeTilt = useSharedValue(8);

  // --- MAIN SCREEN REVEAL ANIMATION ---
  const mainRevealScale = useSharedValue(0);
  const mainRevealOpacity = useSharedValue(0);
  const [revealColor, setRevealColor] = useState('#FBBF24');

  const startAutoPlay = () => {
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    autoPlayRef.current = setInterval(() => handleCarouselSwipe('right'), 4000);
  };
  const stopAutoPlay = () => { if (autoPlayRef.current) clearInterval(autoPlayRef.current); };

  useEffect(() => {
    if (appStage === 'onboarding' && onboardingStep === 2) startAutoPlay();
    else stopAutoPlay();
    return () => stopAutoPlay();
  }, [appStage, onboardingStep]);

  // Trigger Full Screen Reveal when Theme changes
  useEffect(() => {
    if (appStage === 'onboarding') {
      const targetColor = isDark ? '#6366F1' : '#FDE047';
      setRevealColor(targetColor);
      mainRevealScale.value = 0;
      mainRevealOpacity.value = 0.8;
      mainRevealScale.value = withTiming(80, { duration: 900, easing: Easing.out(Easing.ease) });
      mainRevealOpacity.value = withDelay(400, withTiming(0, { duration: 700 }));
    }
  }, [isDark, themeMode, appStage]);

  const handleCarouselSwipe = (direction) => {
    stopAutoPlay();
    const dirVal = direction === 'left' ? -1 : 1;
    cSwipeTilt.value = withTiming(0, { duration: 150 });
    cSwipeX.value = withTiming(dirVal * width * 1.2, { duration: 300, easing: Easing.in(Easing.cubic) }, (finished) => {
      if (finished) {
        runOnJS(setCIndex)(direction === 'left' ? rightIndex : leftIndex);
        cSwipeX.value = -dirVal * width * 1.2;
        cSwipeX.value = withTiming(0, { duration: 350, easing: Easing.out(Easing.cubic) });
        cSwipeTilt.value = withDelay(100, withTiming(8, { duration: 300, easing: Easing.out(Easing.back(1.5)) }));
      }
    });
    startAutoPlay();
  };

  useEffect(() => {
    rippleScale.value = withRepeat(withTiming(1.3, { duration: 1500, easing: Easing.out(Easing.cubic) }), -1, false);
    rippleOpacity.value = withRepeat(withTiming(0, { duration: 1500, easing: Easing.out(Easing.cubic) }), -1, false);
    splashGradientPulse.value = withRepeat(withSequence(withTiming(1, { duration: 2000 }), withTiming(0, { duration: 2000 })), -1, true);

    loadingWidth.value = withTiming(width * 0.5, { duration: 3500, easing: Easing.inOut(Easing.quad) }, (finished) => {
      if (finished) {
        // 1. Smooth, linear slide to the top corner (No spring, No fade!)
        // Bezier easing gives that premium slow-start, smooth-stop feel.
        const slideEasing = Easing.bezier(0.25, 0.1, 0.25, 1);
        
        logoSize.value = withTiming(80, { duration: 900, easing: slideEasing });
        logoX.value = withTiming(10, { duration: 900, easing: slideEasing }); // Edge ke bohut qareeb
        logoY.value = withTiming(Platform.OS === 'ios' ? 40 : 35, { duration: 900, easing: slideEasing }); // Status bar ke bilkul neche
        logoProgress.value = withTiming(1, { duration: 900, easing: slideEasing });

        // Splash background fades out behind the travelling logo
        splashOpacity.value = withTiming(0, { duration: 800 });
        uiOpacity.value = withDelay(200, withTiming(1, { duration: 800 }));
        runOnJS(setAppStage)('onboarding');
      }
    });
  }, []);

  useEffect(() => {
    if (appStage === 'onboarding') {
      // Step-by-Step Skip & Theme Buttons coming down after logo settles
      headerBtnsOpacity.value = withDelay(400, withTiming(1, { duration: 800 }));
      headerBtnsY.value = withDelay(400, withTiming(0, { duration: 900, easing: Easing.out(Easing.back(1.2)) }));

      slideX.value = withTiming(-(onboardingStep - 1) * width, { duration: 900, easing: Easing.inOut(Easing.cubic) });
      
      if (onboardingStep === 3) {
        getStartedBtnWidth.value = withTiming(width - 64, { duration: 600, easing: Easing.out(Easing.back(1.2)) }); 
        dotsOpacity.value = withTiming(0, { duration: 400 });
      } else {
        getStartedBtnWidth.value = withTiming(110, { duration: 600, easing: Easing.inOut(Easing.quad) });
        dotsOpacity.value = withTiming(1, { duration: 400 });
      }
    }
  }, [onboardingStep, appStage]);

  const mainPanResponder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (evt, gestureState) => Math.abs(gestureState.dx) > 30 && Math.abs(gestureState.dy) < 50,
    onPanResponderRelease: (evt, gestureState) => {
      if (gestureState.dx > 50 && onboardingStep > 1) setOnboardingStep(prev => prev - 1);
      else if (gestureState.dx < -50) {
        if (onboardingStep < 3) setOnboardingStep(prev => prev + 1);
        else router.replace('/auth');
      }
    },
  }), [onboardingStep, router]);

  const carouselPanResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (evt, gestureState) => Math.abs(gestureState.dx) > 10,
    onPanResponderTerminationRequest: () => false,
    onPanResponderRelease: (evt, gestureState) => {
      if (gestureState.dx > 30) handleCarouselSwipe('left');
      else if (gestureState.dx < -30) handleCarouselSwipe('right');
    },
  }), [cIndex]);

  // --- REANIMATED STYLES ---

  // Seamless Traveling Logo Style (Changes color as it moves to new background)
  const travelingLogoStyle = useAnimatedStyle(() => {
    const targetColor = isDark ? '#FFFFFF' : '#111827';
    const currentTintColor = interpolateColor(logoProgress.value, [0, 1], ['#FFFFFF', targetColor]);
    return {
      position: 'absolute',
      top: logoY.value,
      left: logoX.value,
      width: logoSize.value,
      height: logoSize.value,
      tintColor: currentTintColor,
      zIndex: 200, // Sabse oopar
    };
  });

  const headerBtnsAnimStyle = useAnimatedStyle(() => ({
    opacity: headerBtnsOpacity.value, transform: [{ translateY: headerBtnsY.value }]
  }));
  
  const mainRevealStyle = useAnimatedStyle(() => ({
    opacity: mainRevealOpacity.value, transform: [{ scale: mainRevealScale.value }]
  }));

  const splashBgStyle = useAnimatedStyle(() => ({ opacity: splashOpacity.value, pointerEvents: appStage === 'splash' ? 'auto' : 'none' }));
  const splashPulseStyle = useAnimatedStyle(() => ({ opacity: splashGradientPulse.value }));
  const loadingBarStyle = useAnimatedStyle(() => ({ width: loadingWidth.value }));
  const uiFadeStyle = useAnimatedStyle(() => ({ opacity: uiOpacity.value, flex: 1 }));
  const sliderStyle = useAnimatedStyle(() => ({ transform: [{ translateX: slideX.value }] }));
  const dotsStyle = useAnimatedStyle(() => ({ opacity: dotsOpacity.value }));
  const rippleAnimStyle = useAnimatedStyle(() => ({ transform: [{ scale: rippleScale.value }], opacity: rippleOpacity.value }));
  const morphButtonStyle = useAnimatedStyle(() => ({ width: getStartedBtnWidth.value }));

  const bg1Style = useAnimatedStyle(() => ({ opacity: withTiming(onboardingStep === 1 ? 1 : 0, {duration: 900}) }));
  const bg2Style = useAnimatedStyle(() => ({ opacity: withTiming(onboardingStep === 2 ? 1 : 0, {duration: 900}) }));
  const bg3Style = useAnimatedStyle(() => ({ opacity: withTiming(onboardingStep === 3 ? 1 : 0, {duration: 900}) }));

  const slide1Style = useAnimatedStyle(() => {
    const slideOffset = 0;
    const translateX = interpolate(slideX.value - slideOffset, [-width, 0, width], [width * 0.2, 0, -width * 0.2], Extrapolate.CLAMP);
    const scale = interpolate(slideX.value, [slideOffset - width, slideOffset, slideOffset + width], [0.9, 1, 0.9], Extrapolate.CLAMP);
    const opacity = interpolate(slideX.value, [slideOffset - width, slideOffset, slideOffset + width], [0, 1, 0], Extrapolate.CLAMP);
    return { opacity, transform: [{ translateX }, { scale }] };
  });

  const slide2Style = useAnimatedStyle(() => {
    const slideOffset = -width;
    const translateX = interpolate(slideX.value - slideOffset, [-width, 0, width], [width * 0.2, 0, -width * 0.2], Extrapolate.CLAMP);
    const scale = interpolate(slideX.value, [slideOffset - width, slideOffset, slideOffset + width], [0.9, 1, 0.9], Extrapolate.CLAMP);
    const opacity = interpolate(slideX.value, [slideOffset - width, slideOffset, slideOffset + width], [0, 1, 0], Extrapolate.CLAMP);
    return { opacity, transform: [{ translateX }, { scale }] };
  });

  const slide3Style = useAnimatedStyle(() => {
    const slideOffset = -2 * width;
    const translateX = interpolate(slideX.value - slideOffset, [-width, 0, width], [width * 0.2, 0, -width * 0.2], Extrapolate.CLAMP);
    const scale = interpolate(slideX.value, [slideOffset - width, slideOffset, slideOffset + width], [0.9, 1, 0.9], Extrapolate.CLAMP);
    const opacity = interpolate(slideX.value, [slideOffset - width, slideOffset, slideOffset + width], [0, 1, 0], Extrapolate.CLAMP);
    return { opacity, transform: [{ translateX }, { scale }] };
  });

  const carouselCardStyle = useAnimatedStyle(() => {
    const stepTilt = interpolate(slideX.value, [0, -width, -2*width], [0, cSwipeTilt.value, 0], Extrapolate.CLAMP);
    return { transform: [{ translateX: cSwipeX.value }, { rotateZ: `${stepTilt}deg` }] };
  });

  if (!fontsLoaded) return null;

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]} {...mainPanResponder.panHandlers}>
      <StatusBar style={appStage === 'splash' ? "light" : (isDark ? "light" : "dark")} />

      {/* --- THE SEAMLESS TRAVELING LOGO --- */}
      <AnimatedImage source={require('../assets/logo.png')} style={travelingLogoStyle} resizeMode="contain" />

      {/* --- THEME REVEAL GLOW ON MAIN SCREEN --- */}
      <Animated.View style={[styles.mainFullScreenReveal, { backgroundColor: revealColor }, mainRevealStyle]} pointerEvents="none" />

      {/* --- SPLASH SCREEN BACKGROUND --- */}
      <Animated.View style={[StyleSheet.absoluteFillObject, splashBgStyle, { zIndex: 100 }]} pointerEvents={appStage === 'splash' ? "auto" : "none"}>
        <LinearGradient colors={['#F97316', '#EA580C']} style={StyleSheet.absoluteFillObject} />
        <AnimatedLinearGradient colors={['#EA580C', '#C2410C']} style={[StyleSheet.absoluteFillObject, splashPulseStyle]} />
        <View style={styles.loadingContainer}>
          <Animated.View style={[loadingBarStyle, styles.loadingBarInner]} />
        </View>
      </Animated.View>

      {/* --- ONBOARDING UI --- */}
      <Animated.View style={uiFadeStyle}>
        
        <Animated.View style={[StyleSheet.absoluteFillObject, bg1Style]}>
          <LinearGradient colors={colors.grad1} style={StyleSheet.absoluteFillObject} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFillObject, bg2Style]}>
          <LinearGradient colors={colors.grad2} style={StyleSheet.absoluteFillObject} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFillObject, bg3Style]}>
          <LinearGradient colors={colors.grad3} style={StyleSheet.absoluteFillObject} />
        </Animated.View>

        {/* --- DYNAMIC HEADER --- */}
        <View style={styles.cornerHeader}>
          {/* Logo ki jagah khali chhori hai kyunke traveling logo wahan aayega */}
          <View style={{ width: 80, height: 80 }} />

          {/* Right Action buttons, chipke hue aur slide down hote hain */}
          <Animated.View style={[styles.headerRightActions, headerBtnsAnimStyle]}>
            <TouchableOpacity onPress={() => setIsThemeModalVisible(true)} style={[styles.glassPill, styles.iconBtn, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}>
              {/* Mini Animated Icon Here! */}
              <MiniThemeIcon mode={themeMode} isDarkApp={isDark} />
            </TouchableOpacity>
            
            <TouchableOpacity onPress={() => router.replace('/auth')}>
              <View style={[styles.glassPill, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}>
                <Text style={[styles.skipText, { color: colors.text }]}>Skip</Text>
              </View>
            </TouchableOpacity>
          </Animated.View>
        </View>

        <Animated.View style={[styles.sliderRow, sliderStyle]}>
          {/* Slide 1 */}
          <Animated.View style={[styles.slide, slide1Style]}>
            <View style={[styles.fullImageContainer, { transform: [{ scale: 1.45 }] }]}>
              <Image source={require('../assets/o1.png')} style={styles.illustrationBig} resizeMode="contain" />
              <LinearGradient colors={['transparent', colors.bg, colors.bg]} locations={[0, 0.5, 1]} style={styles.intenseBottomFade} />
            </View>
            <View style={styles.slideTextContainer}>
              <Animated.View style={[styles.highlighterBg, { backgroundColor: colors.hl1 }, {width: '85%'}]} />
              <Text style={[styles.title, { color: colors.text }]}>Affordable Organic{'\n'}for Everyone</Text>
              <Text style={[styles.subtitle, { color: colors.subText }]}>Get affordable organic groceries made{'\n'}for everyone, every single day.</Text>
            </View>
          </Animated.View>

          {/* Slide 2 */}
          <Animated.View style={[styles.slide, slide2Style]}>
            <View style={styles.carouselContainer} {...carouselPanResponder.panHandlers}>
              <View style={[styles.sideFrame, styles.leftFrame, { backgroundColor: isDark ? '#1F2937' : '#F3F4F6' }]}>
                <Image source={cImages[leftIndex]} style={styles.blurImage} blurRadius={30} />
                <View style={[StyleSheet.absoluteFill, { backgroundColor: isDark ? 'rgba(17,24,39,0.7)' : 'rgba(250,250,250,0.6)' }]} />
                <WavyLinesSvg color={isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)"} />
              </View>
              <Animated.View style={[styles.mainImageFrame, { backgroundColor: isDark ? '#1F2937' : '#fff' }, carouselCardStyle]}>
                <Image source={cImages[cIndex]} style={styles.mainImage} resizeMode="cover" />
              </Animated.View>
              <View style={[styles.sideFrame, styles.rightFrame, { backgroundColor: isDark ? '#1F2937' : '#F3F4F6' }]}>
                <Image source={cImages[rightIndex]} style={styles.blurImage} blurRadius={30} />
                <View style={[StyleSheet.absoluteFill, { backgroundColor: isDark ? 'rgba(17,24,39,0.7)' : 'rgba(250,250,250,0.6)' }]} />
                <WavyLinesSvg color={isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)"} />
              </View>
            </View>
            <View style={styles.slideTextContainer}>
              <Animated.View style={[styles.highlighterBg, { backgroundColor: colors.hl2 }, {width: '70%'}]} />
              <Text style={[styles.title, { color: colors.text }]}>Your Grocery{'\n'}List In One Place</Text>
              <Text style={[styles.subtitle, { color: colors.subText }]}>Manage your grocery list easily, all in{'\n'}one convenient, organized place.</Text>
            </View>
          </Animated.View>

          {/* Slide 3 */}
          <Animated.View style={[styles.slide, slide3Style]}>
            <View style={[styles.fullImageContainer, { transform: [{ scale: 1.15 }], marginTop: height * 0.15 }]}>
              <Image source={require('../assets/o3.png')} style={styles.illustrationBig} resizeMode="contain" />
            </View>
            <View style={styles.slideTextContainer}>
              <Animated.View style={[styles.highlighterBg, { backgroundColor: colors.hl3 }, {width: '75%'}]} />
              <Text style={[styles.title, { color: colors.text }]}>Fast Delivery{'\n'}To Your Doorstep</Text>
              <Text style={[styles.subtitle, { color: colors.subText }]}>Experience lightning fast delivery{'\n'}straight to your home with fresh items.</Text>
            </View>
          </Animated.View>
        </Animated.View>

        {/* Floating Footer */}
        <View style={styles.floatingFooter}>
          <Animated.View style={[styles.pagination, dotsStyle]}>
            {[1, 2, 3].map((dot) => (
              <View key={dot} style={[styles.dot, { backgroundColor: isDark ? '#374151' : '#D1D5DB' }, onboardingStep === dot && styles.activeDot]} />
            ))}
          </Animated.View>
          
          <Animated.View style={[morphButtonStyle, { position: 'absolute', right: 0, justifyContent: 'center', alignItems: 'center' }]}>
            <View style={StyleSheet.absoluteFillObject}>
               <Animated.View style={[styles.ripplePulse, rippleAnimStyle]} />
            </View>
            <TouchableOpacity 
              style={styles.nextBtnPill} 
              onPress={() => {
                if(onboardingStep < 3) setOnboardingStep(prev => prev + 1);
                else router.replace('/auth');
              }}
              activeOpacity={0.9}
            >
              <Text style={styles.nextBtnText}>{onboardingStep === 3 ? "Get Started" : "Next"}</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>

        <ThemeBottomSheet 
          visible={isThemeModalVisible} 
          onClose={() => setIsThemeModalVisible(false)} 
          themeMode={themeMode} 
          setThemeMode={setThemeMode}
          isDarkApp={isDark}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, overflow: 'hidden' },
  
  // MAIN SCREEN REVEAL EFFECT (Originates from Theme Toggle button area)
  mainFullScreenReveal: { position: 'absolute', top: 50, right: 30, width: 20, height: 20, borderRadius: 10, zIndex: 10 },

  // SPLASH SPECIFIC 
  loadingContainer: { position: 'absolute', bottom: height * 0.25, alignSelf: 'center', width: width * 0.5, height: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 2 },
  loadingBarInner: { height: '100%', backgroundColor: '#FFFFFF', borderRadius: 2, shadowColor: '#FFF', shadowOpacity: 0.8, shadowRadius: 5 },

  // HEADER SPECIFIC (Halka sa neche, screen ke edges se chipka hua)
  cornerHeader: { position: 'absolute', top: Platform.OS === 'ios' ? 40 : 35, left: 10, right: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 50 },
  headerRightActions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  
  glassPill: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1 },
  iconBtn: { width: 34, height: 34, paddingHorizontal: 0, paddingVertical: 0, justifyContent: 'center', alignItems: 'center' },
  skipText: { fontSize: 13, fontWeight: '700' },

  // MINI THEME ICON 
  miniIconCircle: { width: 22, height: 22, borderRadius: 11, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  miniCrater: { position: 'absolute', backgroundColor: 'rgba(0, 0, 0, 0.2)', borderRadius: 50 },
  
  sliderRow: { flexDirection: 'row', width: width * 3, flex: 1 },
  slide: { width: width, flex: 1 },
  
  slideTextContainer: { paddingHorizontal: 32, position: 'absolute', bottom: Platform.OS === 'ios' ? 140 : 130, width: '100%', alignItems: 'flex-start', zIndex: 10, pointerEvents: 'none' },
  highlighterBg: { position: 'absolute', top: 5, left: 32, height: 35, borderRadius: 15, zIndex: -1 },
  title: { fontSize: 32, fontWeight: '800', marginBottom: 12, lineHeight: 40, textAlign: 'left' },
  subtitle: { fontSize: 16, lineHeight: 24, textAlign: 'left' },
  
  fullImageContainer: { height: height * 0.65, width: '100%', position: 'absolute', top: 0, marginTop: height * 0.05 },
  illustrationBig: { width: '100%', height: '100%' },
  intenseBottomFade: { position: 'absolute', bottom: -10, left: 0, right: 0, height: '35%' }, 
  
  carouselContainer: { height: height * 0.55, width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', position: 'absolute', top: 0, marginTop: height * 0.1, zIndex: 30 },
  mainImageFrame: { width: width * 0.75, height: width * 0.95, borderRadius: 30, overflow: 'hidden', elevation: 12, shadowColor: '#000', shadowOffset: {width:0, height: 6}, shadowOpacity: 0.15, shadowRadius: 15, zIndex: 10 },
  mainImage: { width: '100%', height: '100%' },
  sideFrame: { position: 'absolute', top: '18%', height: '64%', width: width * 0.3, borderRadius: 16, justifyContent: 'center', overflow: 'hidden', opacity: 0.85, zIndex: 5 },
  leftFrame: { left: -width * 0.18, transform: [{ scale: 0.9 }] },
  rightFrame: { right: -width * 0.18, transform: [{ scale: 0.9 }] },
  blurImage: { width: '100%', height: '100%', position: 'absolute' },
  
  floatingFooter: { position: 'absolute', bottom: Platform.OS === 'ios' ? 45 : 35, left: 32, right: 32, height: 50, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 50 },
  pagination: { flexDirection: 'row', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  activeDot: { width: 24, backgroundColor: BRAND_ORANGE },
  
  ripplePulse: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: BRAND_ORANGE, borderRadius: 25 },
  nextBtnPill: { height: 50, width: '100%', backgroundColor: BRAND_ORANGE, borderRadius: 25, justifyContent: 'center', alignItems: 'center', elevation: 6, shadowColor: BRAND_ORANGE, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10 },
  nextBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
});

