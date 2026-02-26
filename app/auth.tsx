import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  View, Text, TouchableOpacity, Dimensions, StyleSheet, Platform, 
  TextInput, KeyboardAvoidingView, ScrollView, PanResponder, ActivityIndicator, Image, Keyboard
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Animated, { 
  FadeInDown, FadeInUp, SlideInDown, useSharedValue, useAnimatedStyle, 
  withTiming, withDelay, withSequence, interpolate, interpolateColor, withRepeat, Easing
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useOAuth, useSignUp, useSignIn, useAuth } from '@clerk/clerk-expo';
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { useRouter } from 'expo-router';
import Svg, { Path, G } from 'react-native-svg';

import { useTheme } from '../hooks/useTheme';
import ThemeBottomSheet from '../components/ThemeBottomSheet';
import AlertSheet from '../components/ui/AlertSheet';

if (Platform.OS !== 'web') { WebBrowser.maybeCompleteAuthSession(); }

const { width } = Dimensions.get('window');
const BRAND_ORANGE = '#F97316'; 
const OTP_LENGTH = 6;
const OTP_BOX_WIDTH = 45;
const OTP_GAP = 10;

// --- SVGs (unchanged) ---
const GoogleLogoSvg = () => ( <Svg width={24} height={24} viewBox="0 0 24 24"><G><Path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.5v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.6v3h3.9c2.28-2.1 3.6-5.2 3.6-8.84z" /><Path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.92-2.91l-3.9-3c-1.08.72-2.45 1.16-4.02 1.16-3.1 0-5.7-2.1-6.65-4.9H1.2v3.08C3.3 21.6 7.35 24 12 24z" /><Path fill="#FBBC05" d="M5.35 14.34c-.25-.72-.39-1.5-.39-2.34s.14-1.62.39-2.34V6.58H1.2C.43 8.07 0 9.78 0 12c0 2.22.43 3.93 1.2 5.42l4.15-3.08z" /><Path fill="#EA4335" d="M12 4.75c1.77 0 3.35.63 4.6 1.82l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.3 2.4 1.2 6.58l4.15 3.08c.95-2.8 3.55-4.91 6.65-4.91z" /></G></Svg> );
const AppleLogoSvg = ({ isDark }: { isDark: boolean }) => ( <Svg width={24} height={24} viewBox="0 0 24 24"><Path fill={isDark ? "#FFFFFF" : "#000000"} d="M16.365 14.453c-.025-2.583 2.112-3.834 2.208-3.896-1.198-1.754-3.064-1.992-3.738-2.022-1.583-.159-3.091 1.054-3.899 1.054-.805 0-2.043-.984-3.357-.957-1.706.026-3.278.992-4.152 2.513-1.776 3.08-.454 7.641 1.276 10.138.84 1.217 1.838 2.585 3.15 2.532 1.26-.054 1.742-.818 3.266-.818 1.516 0 1.956.818 3.284.793 1.366-.026 2.225-1.242 3.056-2.453 1.037-1.516 1.463-2.986 1.485-3.064-.033-.014-2.864-1.1-2.883-4.322zM14.53 4.887c.692-.84 1.157-2.007 1.03-3.174-1.006.04-2.224.668-2.936 1.5-.568.66-1.127 1.848-.98 3.003 1.12.086 2.193-.487 2.886-1.329z" /></Svg> );
const FacebookLogoSvg = () => ( <Svg width={24} height={24} viewBox="0 0 24 24"><Path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /><Path fill="#FFFFFF" d="M16.671 15.542l.532-3.469h-3.328V9.82c0-.949.465-1.874 1.956-1.874h1.514V5.003s-1.374-.235-2.686-.235c-2.741 0-4.533 1.662-4.533 4.669v2.64H7.078v3.469h3.047v8.385a12.09 12.09 0 003.875 0v-8.385h2.671z" /></Svg> );
const TiktokLogoSvg = ({ isDark }: { isDark: boolean }) => ( <Svg width={24} height={24} viewBox="0 0 24 24"><Path fill={isDark ? "#FFFFFF" : "#000000"} d="M19.589 6.686a4.793 4.793 0 0 1-3.97-1.535 4.78 4.78 0 0 1-1.148-3.136h-3.8v14.156a3.336 3.336 0 0 1-3.336 3.336 3.336 3.336 0 0 1-3.336-3.336 3.336 3.336 0 0 1 3.336-3.336 3.3 3.3 0 0 1 1.488.359v-3.924a7.126 7.126 0 0 0-1.488-.161 7.18 7.18 0 0 0-7.18 7.18 7.18 7.18 0 0 0 7.18 7.18 7.18 7.18 0 0 0 7.18-7.18V9.457a8.625 8.625 0 0 0 5.074 1.656V7.276a4.743 4.743 0 0 1-5.074-.59z"/></Svg> );

