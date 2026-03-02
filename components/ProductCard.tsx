import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Animated,
  useColorScheme
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

// 🚀 Kinde Auth import (Clerk hata diya)
import { useKindeAuth } from '@kinde/expo';

// API Import
import { wishlistApi, Product } from '../services/api';

// 🛒 Cart Context Import Kiya
import { useCart } from '../context/CartContext';

interface ProductCardProps {
  item: Product;
  index?: number;
  compact?: boolean;
}

export default function ProductCard({ item, index = 0, compact = false }: ProductCardProps) {
  const router = useRouter();
  
  // 🚀 Kinde ka hook
  const { user, isAuthenticated } = useKindeAuth();
  
  // 🛒 Cart Hook Use Kiya
  const { addToCart } = useCart();
  
  const isDark = useColorScheme() === 'dark';

  // Local states
  const [inWishlist, setInWishlist] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  // Smooth Entry Animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay: index * 100,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 400,
        delay: index * 100,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  // Theme Colors
  const textColor = isDark ? 'text-white' : 'text-slate-900';
  const subTextColor = isDark ? 'text-slate-400' : 'text-slate-500';

  // 🌟 Glow Effect Logic (Dark: Sky Blue, Light: Orange)
  const glowStyle = {
    shadowColor: isDark ? '#0ea5e9' : '#f97316', 
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 15,
    elevation: 10,
  };

  // Calculations
  const discount = item.compare_price && item.compare_price > item.price
    ? Math.round(((item.compare_price - item.price) / item.compare_price) * 100)
    : 0;

  // Agar 10 se zyada items bike hain toh Popular badge dikhao
  const isPopular = (item.sold_count || 0) > 10;

  const imageUrl = item.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop';

  // Wishlist Action
  const handleToggleWishlist = async () => {
    if (!isAuthenticated || !user) return;
    if (isLiking) return;

    setIsLiking(true);
    setInWishlist(!inWishlist); 

    const response = await wishlistApi.toggle(user.id, item.id);

    if (!response) {
      setInWishlist(inWishlist); 
    }
    setIsLiking(false);
  };

  // 🛒 Cart Action Function
  const handleAddToCart = () => {
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: 1,
      image_url: imageUrl,
      delivery_fee: item.delivery_fee
    });
  };

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY }]
      }}
      className="w-full"
    >
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => router.push({ pathname: '/ProductDetail', params: { slug: item.slug || item.id } })}
        className="w-full"
      >
        {/* --- Image Section Wrapper (For Glow Shadow) --- */}
        <View style={glowStyle} className="w-full rounded-[24px]">
          <View className={`w-full ${compact ? 'aspect-square' : 'aspect-[4/5]'} rounded-[24px] overflow-hidden relative bg-slate-100 dark:bg-slate-800/50`}>
            <Image
              source={{ uri: imageUrl }}
              className="w-full h-full"
              resizeMode="cover"
            />

            {/* 🔥 Popular Badge */}
            {isPopular && (
              <View className="absolute top-3 left-3 bg-orange-500 px-2.5 py-1 rounded-full shadow-sm flex-row items-center">
                <Ionicons name="flame" size={12} color="#fff" />
                <Text className="text-white text-[10px] font-black tracking-wider ml-1">POPULAR</Text>
              </View>
            )}

            {/* Heart Button */}
            <TouchableOpacity
              activeOpacity={0.6}
              onPress={handleToggleWishlist}
              disabled={isLiking}
              className={`absolute top-3 right-3 p-2 rounded-full ${isDark ? 'bg-black/40' : 'bg-white/70'} backdrop-blur-md`}
            >
              <Ionicons
                name={inWishlist ? "heart" : "heart-outline"}
                size={18}
                color={inWishlist ? "#ef4444" : (isDark ? "#fff" : "#000")}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* --- Independent Text Section --- */}
        <View className="pt-4 pl-1 pr-1 relative">
          <Text className={`font-bold text-[14px] ${textColor} mb-1`} numberOfLines={1}>
            {item.name}
          </Text>

          {/* 🏷️ Price aur Discount Badge ek hi line mein */}
          <View className="flex-row items-center flex-wrap gap-2 mt-0.5">
            <Text className={`font-black text-[16px] ${textColor}`}>
              Rs. {item.price.toLocaleString()}
            </Text>

            {item.compare_price && item.compare_price > item.price && (
              <Text className={`text-[11px] ${subTextColor} line-through`}>
                Rs. {item.compare_price.toLocaleString()}
              </Text>
            )}

            {discount > 0 && (
              <View className="bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">
                <Text className="text-red-500 text-[10px] font-black">{discount}% OFF</Text>
              </View>
            )}
          </View>

          {/* Sold Count & Cart Button Line */}
          <View className="flex-row items-center justify-between mt-2 h-8">
            <View>
              {!compact && (item.sold_count || 0) > 0 && (
                <View className="flex-row items-center">
                  <Ionicons name="star" size={12} color="#fb923c" />
                  <Text className={`text-[10px] ${subTextColor} ml-1 font-semibold`}>
                    {item.sold_count} sold
                  </Text>
                </View>
              )}
            </View>

            {/* 🛒 Add to Cart Button */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={(e) => {
                e.stopPropagation(); // 🚀 Is se card ka main navigation trigger nahi hoga
                handleAddToCart();
              }}
              className="bg-[#FF6B00] w-8 h-8 rounded-full items-center justify-center shadow-md"
            >
              <Ionicons name="add" size={20} color="#fff" />
            </TouchableOpacity>
          </View>

        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
