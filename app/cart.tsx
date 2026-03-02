import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  Platform,
  Dimensions
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import Animated, {
  FadeInDown,
  FadeInUp,
  SlideInRight,
  Layout,
  SlideOutRight,
  Easing
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';

import { useCart } from '../context/CartContext'; 
import { useTheme } from '../hooks/useTheme'; 
import { supabase } from '../lib/supabase'; 
import ProductCard from '../components/ProductCard'; 

const { height, width } = Dimensions.get('window');
const HEADER_HEIGHT = Platform.OS === 'ios' ? 120 : 100;

// 🐢 Ultra Smooth 2x Slow Easing
const smoothEasing = Easing.bezier(0.25, 1, 0.5, 1);

export default function CartScreen() {
  const router = useRouter();
  const { 
    items, 
    increaseQuantity, 
    decreaseQuantity, 
    removeFromCart, 
    setCheckoutMode, 
    getOrderSummary 
  } = useCart();
  
  const { isDark } = useTheme();

  const [recommendedProducts, setRecommendedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCheckoutMode('cart');
  }, []);

  // 🚀 MATH CALCULATION (Fee * Quantity)
  const subTotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const deliveryFee = items.reduce((acc, item) => acc + ((item.delivery_fee || 0) * item.quantity), 0);
  const grandTotal = subTotal + deliveryFee;

  // 🚀 Fetch Recommended
  useEffect(() => {
    const fetchRecommended = async () => {
      try {
        const { data } = await supabase
          .from("products")
          .select("*, stores(name, logo_url)")
          .eq("is_active", true)
          .eq("is_banned", false)
          .order("sold_count", { ascending: false }) 
          .limit(4);
          
        if (data) setRecommendedProducts(data);
      } catch (error) {
        console.error("Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRecommended();
  }, []);

  // 🎨 Theme Colors
  const bgTheme = isDark ? '#000000' : '#F0F2F5';
  const cardBgTheme = isDark ? '#1C1C1E' : '#FFFFFF';
  const itemBoxBg = isDark ? '#2C2C2E' : '#F8FAFC';
  const textPrimary = isDark ? '#FFFFFF' : '#1A1A1A';
  const textSecondary = isDark ? '#8E8E93' : '#64748B';
  const borderColor = isDark ? '#3A3A3C' : '#F1F5F9';

  return (
    <View style={[styles.rootContainer, { backgroundColor: bgTheme }]}>
      <StatusBar style="light" />

      {/* 🔸 FIXED LIQUID GLASS HEADER */}
      <View style={styles.fixedHeader}>
        <Animated.View entering={FadeInDown.duration(1500).easing(smoothEasing)}>
          <LinearGradient
            colors={['#FF5E00', '#FF7A00', '#FF9500']}
            style={styles.headerGradient}
          >
            <View style={styles.glassNav}>
              
              {/* Left Bubble Button */}
              <TouchableOpacity onPress={() => router.back()} style={styles.glassBubble}>
                <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
              </TouchableOpacity>
              
              {/* Center Pill */}
              <View style={styles.glassPill}>
                <Ionicons name="cart" size={20} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.headerTitleSmall}>Your Cart</Text>
                {items.length > 0 && (
                  <View style={styles.cartBadge}>
                    <Text style={styles.cartBadgeText}>{items.length}</Text>
                  </View>
                )}
              </View>

              {/* Right Bubble Button */}
              <TouchableOpacity style={styles.glassBubble}>
                <Ionicons name="ellipsis-vertical" size={24} color="#FFFFFF" />
              </TouchableOpacity>

            </View>
          </LinearGradient>
        </Animated.View>
      </View>

      {/* 📜 SCROLLABLE CONTENT */}
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContentContainer}
        bounces={true} 
      >
        
        {/* 🛑 EMPTY CART STATE OR CART ITEMS */}
        {items.length === 0 ? (
          
          /* 📦 BIG EMPTY BOX */
          <Animated.View 
            entering={FadeInUp.delay(200).duration(1500).easing(smoothEasing)} 
            style={[styles.emptyCartBox, { backgroundColor: cardBgTheme }]}
          >
            <View style={styles.emptyIconCircle}>
              <Ionicons name="cart-outline" size={60} color="#FF6B00" />
            </View>
            <Text style={[styles.emptyCartTitle, { color: textPrimary }]}>Cart is Empty!</Text>
            <Text style={[styles.emptyCartText, { color: textSecondary }]}>
              There is nothing in the cart. Let's Add some items.
            </Text>
            <TouchableOpacity 
              style={styles.goHomeBtn} 
              activeOpacity={0.8}
              onPress={() => router.push('/home')}
            >
              <Text style={styles.goHomeBtnText}>Go to Home</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" style={{ marginLeft: 8 }} />
            </TouchableOpacity>
          </Animated.View>

        ) : (
          
          /* 🛍️ NORMAL CART VIEW (Items + Summary) */
          <>
            <Animated.View 
              entering={FadeInUp.delay(200).duration(1500).easing(smoothEasing)} 
              style={[styles.itemsWrapper, { backgroundColor: cardBgTheme }]}
            >
              <Text style={[styles.sectionTitle, { color: textPrimary }]}>Added Items ({items.length})</Text>
              
              {items.map((item, index) => (
                <Animated.View
                  key={item.id}
                  layout={Layout.springify().damping(15)} 
                  entering={FadeInUp.delay(400 + (index * 150)).duration(1500).easing(smoothEasing)} 
                  exiting={SlideOutRight.duration(500)}
                  style={[styles.cartItemBox, { backgroundColor: itemBoxBg, borderColor: borderColor }]}
                >
                  <Image source={{ uri: item.image_url || 'https://via.placeholder.com/150' }} style={styles.itemImage} />
                  <View style={styles.itemInfo}>
                    <Text style={[styles.itemName, { color: textPrimary }]} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.itemPrice}>Rs. {(item.price || 0).toLocaleString()}</Text>
                    <View style={styles.actionRow}>
                      <View style={[styles.qtyBox, { backgroundColor: cardBgTheme }]}>
                        <TouchableOpacity onPress={() => decreaseQuantity(item.id)} style={styles.qtyBtn}>
                          <Ionicons name="remove" size={16} color={textPrimary} />
                        </TouchableOpacity>
                        <Text style={[styles.qtyText, { color: textPrimary }]}>{item.quantity}</Text>
                        <TouchableOpacity onPress={() => increaseQuantity(item.id)} style={styles.qtyBtn}>
                          <Ionicons name="add" size={16} color={textPrimary} />
                        </TouchableOpacity>
                      </View>
                      <TouchableOpacity onPress={() => removeFromCart(item.id)} style={styles.deleteBtn}>
                        <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </Animated.View>
              ))}
            </Animated.View>

            {/* 🧾 Order Summary Box */}
            <Animated.View 
              entering={FadeInUp.delay(400).duration(1500).easing(smoothEasing)} 
              style={[styles.billingModel, { backgroundColor: cardBgTheme }]}
            >
              <Text style={[styles.sectionTitle, { color: textPrimary }]}>Order Summary</Text>
              
              <View style={styles.billRow}>
                <Text style={[styles.billText, { color: textSecondary }]}>Subtotal</Text>
                <Text style={[styles.billText, { color: textSecondary }]}>Rs. {subTotal.toLocaleString()}</Text>
              </View>
              
              <View style={styles.billRow}>
                <Text style={[styles.billText, { color: textSecondary }]}>Delivery Fee</Text>
                <Text style={[styles.billText, { color: textSecondary }]}>
                  {deliveryFee === 0 ? 'Free' : `Rs. ${deliveryFee.toLocaleString()}`}
                </Text>
              </View>
              
              <View style={[styles.divider, { backgroundColor: borderColor }]} />
              
              <View style={styles.billRow}>
                <Text style={[styles.totalText, { color: textPrimary }]}>Total Payment</Text>
                <Text style={styles.totalAmount}>Rs. {grandTotal.toLocaleString()}</Text>
              </View>
            </Animated.View>
          </>
        )}

        {/* 🌟 Recommended Products Bottom Sheet (Never cuts off) */}
        <Animated.View 
          entering={FadeInUp.delay(600).duration(1500).easing(smoothEasing)} 
          style={[styles.suggestedSheet, { backgroundColor: cardBgTheme }]}
        >
          <View style={styles.recommendedHeader}>
            <Ionicons name="sparkles" size={20} color="#FF6B00" style={{ marginRight: 8 }} />
            <Text style={[styles.sectionTitle, { color: textPrimary, marginBottom: 0 }]}>
              Recommended
            </Text>
          </View>
          
          {loading ? (
            <ActivityIndicator size="large" color="#FF6B00" style={{ marginTop: 30 }} />
          ) : (
            <View style={styles.productsGrid}>
              {recommendedProducts.map((prod, index) => (
                <View key={prod.id} style={{ width: '47%', marginBottom: 15 }}>
                  <ProductCard item={prod} index={index} compact={true} />
                </View>
              ))}
            </View>
          )}
        </Animated.View>

      </ScrollView>

      {/* 🚀 Floating Checkout Button */}
      {items.length > 0 && (
        <Animated.View 
          entering={SlideInRight.delay(800).duration(1500).easing(smoothEasing)} 
          style={styles.floatingFooter}
        >
           <TouchableOpacity style={styles.checkoutBtn} activeOpacity={0.8} onPress={() => router.push('/checkout')}>
              <Text style={styles.checkoutBtnText}>Checkout</Text>
              <View style={styles.checkoutPriceBox}>
                <Text style={styles.checkoutPriceText}>Rs. {grandTotal.toLocaleString()}</Text>
              </View>
           </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: { flex: 1 },
  
  /* 💧 LIQUID GLASS HEADER STYLES */
  fixedHeader: {
    position: 'absolute', top: 0, left: 0, right: 0,
    zIndex: 100, elevation: 10,
  },
  headerGradient: { 
    height: HEADER_HEIGHT,
    paddingTop: Platform.OS === 'ios' ? 55 : 45, 
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    justifyContent: 'center',
  },
  glassNav: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  glassBubble: { 
    width: 44, height: 44, borderRadius: 22, 
    backgroundColor: 'rgba(255,255,255,0.25)', 
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)', 
    justifyContent: 'center', alignItems: 'center' 
  },
  glassPill: { 
    flexDirection: 'row', alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.25)', 
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)', 
    paddingHorizontal: 20, paddingVertical: 10, borderRadius: 30 
  },
  headerTitleSmall: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  cartBadge: {
    backgroundColor: '#FFFFFF', borderRadius: 10,
    paddingHorizontal: 6, paddingVertical: 2, marginLeft: 8,
    justifyContent: 'center', alignItems: 'center'
  },
  cartBadgeText: { color: '#FF6B00', fontSize: 12, fontWeight: 'bold' },

  /* 📜 SCROLL STYLES */
  scrollView: { flex: 1 },
  scrollContentContainer: { 
    flexGrow: 1, 
    paddingTop: HEADER_HEIGHT + 15, 
  },

  /* 🚫 EMPTY CART BOX */
  emptyCartBox: {
    marginHorizontal: 16,
    borderRadius: 30,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 5,
  },
  emptyIconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,107,0,0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyCartTitle: { fontSize: 22, fontWeight: '800', marginBottom: 10 },
  emptyCartText: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 25 },
  goHomeBtn: { flexDirection: 'row', backgroundColor: '#FF6B00', paddingVertical: 14, paddingHorizontal: 30, borderRadius: 25, alignItems: 'center', shadowColor: '#FF6B00', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  goHomeBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },

  /* 📦 NORMAL CART STYLES */
  itemsWrapper: { marginHorizontal: 16, borderRadius: 24, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: 15 },
  
  cartItemBox: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 16, marginBottom: 12, borderWidth: 1 },
  itemImage: { width: 65, height: 65, borderRadius: 12, backgroundColor: '#E2E8F0' },
  itemInfo: { flex: 1, marginLeft: 14, justifyContent: 'center' },
  itemName: { fontSize: 15, fontWeight: '600', marginBottom: 4 },
  itemPrice: { fontSize: 14, fontWeight: '800', color: '#FF6B00', marginBottom: 8 },
  
  actionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  qtyBox: { flexDirection: 'row', alignItems: 'center', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, elevation: 1 },
  qtyBtn: { padding: 4 },
  qtyText: { fontSize: 14, fontWeight: '700', marginHorizontal: 12 },
  deleteBtn: { padding: 6, backgroundColor: '#FEE2E2', borderRadius: 8 },

  billingModel: { marginHorizontal: 16, marginTop: 16, borderRadius: 24, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  billText: { fontSize: 15, fontWeight: '500' },
  divider: { height: 1, marginVertical: 12 },
  totalText: { fontSize: 16, fontWeight: '800' },
  totalAmount: { fontSize: 18, fontWeight: '900', color: '#FF6B00' },

  /* 🌟 Suggested Sheet */
  suggestedSheet: { 
    minHeight: height, 
    marginTop: 20, 
    borderTopLeftRadius: 36, borderTopRightRadius: 36, 
    paddingTop: 24, paddingHorizontal: 16, paddingBottom: 150, 
    shadowColor: '#000', shadowOffset: { width: 0, height: -5 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 10 
  },
  recommendedHeader: { flexDirection: 'row', alignItems: 'center', marginLeft: 10, marginBottom: 20 },
  productsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },

  /* 🚀 Floating Button */
  floatingFooter: { position: 'absolute', bottom: 25, left: 20, right: 20 },
  checkoutBtn: { backgroundColor: '#FF6B00', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16, paddingHorizontal: 20, borderRadius: 25, shadowColor: '#FF6B00', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
  checkoutBtnText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  checkoutPriceBox: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  checkoutPriceText: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
});