const MiniThemeIcon = ({ mode, isDarkApp }: { mode: string; isDarkApp: boolean }) => {
  return <Ionicons name={mode === 'system' ? "phone-portrait" : (isDarkApp ? "moon" : "sunny")} size={18} color={isDarkApp ? "#FFF" : "#111827"} />;
};

const SocialLoadingOverlay = ({ state, isDark, onManualCancel }: any) => {
  const { visible, provider, status } = state;
  const overlayOpacity = useSharedValue(0);
  const spinValue = useSharedValue(0);
  const iconScale = useSharedValue(1);

  useEffect(() => {
    if (visible) {
      overlayOpacity.value = withTiming(1, { duration: 300 });
      spinValue.value = withRepeat(withTiming(360, { duration: 2000, easing: Easing.linear }), -1, false);
      iconScale.value = withRepeat(withSequence(withTiming(1.1, { duration: 500 }), withTiming(1, { duration: 500 })), -1, true);
    } else {
      overlayOpacity.value = withTiming(0, { duration: 300 });
      spinValue.value = 0;
    }
  }, [visible]);

  const animatedOverlay = useAnimatedStyle(() => ({ opacity: overlayOpacity.value, zIndex: visible ? 9999 : -1 }));
  const spinStyle = useAnimatedStyle(() => ({ transform: [{ rotateZ: `${spinValue.value}deg` }] }));
  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: iconScale.value }] }));

  if (!visible) return null;

  return (
    <Animated.View style={[StyleSheet.absoluteFillObject, styles.socialOverlayBg, animatedOverlay]}>
      <View style={[styles.socialSolidBox, { backgroundColor: isDark ? '#1F2937' : '#FFFFFF' }]}>
        {(status !== 'success' && status !== 'cancelled') && (
          <TouchableOpacity style={styles.cancelTopBtn} onPress={onManualCancel}>
            <Ionicons name="close-circle" size={28} color={isDark ? '#4B5563' : '#9CA3AF'} />
          </TouchableOpacity>
        )}
        
        {(status === 'connecting' || status === 'waiting' || status === 'signing_in' || status === 'signing_up') && (
          <Animated.View style={[styles.socialIconContainer, pulseStyle]}>
            <Animated.View style={[styles.socialSpinRing, spinStyle, { borderTopColor: provider === 'google' ? '#4285F4' : provider === 'facebook' ? '#1877F2' : provider === 'tiktok' ? '#FE2C55' : (isDark ? '#FFF' : '#000') }]} />
            {provider === 'google' && <GoogleLogoSvg />}
            {provider === 'apple' && <AppleLogoSvg isDark={isDark} />}
            {provider === 'facebook' && <FacebookLogoSvg />}
            {provider === 'tiktok' && <TiktokLogoSvg isDark={isDark} />}
          </Animated.View>
        )}

        {status === 'success' && (
          <Animated.View entering={FadeInDown} style={[styles.socialIconContainer, { backgroundColor: '#10B981' }]}>
             <Ionicons name="checkmark" size={44} color="#FFF" />
          </Animated.View>
        )}

        {status === 'cancelled' && (
          <Animated.View entering={FadeInDown} style={[styles.socialIconContainer, { backgroundColor: '#EF4444' }]}>
             <Ionicons name="close" size={44} color="#FFF" />
          </Animated.View>
        )}

        <Text style={[styles.socialStatusText, { color: isDark ? '#F9FAFB' : '#111827' }]}>
          {status === 'connecting' && "Connecting..."}
          {status === 'waiting' && "Waiting for response..."}
          {status === 'signing_in' && "Signing in..."}
          {status === 'signing_up' && "Creating account..."}
          {status === 'success' && "Redirecting..."}
          {status === 'cancelled' && "User Cancelled"}
        </Text>
      </View>
    </Animated.View>
  );
};

