import React, { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  KeyboardAvoidingView, Platform, Pressable, ActivityIndicator 
} from 'react-native';
import Animated, { 
  useSharedValue, useAnimatedStyle, withSpring, withTiming 
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { LinearGradient } from 'expo-linear-gradient';

export default function ForgotPasswordSheet({ isVisible, onClose }) {
  const { isDark } = useTheme();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Animation logic
  const translateY = useSharedValue(500);

  useEffect(() => {
    if (isVisible) {
      translateY.value = withSpring(0, { damping: 15 });
    } else {
      translateY.value = withTiming(500, { duration: 300 });
    }
  }, [isVisible]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handleReset = () => {
    if (!email) return alert("Please enter your email");
    setIsLoading(true);
    // Yahan apni Clerk ya backend ki logic lagayen
    setTimeout(() => {
      setIsLoading(false);
      alert("Reset link sent to your email!");
      onClose();
    }, 1500);
  };

  if (!isVisible) return null;

  const textColor = isDark ? '#F9FAFB' : '#111827';
  const subTextColor = isDark ? '#9CA3AF' : '#6B7280';
  const sheetBg = isDark ? '#1F2937' : '#FFFFFF';

  return (
    <View style={styles.overlay}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.avoidingView}>
        <Animated.View style={[styles.sheet, { backgroundColor: sheetBg }, animatedStyle]}>
          <View style={styles.dragHandle} />
          
          <Ionicons name="lock-closed-outline" size={40} color="#F97316" style={{ alignSelf: 'center', marginBottom: 10 }} />
          <Text style={[styles.title, { color: textColor }]}>Reset Password</Text>
          <Text style={[styles.subtitle, { color: subTextColor }]}>Enter your email address to receive a password reset link.</Text>

          <View style={[styles.inputWrapper, { borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5E7EB', backgroundColor: isDark ? 'rgba(17,24,39,0.5)' : '#F9FAFB' }]}>
            <Ionicons name="mail-outline" size={18} color={subTextColor} style={styles.inputIcon} />
            <TextInput 
              style={[styles.input, { color: textColor }]} 
              placeholder="Enter your email" 
              placeholderTextColor={subTextColor}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <TouchableOpacity onPress={handleReset} disabled={isLoading} style={{ marginTop: 10 }}>
            <LinearGradient colors={['#F97316', '#EA580C']} style={styles.btn}>
              {isLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnText}>Send Reset Link</Text>}
            </LinearGradient>
          </TouchableOpacity>

        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'flex-end', zIndex: 9999 },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)' },
  avoidingView: { justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  dragHandle: { width: 40, height: 4, backgroundColor: '#D1D5DB', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 14, textAlign: 'center', marginBottom: 24, paddingHorizontal: 10 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, height: 54, paddingHorizontal: 14, marginBottom: 20 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 16 },
  btn: { height: 54, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});

