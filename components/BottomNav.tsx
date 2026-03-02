import React, { useState } from 'react';
import { 
  View, 
  Text,
  TouchableOpacity, 
  StyleSheet, 
  Dimensions,
  Platform
} from 'react-native';
import Animated, { 
  FadeIn, 
  Easing
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../hooks/useTheme'; 
import { useCart } from '../context/CartContext'; // 🛒 Cart context import kiya

const { width } = Dimensions.get('window');

export default function BottomNav() {
  const router = useRouter();
  const { isDark } = useTheme();
  const { items } = useCart(); // Cart ke items fetch kiye
  
  // Cart mein total kitni items hain (sirf unique nahi, balkay unki quantity bhi ginni hai)
  const cartItemCount = items.reduce((total, item) => total + item.quantity, 0);

  // State for active tab
  const [activeTab, setActiveTab] = useState('Home');

  // Colors based on theme (Glassmorphism look ke liye)
  const navBg = isDark ? 'rgba(28, 28, 30, 0.85)' : 'rgba(255, 255, 255, 0.9)';
  const activeIconColor = isDark ? '#000000' : '#FFFFFF'; // Active tab ke andar icon ka color
  const inactiveIconColor = isDark ? '#8E8E93' : '#A1A1AA'; // Inactive icons
  const activePillBg = isDark ? '#FFFFFF' : '#000000'; // Active tab ka background
  const iconColor = isDark ? '#FFFFFF' : '#000000'; // Cart jaisi single items ke liye

  // Image ke mutabiq tabs set kar diye
  const tabs = [
    { id: 'Home', icon: 'home' },
    { id: 'Search', icon: 'search' },
    { id: 'Favorites', icon: 'heart' }, 
    { id: 'Notifications', icon: 'bell' },
  ];

  return (
    <View style={styles.absoluteContainer}>
      <View style={styles.rowContainer}>
        
        {/* Main Navigation Pill */}
        <Animated.View style={[styles.mainNavContainer, { backgroundColor: navBg }]}>
          <View style={styles.tabsRow}>
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;

              return (
                <TouchableOpacity
                  key={tab.id}
                  activeOpacity={0.8}
                  onPress={() => setActiveTab(tab.id)}
                  style={styles.tabButton}
                >
                  <Animated.View
                    style={[
                      styles.activeBackground,
                      { backgroundColor: isActive ? activePillBg : 'transparent' },
                    ]}
                  >
                    <Feather 
                      name={tab.icon as any} 
                      size={22} 
                      color={isActive ? activeIconColor : inactiveIconColor} 
                    />
                    {isActive && (
                      <Animated.Text 
                        entering={FadeIn.duration(300).easing(Easing.out(Easing.ease))}
                        style={[styles.tabText, { color: activeIconColor }]}
                      >
                        {tab.id}
                      </Animated.Text>
                    )}
                  </Animated.View>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>

        {/* Separated Cart Button */}
        <TouchableOpacity 
          activeOpacity={0.8}
          onPress={() => router.push('/cart')}
          style={[styles.cartButton, { backgroundColor: navBg }]}
        >
          <Feather name="shopping-cart" size={24} color={iconColor} />
          
          {/* Cart Badge - Sirf tab dikhega jab cart mein kuch hoga */}
          {cartItemCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {cartItemCount > 99 ? '99+' : cartItemCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  absoluteContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 30 : 20, 
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: 15, // Nav bar aur cart ke darmiyan fasla
  },
  mainNavContainer: {
    flex: 1, // Bachi hui saari jagah le lega
    height: 70,
    borderRadius: 35, 
    justifyContent: 'center',
    paddingHorizontal: 8,
    // Glass shadow effect
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  tabsRow: {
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
    borderRadius: 25, 
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  cartButton: {
    width: 70,
    height: 70,
    borderRadius: 35, // Mukammal gol
    justifyContent: 'center',
    alignItems: 'center',
    // Glass shadow effect
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  badge: {
    position: 'absolute',
    top: 15,
    right: 15,
    backgroundColor: '#FF3B30', // Red color for badge
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF', // Thoda sa border taake mix na ho
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  }
});