const AnimatedOTPBox = ({ index, digit, colorState, shakeState, mergeState, centerState, morphState, tickOpacity, onTextChange, onKeyPress, setRef, currentFlow, textClr, subTextClr, showPassword, setShowPassword, newPassword, setNewPassword }: any) => {
  const isLast = index === OTP_LENGTH - 1;

  const animStyle = useAnimatedStyle(() => {
    const bg = interpolateColor(colorState.value, [0, 1, 2], ['rgba(156, 163, 175, 0.1)', 'rgba(16, 185, 129, 0.2)', 'rgba(239, 68, 68, 0.2)']);
    const border = interpolateColor(colorState.value, [0, 1, 2], ['rgba(156, 163, 175, 0.3)', '#10B981', '#EF4444']);
    
    const mergeDistance = (OTP_LENGTH - 1 - index) * (OTP_BOX_WIDTH + OTP_GAP);
    const translateX = interpolate(mergeState.value, [0, 1], [0, mergeDistance]) + shakeState.value;
    
    const centerOffset = -((OTP_LENGTH - 1) / 2) * (OTP_BOX_WIDTH + OTP_GAP);
    const finalTranslateX = isLast ? interpolate(centerState.value, [0, 1], [translateX, centerOffset]) : translateX;

    const morphWidth = isLast ? interpolate(morphState.value, [0, 1], [OTP_BOX_WIDTH, width - 48]) : OTP_BOX_WIDTH;
    const morphHeight = isLast ? interpolate(morphState.value, [0, 1], [55, 60]) : 55;
    const morphRadius = isLast ? interpolate(morphState.value, [0, 1], [12, 16]) : 12;
    const morphTranslateY = isLast ? interpolate(morphState.value, [0, 1], [0, 20]) : 0;
    const morphOpacity = !isLast ? interpolate(centerState.value, [0, 0.5], [1, 0]) : 1; 

    return {
      backgroundColor: bg, borderColor: border,
      transform: [{ translateX: finalTranslateX }, { translateY: morphTranslateY }],
      width: morphWidth, height: morphHeight, borderRadius: morphRadius, opacity: morphOpacity,
      zIndex: isLast ? 10 : 1
    };
  });

  return (
    <Animated.View style={[styles.liquidBox, animStyle, isLast && { position: 'relative' }]}>
      <Animated.View style={[StyleSheet.absoluteFillObject, { justifyContent: 'center', alignItems: 'center' }, useAnimatedStyle(() => ({ opacity: interpolate(tickOpacity.value, [0, 1], [1, 0]) }))]}>
        <TextInput
          ref={setRef}
          style={[styles.otpInputText, { color: textClr }]}
          keyboardType="number-pad" maxLength={OTP_LENGTH}
          value={digit} onChangeText={(text) => onTextChange(text, index)}
          onKeyPress={(e) => onKeyPress(e, index)} textContentType="oneTimeCode"
        />
      </Animated.View>

      {isLast && (
        <Animated.View style={[StyleSheet.absoluteFillObject, { justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }, useAnimatedStyle(() => ({ opacity: tickOpacity.value }))]}>
          <Animated.View style={useAnimatedStyle(() => ({ opacity: interpolate(morphState.value, [0, 0.5], [1, 0]) }))}>
            <Ionicons name="checkmark-circle" size={36} color="#10B981" />
          </Animated.View>

          <Animated.View style={[StyleSheet.absoluteFillObject, { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 }, useAnimatedStyle(() => ({ opacity: morphState.value }))]} pointerEvents={currentFlow === 'new_password' ? 'auto' : 'none'}>
              <Ionicons name="lock-closed-outline" size={18} color={subTextClr} style={{ marginRight: 12 }} />
              <TextInput 
                style={{ flex: 1, fontSize: 16, color: textClr }} 
                placeholder="Enter New Password" placeholderTextColor={subTextClr} 
                value={newPassword} onChangeText={setNewPassword} secureTextEntry={!showPassword}
                autoCapitalize="none" autoCorrect={false}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 5 }}>
                <Ionicons name={showPassword ? "eye" : "eye-off"} size={20} color={subTextClr} />
              </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      )}
    </Animated.View>
  );
};

