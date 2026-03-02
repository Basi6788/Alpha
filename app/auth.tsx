import React, { useEffect, useState, useRef } from 'react';
import { 
  View, Text, TouchableOpacity, Dimensions, StyleSheet, Platform, 
  ActivityIndicator, Image
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Animated, { 
  FadeInDown, FadeInUp, Easing, ZoomIn, FadeOut 
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from "expo-web-browser";
import { useRouter } from 'expo-router';

// 🚀 Kinde Auth Hook
import { useKindeAuth } from '@kinde/expo';
import { useTheme } from '../hooks/useTheme';

if (Platform.OS !== 'web') { WebBrowser.maybeCompleteAuthSession(); }

const { width } = Dimensions.get('window');
const BRAND_ORANGE = '#F97316'; 

export default function AuthScreen() {
  const router = useRouter();
  
  const { login, isAuthenticated, isLoading: isKindeLoading } = useKindeAuth();
  const { isDark } = useTheme();

  // 🌟 Advanced Auth States
  const [authStatus, setAuthStatus] = useState<'idle' | 'processing' | 'success' | 'failed'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  
  // Ref to track actual authentication without causing infinite re-renders
  const isAuthenticatedRef = useRef(false);

  // 🟢 SUCCESS FLOW: Agar login successful ho jaye
  useEffect(() => {
    isAuthenticatedRef.current = isAuthenticated;
    if (isAuthenticated) {
      setAuthStatus('success');
      setStatusMessage('Login Successful! Redirecting...');
      
      // 1.5 seconds ki animation delay taake user ko maza aaye
      setTimeout(() => {
        router.replace('/home');
      }, 1500); 
    }
  }, [isAuthenticated]);

  // 🚀 ACTION TRIGGER FLOW
  const handleAuthSubmit = async () => {
    setAuthStatus('processing');
    setStatusMessage('Waiting for response...');

    try {
      await login(); 

      // Jab browser close ho, toh hum 1 sec wait karte hain Kinde ki API ka.
      // Agar token nahi aaya (false), iska matlab user ne khud browser band kar diya (Cancel)
      setTimeout(() => {
        if (!isAuthenticatedRef.current) {
          setAuthStatus('failed');
          setStatusMessage('Failed to login. User cancelled or there is a problem.');
          
          // 3.5 sec baad error hata kar wapas button le aao
          setTimeout(() => setAuthStatus('idle'), 3500); 
        }
      }, 1000);

    } catch (err: any) { 
      console.log("Auth Error:", err);
      setAuthStatus('failed');
      setStatusMessage('Failed to login. User cancelled or there is a problem.');
      setTimeout(() => setAuthStatus('idle'), 3500); 
    }
  };

  const inputGlassStyle = { 
    backgroundColor: isDark ? 'rgba(31, 41, 55, 0.4)' : 'rgba(255, 255, 255, 0.6)', 
    borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)', 
    borderWidth: 1 
  };
  const textClr = isDark ? '#FFF' : '#111827';
  const subTextClr = isDark ? '#9CA3AF' : '#6B7280';
  const bgColor = isDark ? '#0F172A' : '#F9FAFB';

  if (isKindeLoading) {
    return (
      <View style={[styles.container, { backgroundColor: bgColor, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={BRAND_ORANGE} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      {/* Header Back Button */}
      <Animated.View 
        entering={FadeInDown.duration(1200).easing(Easing.out(Easing.exp))} 
        style={styles.cornerHeader}
      >
        <TouchableOpacity onPress={() => router.replace({ pathname: '/', params: { step: 3 } })} style={[styles.glassPill, styles.iconBtn, inputGlassStyle]}>
           <Ionicons name="chevron-back" size={20} color={textClr} />
        </TouchableOpacity>
      </Animated.View>

      <View style={styles.centerContent}>
        
        {/* Logo and Welcome Text */}
        <Animated.View entering={FadeInDown.duration(1000)} style={styles.logoContainer}>
          <Image source={require('../assets/logo.png')} style={styles.logoImage} resizeMode="contain" />
          <Text style={[styles.title, { color: textClr }]}>
            Welcome to Zuno
          </Text>
          <Text style={[styles.subtitle, { color: subTextClr }]}>
            Your daily grocery, delivered fast.
          </Text>
        </Animated.View>

        {/* 🌟 Dynamic UI States Container */}
        <View style={styles.formContainer}>

          {/* 1. IDLE STATE (Normal Button) */}
          {authStatus === 'idle' && (
            <Animated.View entering={FadeInUp} exiting={FadeOut} style={{ width: '100%', alignItems: 'center' }}>
              <TouchableOpacity style={styles.primaryBtn} onPress={handleAuthSubmit}>
                <Text style={styles.primaryBtnText}>Login / Register</Text>
              </TouchableOpacity>
              <Text style={[styles.secureText, { color: subTextClr }]}>
                <Ionicons name="lock-closed" size={12} color={subTextClr} /> Securely powered by Kinde
              </Text>
            </Animated.View>
          )}

          {/* 2. PROCESSING STATE (Spinner + Text) */}
          {authStatus === 'processing' && (
            <Animated.View entering={ZoomIn} exiting={FadeOut} style={styles.statusBox}>
              <ActivityIndicator size={50} color={BRAND_ORANGE} />
              <Text style={[styles.statusText, { color: textClr, marginTop: 20 }]}>{statusMessage}</Text>
            </Animated.View>
          )}

          {/* 3. SUCCESS STATE (Green Tick) */}
          {authStatus === 'success' && (
            <Animated.View entering={ZoomIn} style={styles.statusBox}>
              <Ionicons name="checkmark-circle" size={70} color="#10B981" />
              <Text style={[styles.statusText, { color: '#10B981', fontWeight: '800' }]}>{statusMessage}</Text>
            </Animated.View>
          )}

          {/* 4. FAILED STATE (Red Cross) */}
          {authStatus === 'failed' && (
            <Animated.View entering={ZoomIn} exiting={FadeOut} style={styles.statusBox}>
              <Ionicons name="close-circle" size={70} color="#EF4444" />
              <Text style={[styles.statusText, { color: '#EF4444', fontWeight: '700' }]}>{statusMessage}</Text>
            </Animated.View>
          )}

        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  cornerHeader: { position: 'absolute', top: Platform.OS === 'ios' ? 45 : 35, left: 20, zIndex: 50 },
  glassPill: { borderRadius: 20 },
  iconBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  
  centerContent: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  
  logoContainer: { alignItems: 'center', marginBottom: 50 },
  logoImage: { width: 100, height: 100, marginBottom: 25, tintColor: BRAND_ORANGE },
  title: { fontSize: 32, fontWeight: '900', marginBottom: 10, textAlign: 'center' },
  subtitle: { fontSize: 16, textAlign: 'center' },
  
  formContainer: { width: '100%', alignItems: 'center', minHeight: 120, justifyContent: 'center' },
  
  primaryBtn: { height: 60, width: '100%', backgroundColor: BRAND_ORANGE, borderRadius: 16, justifyContent: 'center', alignItems: 'center', elevation: 5, shadowColor: BRAND_ORANGE, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  primaryBtnText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  secureText: { marginTop: 20, fontSize: 13, fontWeight: '500' },

  statusBox: { alignItems: 'center', justifyContent: 'center', width: '100%' },
  statusText: { fontSize: 16, textAlign: 'center', marginTop: 15, paddingHorizontal: 20 }
});
