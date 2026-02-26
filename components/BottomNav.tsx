import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  TextInput, 
  StyleSheet, 
  Dimensions,
  Keyboard
} from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  Easing, 
  withRepeat, 
  FadeInDown, 
  FadeOutDown,
  FadeIn,
  FadeOut
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme'; 

const { width } = Dimensions.get('window');

// === Animated Waves Component (For Mic Button) ===
const WaveIndicator = ({ delay, color }: { delay: number, color: string }) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.8);

  useEffect(() => {
    setTimeout(() => {
      scale.value = withRepeat(
        withTiming(2.5, { duration: 1500, easing: Easing.out(Easing.ease) }),
        -1,
        false
      );
      opacity.value = withRepeat(
        withTiming(0, { duration: 1500, easing: Easing.out(Easing.ease) }),
        -1,
        false
      );
    }, delay);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: color,
          zIndex: -1,
        },
        animatedStyle,
      ]}
    />
  );
};

// === Main Bottom Navigation Component ===
export default function BottomNav() {
  const { isDark } = useTheme();
  
  // States
  const [activeTab, setActiveTab] = useState('Home');
  const [isAiMode, setIsAiMode] = useState(false);
  const [promptText, setPromptText] = useState('');

  // Smooth Timing Configuration (No Spring!)
  const smoothConfig = { duration: 300, easing: Easing.bezier(0.25, 1, 0.5, 1) };

  // Colors based on exact replica needs
  const navBg = isDark ? '#1C1C1E' : '#FFFFFF';
  const iconColor = isDark ? '#FFFFFF' : '#000000';
  const inactiveIconColor = isDark ? '#8E8E93' : '#A1A1AA';
  const activePillBg = isDark ? '#333336' : '#F2F2F7';
  
  // AI Mode Colors
  const aiInputBg = isDark ? '#2C2C2E' : '#F4F4F5';
  const glassBg = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.05)';
  const glassBorder = isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)';
  const waveColor = isDark ? 'rgba(255, 107, 0, 0.4)' : 'rgba(255, 107, 0, 0.3)'; // Added your favorite orange tint for AI

  const tabs = [
    { id: 'Home', icon: 'home' },
    { id: 'Receipt', icon: 'file-text' },
    { id: 'Scan', icon: 'maximize' }, // Used maximize for scan bracket look
    { id: 'Card', icon: 'credit-card' },
    { id: 'Profile', icon: 'user' },
  ];

  // Helper to open AI mode
  const handleOpenAi = () => {
    setIsAiMode(true);
  };

  // Helper to close AI mode
  const handleCloseAi = () => {
    Keyboard.dismiss();
    setIsAiMode(false);
    setPromptText('');
  };

  return (
    <View style={styles.absoluteContainer}>
      <Animated.View style={[styles.navContainer, { backgroundColor: navBg }]}>
        
        {/* ================= STANDARD NAV MODE ================= */}
        {!isAiMode && (
          <Animated.View 
            entering={FadeIn.duration(300).easing(Easing.out(Easing.ease))} 
            exiting={FadeOut.duration(200).easing(Easing.out(Easing.ease))}
            style={styles.tabsRow}
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;

              return (
                <TouchableOpacity
                  key={tab.id}
                  activeOpacity={0.8}
                  onPress={() => setActiveTab(tab.id)}
                  // 🚀 LONG PRESS par AI mode check karne ke liye:
                  onLongPress={tab.id === 'Scan' ? handleOpenAi : undefined}
                  style={styles.tabButton}
                >
                  <Animated.View
                    style={[
                      styles.activeBackground,
                      { backgroundColor: isActive ? activePillBg : 'transparent' },
                      // Use reanimated for layout changes, but here simple conditional styling with timing in actual production
                    ]}
                  >
                    <Feather 
                      name={tab.icon as any} 
                      size={22} 
                      color={isActive ? iconColor : inactiveIconColor} 
                    />
                    {isActive && (
                      <Animated.Text 
                        entering={FadeIn.duration(300).easing(Easing.out(Easing.ease))}
                        style={[styles.tabText, { color: iconColor }]}
                      >
                        {tab.id}
                      </Animated.Text>
                    )}
                  </Animated.View>
                </TouchableOpacity>
              );
            })}
          </Animated.View>
        )}

        {/* ================= AI PROMPT MODE ================= */}
        {isAiMode && (
          <Animated.View 
            entering={FadeInDown.duration(400).easing(Easing.out(Easing.ease))} 
            exiting={FadeOutDown.duration(300).easing(Easing.out(Easing.ease))}
            style={styles.aiModeContainer}
          >
            {/* Cancel Button */}
            <TouchableOpacity onPress={handleCloseAi} style={styles.cancelButton}>
              <Feather name="x" size={22} color={iconColor} />
            </TouchableOpacity>

            {/* Glass Mic Button with Waves */}
            <View style={styles.micWrapper}>
              <WaveIndicator delay={0} color={waveColor} />
              <WaveIndicator delay={750} color={waveColor} />
              <TouchableOpacity 
                activeOpacity={0.8} 
                style={[
                  styles.glassMicButton, 
                  { backgroundColor: glassBg, borderColor: glassBorder }
                ]}
              >
                <Feather name="mic" size={20} color={isDark ? '#FFF' : '#FF6B00'} />
              </TouchableOpacity>
            </View>

            {/* Prompt Input Area */}
            <View style={[styles.inputWrapper, { backgroundColor: aiInputBg }]}>
              <TextInput
                style={[styles.inputField, { color: iconColor }]}
                placeholder="Hey A B, ask me anything..."
                placeholderTextColor={inactiveIconColor}
                value={promptText}
                onChangeText={setPromptText}
                autoFocus
              />
              <TouchableOpacity style={styles.sendBtn}>
                <Feather name="send" size={18} color={inactiveIconColor} />
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}

      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  absoluteContainer: {
    position: 'absolute',
    bottom: 30, // Thora sa opar float karega
    left: 20,
    right: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navContainer: {
    width: '100%',
    height: 70,
    borderRadius: 35, // Pill shape jaisa image me hai
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 10,
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
  },
  activeBackground: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 25, // Active tab ko pill shape
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },

  // === AI Mode Styles ===
  aiModeContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 12,
    paddingHorizontal: 5,
  },
  cancelButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micWrapper: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  glassMicButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    // Backdrop blur support real device pe 'expo-blur' se ati hai, 
    // lakin glass look simple translucent style se bhi pyara lagta hai.
  },
  inputWrapper: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  inputField: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    fontWeight: '500',
  },
  sendBtn: {
    paddingLeft: 10,
  },
});