// ======================== MAIN SCREEN ========================
export default function AuthScreen() {
  const router = useRouter();
  const { isLoaded: isClerkLoaded, isSignedIn } = useAuth();   // ← Persistence + Auto redirect

  // Agar already logged in hai to direct home bhej do
  useEffect(() => {
    if (isClerkLoaded && isSignedIn) {
      router.replace('/home');
    }
  }, [isClerkLoaded, isSignedIn]);

  const { themeMode, setThemeMode, isDark } = useTheme();
  const [isThemeModalVisible, setIsThemeModalVisible] = useState(false);
  
  const [currentFlow, setCurrentFlow] = useState<'auth' | 'forgot_email' | 'otp' | 'new_password'>('auth');
  const [isLogin, setIsLogin] = useState(true);
  
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(true); 
  const [isLoading, setIsLoading] = useState(false);
  
  const [socialState, setSocialState] = useState({ visible: false, provider: null as string | null, status: 'idle' });

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState<'error' | 'success' | 'info'>('error');

  const showAlert = (title: string, message: string, type: 'error' | 'success' | 'info' = 'error') => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertType(type);
    setAlertVisible(true);
  };

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const inputsRef = useRef<TextInput[]>([]);

  const { isLoaded: isSignUpLoaded, signUp, setActive: setSignUpActive } = useSignUp();
  const { isLoaded: isSignInLoaded, signIn, setActive: setSignInActive } = useSignIn();

  const { startOAuthFlow: startGoogleOAuth } = useOAuth({ strategy: "oauth_google" });
  const { startOAuthFlow: startFacebookOAuth } = useOAuth({ strategy: "oauth_facebook" });
  const { startOAuthFlow: startAppleOAuth } = useOAuth({ strategy: "oauth_apple" });
  const { startOAuthFlow: startTiktokOAuth } = useOAuth({ strategy: "oauth_tiktok" });

  const colorStates = Array(OTP_LENGTH).fill(0).map(() => useSharedValue(0)); 
  const shakeStates = Array(OTP_LENGTH).fill(0).map(() => useSharedValue(0));
  const mergeState = useSharedValue(0); 
  const centerState = useSharedValue(0); 
  const morphState = useSharedValue(0);
  const tickOpacity = useSharedValue(0);

  const resetOtpAnimations = () => {
    setOtp(Array(OTP_LENGTH).fill(''));
    colorStates.forEach(sv => sv.value = 0);
    shakeStates.forEach(sv => sv.value = 0);
    mergeState.value = 0;
    centerState.value = 0;
    morphState.value = 0;
    tickOpacity.value = 0;
  };

  const handleTabChange = (wantsLogin: boolean) => {
    if (isLogin === wantsLogin) return;
    setIsLogin(wantsLogin);
  };

  const handleAuthSubmit = async () => {
    if (!emailAddress || (!isLogin && !firstName) || !password) {
      showAlert("Missing Fields", "Sari fields bharein.", 'info');
      return;
    }
    setIsLoading(true);
    try {
      if (isLogin) {
        if (!isSignInLoaded) return;
        const result = await signIn.create({ identifier: emailAddress.trim(), password: password.trim() });
        if (result.status === 'complete') {
          await setSignInActive({ session: result.createdSessionId });
          router.replace('/home');
        } else {
          showAlert("Login Failed", `Status: ${result.status}`, 'error');
        }
      } else {
        if (!isSignUpLoaded) return;
        await signUp.create({ firstName: firstName.trim(), lastName: lastName.trim(), emailAddress: emailAddress.trim(), password: password.trim() });
        await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
        resetOtpAnimations();
        setCurrentFlow('otp');
      }
    } catch (err: any) { 
      showAlert("Auth Error", err.errors?.[0]?.message || "Invalid Email or Password", 'error'); 
    } finally { setIsLoading(false); }
  };

  const handleForgotPassword = async () => {
    if (!emailAddress) {
      showAlert("Missing Email", "Pehle email enter karein.", 'info');
      return;
    }
    setIsLoading(true);
    try {
      await signIn.create({ strategy: "reset_password_email_code", identifier: emailAddress.trim() });
      resetOtpAnimations();
      setCurrentFlow('otp');
    } catch (err: any) { 
      showAlert("OTP Error", err.errors?.[0]?.longMessage || "Error", 'error'); 
    } finally { setIsLoading(false); }
  };

  const executeSocialLogin = async (providerName: string) => {
    setSocialState({ visible: true, provider: providerName, status: 'connecting' });
    setTimeout(() => setSocialState(p => p.status === 'connecting' ? { ...p, status: 'waiting' } : p), 1000);

    try {
      const oAuthMap: any = { google: startGoogleOAuth, facebook: startFacebookOAuth, apple: startAppleOAuth, tiktok: startTiktokOAuth };
      const oAuthFlow = oAuthMap[providerName];

      const redirectUrl = Linking.createURL('/home');
      const { createdSessionId, setActive, signUp: sUp } = await oAuthFlow({ redirectUrl });

      if (createdSessionId && setActive) {
        setSocialState(p => ({ ...p, status: sUp?.status === 'complete' ? 'signing_up' : 'signing_in' }));
        await setActive({ session: createdSessionId });
        setSocialState(p => ({ ...p, status: 'success' }));
        setTimeout(() => {
          setSocialState({ visible: false, provider: null, status: 'idle' });
          router.replace('/home');
        }, 1800);
      } else {
        throw new Error('No session created');
      }
    } catch (err: any) {
      console.error("Social Login Error:", err);
      const isCancelled = err.message?.toLowerCase().includes('cancel') || err.code === 'CANCELLED';
      if (isCancelled) {
        setSocialState(p => ({ ...p, status: 'cancelled' }));
        setTimeout(() => setSocialState({ visible: false, provider: null, status: 'idle' }), 1500);
      } else {
        showAlert("Login Failed", err.errors?.[0]?.message || "Social login failed", 'error');
        setSocialState({ visible: false, provider: null, status: 'idle' });
      }
    }
  };

  const handleSocialManualCancel = () => {
    setSocialState(p => ({ ...p, status: 'cancelled' }));
    setTimeout(() => setSocialState({ visible: false, provider: null, status: 'idle' }), 1500);
  };

  const handleResendOTP = async () => {
    try {
      if (isLogin) await signIn.create({ strategy: "reset_password_email_code", identifier: emailAddress.trim() });
      else await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      showAlert("OTP Resent", "OTP dobara bhej diya gaya hai!", 'success');
    } catch {
      showAlert("Resend Error", "Kuch issue hai, baad me try karo", 'error');
    }
  };

  const executeOtpSuccessAnimation = () => {
    Keyboard.dismiss();
    colorStates.forEach((sv, i) => sv.value = withDelay(i * 150, withTiming(1, { duration: 300 })));
    setTimeout(() => mergeState.value = withTiming(1, { duration: 650, easing: Easing.out(Easing.exp) }), 1200);
    setTimeout(() => {
      centerState.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.back(1)) });
      tickOpacity.value = withTiming(1, { duration: 300 });
    }, 1800);

    setTimeout(() => {
      if (isLogin) {
        morphState.value = withTiming(1, { duration: 750, easing: Easing.out(Easing.exp) });
        setCurrentFlow('new_password');
      } else {
        router.replace('/home');
      }
    }, 2800);
  };

  const executeOtpErrorAnimation = () => {
    colorStates.forEach((sv, i) => {
      sv.value = withDelay(i * 100, withTiming(2, { duration: 200 }));
      shakeStates[i].value = withDelay(i * 100, withSequence(
        withTiming(12, { duration: 50 }), withTiming(-12, { duration: 50 }),
        withTiming(12, { duration: 50 }), withTiming(0, { duration: 50 })
      ));
    });
    setTimeout(() => {
      colorStates.forEach(sv => sv.value = withTiming(0));
      setOtp(Array(OTP_LENGTH).fill(''));
      inputsRef.current[0]?.focus();
    }, 1800);
  };

  const verifyOTP = async (code: string) => {
    if (code.length !== OTP_LENGTH || isLoading) return;
    setIsLoading(true);
    Keyboard.dismiss();

    try {
      if (isLogin) {
        const result = await signIn.attemptFirstFactorVerification({ strategy: "reset_password_email_code", code });
        if (result.status === 'needs_new_password') executeOtpSuccessAnimation();
      } else {
        const result = await signUp.attemptEmailAddressVerification({ code });
        if (result.status === 'complete') {
          await setSignUpActive({ session: result.createdSessionId });
          executeOtpSuccessAnimation();
        }
      }
    } catch (err: any) {
      executeOtpErrorAnimation();
      showAlert("Invalid OTP", err.errors?.[0]?.message || "OTP galat hai", 'error');
    } finally { setIsLoading(false); }
  };

  const handleOtpChange = (text: string, index: number) => {
    const numericText = text.replace(/[^0-9]/g, '');
    if (numericText.length === OTP_LENGTH) {
      const pasted = numericText.split('');
      setOtp(pasted);
      inputsRef.current[OTP_LENGTH - 1]?.focus();
      verifyOTP(numericText);
      return;
    }

    const singleChar = numericText.slice(-1);
    const newOtp = [...otp];
    newOtp[index] = singleChar;
    setOtp(newOtp);

    if (singleChar !== '') {
      if (index < OTP_LENGTH - 1) inputsRef.current[index + 1]?.focus();
      else if (index === OTP_LENGTH - 1) verifyOTP(newOtp.join(''));
    }
  };

  const handleOtpKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && index > 0 && otp[index] === '') {
      inputsRef.current[index - 1]?.focus();
      const newOtp = [...otp];
      newOtp[index - 1] = '';
      setOtp(newOtp);
    }
  };

  const handleSetNewPassword = async () => {
    if (!newPassword) {
      showAlert("Missing Password", "New password enter karein.", 'info');
      return;
    }
    setIsLoading(true);
    try {
      const result = await signIn.resetPassword({ password: newPassword.trim() });
      if (result.status === 'complete') {
        await setSignInActive({ session: result.createdSessionId });
        router.replace('/home');
      }
    } catch (err: any) {
      showAlert("Password Error", err.errors?.[0]?.message || "Error setting password", 'error');
    } finally { setIsLoading(false); }
  };

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_, gs) => gs.moveX < 30 && gs.dx > 15,
    onPanResponderRelease: (_, gs) => { if (gs.dx > 50) router.replace({ pathname: '/', params: { step: 3 } }); },
  }), []);

  const inputGlassStyle = { backgroundColor: isDark ? 'rgba(31, 41, 55, 0.4)' : 'rgba(255, 255, 255, 0.6)', borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)', borderWidth: 1 };
  const textClr = isDark ? '#FFF' : '#111827';
  const subTextClr = isDark ? '#9CA3AF' : '#6B7280';

  if (!isClerkLoaded) {
    return (
      <View style={[styles.container, { backgroundColor: isDark ? '#0F172A' : '#F9FAFB', justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={BRAND_ORANGE} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0F172A' : '#F9FAFB' }]} {...panResponder.panHandlers}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      <Animated.View entering={SlideInDown.duration(600)} style={styles.cornerHeader}>
        <TouchableOpacity onPress={() => currentFlow !== 'auth' ? setCurrentFlow('auth') : router.replace({ pathname: '/', params: { step: 3 } })} style={[styles.glassPill, styles.iconBtn, inputGlassStyle]}>
           <Ionicons name="chevron-back" size={20} color={textClr} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setIsThemeModalVisible(true)} style={[styles.glassPill, styles.iconBtn, inputGlassStyle]}>
          <MiniThemeIcon mode={themeMode} isDarkApp={isDark} />
        </TouchableOpacity>
      </Animated.View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          
          <Animated.View entering={FadeInDown.duration(800)} style={styles.logoContainer}>
            <Image source={require('../assets/logo.png')} style={styles.logoImage} resizeMode="contain" />
            <Text style={[styles.title, { color: textClr }]}>
              {currentFlow === 'auth' ? (isLogin ? 'Welcome Back' : 'Create Account') : 
               currentFlow === 'forgot_email' ? 'Forgot Password' : 
               currentFlow === 'otp' ? 'Enter Code' : 'Set New Password'}
            </Text>
            <Text style={[styles.subtitle, { color: subTextClr }]}>
              {currentFlow === 'auth' ? (isLogin ? 'Login to continue' : 'Sign up to get started') : 
               currentFlow === 'forgot_email' ? 'Enter your email to receive an OTP' : 
               currentFlow === 'otp' ? 'We sent a 6-digit code to your email' : 'Create a strong new password'}
            </Text>
          </Animated.View>

          {currentFlow === 'auth' && (
            <Animated.View entering={FadeInUp} style={styles.formContainer}>
              <View style={[styles.tabContainer, inputGlassStyle, { borderRadius: 14, padding: 5, marginBottom: 25 }]}>
                <View style={[StyleSheet.absoluteFillObject, { backgroundColor: isLogin ? BRAND_ORANGE : 'transparent', right: '50%', borderRadius: 10, margin: 5, opacity: 0.1 }]} />
                <View style={[StyleSheet.absoluteFillObject, { backgroundColor: !isLogin ? BRAND_ORANGE : 'transparent', left: '50%', borderRadius: 10, margin: 5, opacity: 0.1 }]} />
                <TouchableOpacity style={styles.tabBtn} onPress={() => handleTabChange(true)}>
                  <Text style={[styles.tabText, { color: isLogin ? BRAND_ORANGE : subTextClr, fontWeight: isLogin ? '700' : '500' }]}>Login</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabBtn} onPress={() => handleTabChange(false)}>
                  <Text style={[styles.tabText, { color: !isLogin ? BRAND_ORANGE : subTextClr, fontWeight: !isLogin ? '700' : '500' }]}>Sign Up</Text>
                </TouchableOpacity>
              </View>

              {!isLogin && (
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
                  <View style={[styles.inputWrapper, inputGlassStyle, { flex: 1 }]}>
                    <Ionicons name="person-outline" size={18} color={subTextClr} style={styles.inputIcon} />
                    <TextInput style={[styles.input, { color: textClr }]} placeholder="First Name" placeholderTextColor={subTextClr} value={firstName} onChangeText={setFirstName} />
                  </View>
                  <View style={{ width: 12 }} />
                  <View style={[styles.inputWrapper, inputGlassStyle, { flex: 1 }]}>
                    <Ionicons name="person-outline" size={18} color={subTextClr} style={styles.inputIcon} />
                    <TextInput style={[styles.input, { color: textClr }]} placeholder="Last Name" placeholderTextColor={subTextClr} value={lastName} onChangeText={setLastName} />
                  </View>
                </View>
              )}

              <View style={[styles.inputWrapper, inputGlassStyle, { marginBottom: 16 }]}>
                <Ionicons name="mail-outline" size={18} color={subTextClr} style={styles.inputIcon} />
                <TextInput style={[styles.input, { color: textClr }]} placeholder="Email Address" placeholderTextColor={subTextClr} value={emailAddress} onChangeText={setEmailAddress} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" />
              </View>
              
              <View style={[styles.inputWrapper, inputGlassStyle, { marginBottom: isLogin ? 12 : 24 }]}>
                <Ionicons name="lock-closed-outline" size={18} color={subTextClr} style={styles.inputIcon} />
                <TextInput style={[styles.input, { color: textClr }]} placeholder="Password" placeholderTextColor={subTextClr} value={password} onChangeText={setPassword} secureTextEntry={!showPassword} autoCapitalize="none" autoCorrect={false} />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 5 }}>
                  <Ionicons name={showPassword ? "eye" : "eye-off"} size={20} color={subTextClr} />
                </TouchableOpacity>
              </View>
              
              {isLogin && (
                <TouchableOpacity onPress={() => setCurrentFlow('forgot_email')} style={{ alignSelf: 'flex-end', marginBottom: 24 }}>
                  <Text style={{ color: BRAND_ORANGE, fontWeight: '600', fontSize: 14 }}>Forgot Password?</Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity style={styles.primaryBtn} onPress={handleAuthSubmit} disabled={isLoading}>
                {isLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryBtnText}>{isLogin ? "Login" : "Sign Up"}</Text>}
              </TouchableOpacity>

              <View style={styles.dividerRow}>
                <View style={[styles.dividerLine, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]} />
                <Text style={[styles.dividerText, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>Or continue with</Text>
                <View style={[styles.dividerLine, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]} />
              </View>

              <View style={[styles.socialBubble, inputGlassStyle]}>
                <TouchableOpacity style={styles.socialIconWrap} onPress={() => executeSocialLogin('google')}>
                  <GoogleLogoSvg />
                </TouchableOpacity>
                <View style={[styles.vertDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]} />
                <TouchableOpacity style={styles.socialIconWrap} onPress={() => executeSocialLogin('apple')}>
                  <AppleLogoSvg isDark={isDark} />
                </TouchableOpacity>
                <View style={[styles.vertDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]} />
                <TouchableOpacity style={styles.socialIconWrap} onPress={() => executeSocialLogin('facebook')}>
                  <FacebookLogoSvg />
                </TouchableOpacity>
                <View style={[styles.vertDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]} />
                <TouchableOpacity style={styles.socialIconWrap} onPress={() => executeSocialLogin('tiktok')}>
                  <TiktokLogoSvg isDark={isDark} />
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}

          {currentFlow === 'forgot_email' && (
            <Animated.View entering={FadeInUp} style={styles.formContainer}>
              <View style={[styles.inputWrapper, inputGlassStyle, { marginBottom: 24 }]}>
                <Ionicons name="mail-outline" size={18} color={subTextClr} style={styles.inputIcon} />
                <TextInput style={[styles.input, { color: textClr }]} placeholder="Registered Email" placeholderTextColor={subTextClr} value={emailAddress} onChangeText={setEmailAddress} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" />
              </View>
              <TouchableOpacity style={styles.primaryBtn} onPress={handleForgotPassword} disabled={isLoading}>
                {isLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryBtnText}>Get OTP</Text>}
              </TouchableOpacity>
            </Animated.View>
          )}

          {(currentFlow === 'otp' || currentFlow === 'new_password') && (
            <Animated.View entering={FadeInUp} style={styles.formContainer}>
              <View style={styles.otpRow}>
                {otp.map((digit, index) => (
                  <AnimatedOTPBox 
                    key={index} index={index} digit={digit}
                    colorState={colorStates[index]} shakeState={shakeStates[index]}
                    mergeState={mergeState} centerState={centerState} morphState={morphState} tickOpacity={tickOpacity}
                    onTextChange={handleOtpChange} onKeyPress={handleOtpKeyPress}
                    setRef={(ref: any) => inputsRef.current[index] = ref} currentFlow={currentFlow}
                    textClr={textClr} subTextClr={subTextClr} showPassword={showPassword} setShowPassword={setShowPassword}
                    newPassword={newPassword} setNewPassword={setNewPassword}
                  />
                ))}
              </View>

              {currentFlow === 'new_password' && (
                <Animated.View entering={FadeInUp.delay(300)} style={{ marginTop: 40 }}>
                  <TouchableOpacity style={styles.primaryBtn} onPress={handleSetNewPassword} disabled={isLoading}>
                    {isLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryBtnText}>Set New Password</Text>}
                  </TouchableOpacity>
                </Animated.View>
              )}

              {currentFlow === 'otp' && (
                <TouchableOpacity onPress={handleResendOTP} style={{ alignSelf: 'center', marginTop: 25 }}>
                  <Text style={{ color: BRAND_ORANGE, fontWeight: '600', fontSize: 14 }}>Resend Code</Text>
                </TouchableOpacity>
              )}
            </Animated.View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>

      <ThemeBottomSheet visible={isThemeModalVisible} onClose={() => setIsThemeModalVisible(false)} themeMode={themeMode} setThemeMode={setThemeMode} isDarkApp={isDark} />
      <SocialLoadingOverlay state={socialState} isDark={isDark} onManualCancel={handleSocialManualCancel} />
      
      <AlertSheet 
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        isDark={isDark}
        onClose={() => setAlertVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  cornerHeader: { position: 'absolute', top: Platform.OS === 'ios' ? 45 : 35, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 50 },
  glassPill: { borderRadius: 20 },
  iconBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40, paddingTop: 100 }, 
  logoContainer: { alignItems: 'center', marginBottom: 30 },
  logoImage: { width: 65, height: 65, marginBottom: 15, tintColor: BRAND_ORANGE },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 15, textAlign: 'center' },
  
  formContainer: { width: '100%' },
  tabContainer: { flexDirection: 'row', position: 'relative' },
  tabBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', zIndex: 10 },
  tabText: { fontSize: 15 },
  
  inputWrapper: { flexDirection: 'row', alignItems: 'center', height: 60, borderRadius: 16, paddingHorizontal: 16 },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16 },
  
  primaryBtn: { height: 60, width: '100%', backgroundColor: BRAND_ORANGE, borderRadius: 16, justifyContent: 'center', alignItems: 'center', elevation: 5, shadowColor: BRAND_ORANGE, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  primaryBtnText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 25 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { marginHorizontal: 16, fontSize: 14 },
  
  socialBubble: { flexDirection: 'row', borderRadius: 20, paddingVertical: 12, justifyContent: 'space-evenly', alignItems: 'center', borderWidth: 1 },
  socialIconWrap: { padding: 8 },
  vertDivider: { width: 1, height: 24 },

  otpRow: { flexDirection: 'row', justifyContent: 'center', gap: OTP_GAP, marginTop: 10, height: 60 },
  liquidBox: { width: OTP_BOX_WIDTH, height: 55, borderWidth: 1.5, borderRadius: 12 },
  otpInputText: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', width: '100%', height: '100%' },

  socialOverlayBg: { backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  socialSolidBox: { width: width * 0.8, minHeight: 240, padding: 30, borderRadius: 30, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  cancelTopBtn: { position: 'absolute', top: 16, right: 16, padding: 4, zIndex: 10 },
  socialIconContainer: { width: 88, height: 88, borderRadius: 44, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  socialSpinRing: { position: 'absolute', width: '100%', height: '100%', borderRadius: 44, borderWidth: 4, borderColor: 'transparent', borderTopColor: '#FFF' },
  socialStatusText: { fontSize: 18, fontWeight: '700', textAlign: 'center' }
});
