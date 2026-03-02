import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
  Layout,
  SlideOutRight,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useCart } from '../context/CartContext'; // Apne path ke hisaab se adjust karein

const { width, height } = Dimensions.get('window');

export default function CartScreen() {
  const router = useRouter();
  const { items, increaseQuantity, decreaseQuantity, removeFromCart, subTotal } = useCart();

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Background Gradient & Header Content */}
      <LinearGradient
        colors={['#FF5E00', '#FF7A00', '#FF9500']}
        style={styles.headerGradient}
      >
        <View style={styles.topNav}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
            <Ionicons name="menu-outline" size={28} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}>
            <Ionicons name="person-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <Animated.View 
          entering={FadeInDown.duration(800).delay(200)} 
          style={styles.headerTitleContainer}
        >
          <Ionicons name="cart-outline" size={80} color="#FFFFFF" />
          <Text style={styles.headerTitle}>Your Cart</Text>
        </Animated.View>
      </LinearGradient>

      {/* Bottom Sheet for Cart Items */}
      <Animated.View 
        entering={FadeInUp.duration(1000).delay(400)} 
        style={styles.bottomSheet}
      >
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetHeaderTitle}>Home</Text>
          <Text style={styles.sheetHeaderTitle}>Youus</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
          {items.length === 0 ? (
            <Text style={styles.emptyText}>Cart bilkul khali hai 🛒</Text>
          ) : (
            items.map((item, index) => (
              <Animated.View
                key={item.id}
                layout={Layout.springify()} // List ko automatically adjust karega jab koi item delete ho
                entering={FadeInDown.delay(100 * index).duration(500)}
                exiting={SlideOutRight.duration(300)}
                style={styles.cartItem}
              >
                {/* Item Icon / Image */}
                <View style={styles.itemImageContainer}>
                  <Ionicons name="cart" size={24} color="#FFFFFF" />
                </View>

                {/* Info & Quantity Controls */}
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                  
                  <View style={styles.actionRow}>
                    {/* Quantity Controls */}
                    <View style={styles.qtyBox}>
                      <TouchableOpacity onPress={() => decreaseQuantity(item.id)} style={styles.qtyBtn}>
                        <Ionicons name="remove" size={16} color="#1A1A1A" />
                      </TouchableOpacity>
                      <Text style={styles.qtyText}>{item.quantity}</Text>
                      <TouchableOpacity onPress={() => increaseQuantity(item.id)} style={styles.qtyBtn}>
                        <Ionicons name="add" size={16} color="#1A1A1A" />
                      </TouchableOpacity>
                    </View>
                    
                    {/* Price */}
                    <Text style={styles.itemPrice}>${(item.price * item.quantity).toFixed(2)}</Text>
                  </View>
                </View>

                {/* Delete Button */}
                <TouchableOpacity 
                  style={styles.deleteBtn} 
                  onPress={() => removeFromCart(item.id)}
                >
                  <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                </TouchableOpacity>
              </Animated.View>
            ))
          )}
        </ScrollView>

        {/* Subtotal Footer */}
        <Animated.View entering={FadeInUp.delay(800)} style={styles.footer}>
           <TouchableOpacity style={styles.checkoutBtn}>
              <Text style={styles.checkoutBtnText}>SubTotal</Text>
              <Text style={styles.checkoutBtnText}>${subTotal.toFixed(2)}</Text>
           </TouchableOpacity>
        </Animated.View>

      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerGradient: {
    height: height * 0.45,
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  topNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconBtn: {
    padding: 8,
  },
  headerTitleContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 10,
  },
  bottomSheet: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    marginTop: -40, // Image jaisa overlap effect laane ke liye
    paddingTop: 24,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  sheetHeaderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  listContent: {
    paddingBottom: 100,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
    color: '#6B7280',
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  itemImageContainer: {
    width: 50,
    height: 50,
    backgroundColor: '#FF6B00',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
    marginLeft: 15,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  qtyBtn: {
    padding: 4,
  },
  qtyText: {
    fontSize: 14,
    fontWeight: '700',
    marginHorizontal: 12,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  deleteBtn: {
    padding: 10,
    marginLeft: 5,
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  checkoutBtn: {
    backgroundColor: '#FF6B00',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 20,
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
});

