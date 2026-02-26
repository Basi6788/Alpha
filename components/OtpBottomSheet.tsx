import React, { useState, useRef, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  KeyboardAvoidingView, Platform, Pressable, Keyboard 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme'; // Apne path ke hisaab se adjust karen

const OTP_LENGTH = 4;

export default function OtpBottomSheet({ isVisible, onClose, onVerify }) {
  const { isDark } = useTheme();
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('normal'); // Status: 'normal', 'error', 'success'
  const inputsRef = useRef([]);

  // Reset state jab modal open ho
  useEffect(() => {
    if (isVisible) {
      setOtp(Array(OTP_LENGTH).fill(''));
      setStatus('normal');
      setTimeout(() => inputsRef.current[0]?.focus(), 300);
    }
  }, [isVisible]);

  const handleTextChange = (text, index) => {
    // Handle Paste (agar lamba text paste ho jaye)
    if (text.length > 1) {
      const pasted = text.slice(0, OTP_LENGTH).split('');
      const newOtp = [...otp];
      pasted.forEach((char, i) => { newOtp[i] = char; });
      setOtp(newOtp);
      inputsRef.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
      return;
    }

    // Normal Typing
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    // Auto focus next
    if (text !== '' && index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    // Backspace auto-focus to previous input
    if (e.nativeEvent.key === 'Backspace' && index > 0 && otp[index] === '') {
      inputsRef.current[index - 1]?.focus();
      const newOtp = [...otp];
      newOtp[index - 1] = '';
      setOtp(newOtp);
    }
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length < OTP_LENGTH) return;
    
    setIsLoading(true);
    setStatus('normal');
    
    // Apni main file se result return karwayen (true ya false)
    const isSuccess = await onVerify(code); 
    setIsLoading(false);

    if (isSuccess) {
      setStatus('success');
      Keyboard.dismiss();
      setTimeout(() => { onClose(); }, 1500); // Success ke baad sheet close karen
    } else {
      setStatus('error');
      setTimeout(() => { setStatus('normal'); }, 2000); // 2 second baad error red border hata den
    }
  };

  const sheetStyle = {
    backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
    borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
  };

  const textColor = isDark ? '#F9FAFB' : '#111827';

  if (!isVisible) return null;

  return (
    <View style={styles.overlay}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.avoidingView}>
        <View style={[styles.sheet, sheetStyle]}>
          <View style={styles.dragHandle} />
          
          <Text style={[styles.title, { color: textColor }]}>Verification Code</Text>
          <Text style={styles.subtitle}>Enter the 4-digit code sent to your email</Text>

          <View style={styles.inputRow}>
            {/* Agar success hai toh green checkmark dikhayen, warna OTP inputs */}
            {status === 'success' ? (
              <View style={styles.successBadge}>
                <Ionicons name="checkmark" size={32} color="#FFF" />
              </View>
            ) : (
              otp.map((digit, index) => {
                // Error aane par border red ho jayega
                const borderColor = status === 'error' ? '#EF4444' : (isDark ? '#374151' : '#E5E7EB');
                
                return (
                  <View key={index} style={[styles.inputContainer, { borderColor }]}>
                    <TextInput
                      ref={ref => inputsRef.current[index] = ref}
                      style={[styles.input, { color: textColor }]}
                      keyboardType="number-pad"
                      maxLength={1}
                      value={digit}
                      onChangeText={(text) => handleTextChange(text, index)}
                      onKeyPress={(e) => handleKeyPress(e, index)}
                      editable={status !== 'success'}
                    />
                  </View>
                );
              })
            )}
          </View>

          <TouchableOpacity 
            style={[styles.continueBtn, isLoading && { opacity: 0.7 }]} 
            onPress={handleVerify}
            disabled={isLoading || status === 'success'}
          >
            <Text style={styles.continueBtnText}>
              {isLoading ? 'Verifying...' : (status === 'success' ? 'Verified!' : 'Continue')}
            </Text>
          </TouchableOpacity>

        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    zIndex: 1000,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  avoidingView: {
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    borderWidth: 1,
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#D1D5DB',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginBottom: 30,
    height: 60,
  },
  inputContainer: {
    width: 50,
    height: 60,
    borderWidth: 2,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  input: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    width: '100%',
    height: '100%',
  },
  successBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#10B981', 
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  continueBtn: {
    backgroundColor: '#F97316', 
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  continueBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  }
});

