import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  useColorScheme,
  Dimensions,
  Share
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

// 🚀 Kinde Auth import (Clerk hata diya)
import { useKindeAuth } from '@kinde/expo';

// API aur Components apne hisaab se import karein
import { storeApi, productsApi, Store, Product } from '../services/api';
import ProductCard from '../components/ProductCard';

const { width } = Dimensions.get('window');

export default function StoreDetail() {
  const { id } = useLocalSearchParams(); 
  const router = useRouter();
  
  // 🚀 Kinde ka hook
  const { user } = useKindeAuth();
  
  const isDark = useColorScheme() === 'dark';

  const bgColor = isDark ? 'bg-[#050505]' : 'bg-[#f8fafc]';
  const cardBg = isDark ? 'bg-[#121212]' : 'bg-white';
  const textColor = isDark ? 'text-white' : 'text-slate-900';
  const subTextColor = isDark ? 'text-slate-400' : 'text-slate-500';
  const pillBg = isDark ? 'bg-white/10' : 'bg-slate-100';

  const [store, setStore] = useState<Store | null>(null);
  const [storeProducts, setStoreProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'new' | 'best_sellers'>('all');

  useEffect(() => {
    const fetchStoreDetails = async () => {
      if (!id) return;
      setLoading(true);
      const storeData = await storeApi.getById(id as string);
      if (storeData) setStore(storeData);
      
      const productsData = await productsApi.getByStoreId(id as string);
      setStoreProducts(productsData || []);
      setLoading(false);
    };
    fetchStoreDetails();
  }, [id]);

  const handleToggleFollow = async () => {
    if (!user || !store?.id || actionLoading) return;
    setActionLoading(true);
    setIsFollowing(!isFollowing);
    // 🚀 Ab yahan Kinde ke user ki id jayegi
    const res = await storeApi.toggleFollow(user.id, store.id); 
    if (!res) setIsFollowing(isFollowing);
    setActionLoading(false);
  };

  const handleShare = async () => {
    Share.share({ message: `Check out ${store?.name} store on ZUNO!` });
  };

  if (loading) {
    return (
      <View className={`flex-1 ${bgColor} items-center justify-center`}>
        <ActivityIndicator size="large" color="#fb923c" />
      </View>
    );
  }

  if (!store) {
    return (
      <View className={`flex-1 ${bgColor} items-center justify-center`}>
        <Text className={`${textColor} font-bold`}>Store details not available.</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4 bg-orange-500 px-6 py-2 rounded-full">
          <Text className="text-white font-bold">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const coverUrl = store?.cover_url || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&fit=crop';
  const logoUrl = store?.logo_url || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=200&fit=crop';

  return (
    <View className={`flex-1 ${bgColor}`}>
      <StatusBar style="light" />

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        
        {/* Cover Header */}
        <View className="relative w-full" style={{ height: 260 }}>
          <Image source={{ uri: coverUrl }} className="w-full h-full" resizeMode="cover" />
          <View className="absolute inset-0 bg-black/30" />
          
          <View className="absolute top-12 left-0 right-0 px-5 flex-row justify-between items-center z-10">
            <TouchableOpacity onPress={() => router.back()} className="w-11 h-11 rounded-full bg-black/40 items-center justify-center border border-white/20">
              <Ionicons name="chevron-back" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleShare} className="w-11 h-11 rounded-full bg-black/40 items-center justify-center border border-white/20">
              <Ionicons name="share-social" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Store Card */}
        <View className={`${cardBg} -mt-10 rounded-t-[40px] px-6 pt-0 pb-12 min-h-screen shadow-lg`}>
          
          <View className="flex-row justify-between items-end mb-4 relative z-20">
            {/* Logo */}
            <View 
              className="w-24 h-24 rounded-full overflow-hidden items-center justify-center -mt-12 bg-slate-200 shadow-lg"
              style={{ borderWidth: 5, borderColor: isDark ? '#121212' : '#ffffff' }}
            >
              <Image source={{ uri: logoUrl }} className="w-full h-full" resizeMode="cover" />
            </View>

            {/* Follow Action */}
            <TouchableOpacity 
              activeOpacity={0.7}
              onPress={handleToggleFollow}
              className={`px-8 py-3 rounded-full mb-2 ${isFollowing ? (isDark ? 'bg-white/10' : 'bg-slate-100') : 'bg-orange-500 shadow-lg shadow-orange-500/30'}`}
            >
              <Text className={`font-black text-sm tracking-wide ${isFollowing ? textColor : 'text-white'}`}>
                {isFollowing ? 'FOLLOWING' : 'FOLLOW STORE'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Store Info */}
          <View className="flex-row items-center mt-1">
            <Text className={`${textColor} font-black text-2xl leading-tight mr-2`}>{store.name || "Official Store"}</Text>
            {store.is_verified && <Ionicons name="checkmark-circle" size={22} color="#3b82f6" />}
          </View>
          <Text className={`${subTextColor} text-sm mt-3 leading-relaxed`}>
            {store.description || "Welcome to our store. We provide top quality products with premium packaging and fast delivery."}
          </Text>

          {/* Stats Highlight Box */}
          <View className={`flex-row items-center justify-between mt-6 p-6 rounded-3xl border ${isDark ? 'bg-[#1a1a1a] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
            <View className="items-center flex-1">
              <View className="w-10 h-10 rounded-full bg-orange-500/10 items-center justify-center mb-2">
                <Ionicons name="star" size={18} color="#fb923c" />
              </View>
              <Text className={`${textColor} font-black text-lg`}>4.9</Text>
              <Text className={`${subTextColor} text-[10px] font-bold uppercase tracking-widest mt-0.5`}>Rating</Text>
            </View>
            <View className={`w-[1px] h-12 ${isDark ? 'bg-white/10' : 'bg-slate-200'}`} />
            <View className="items-center flex-1">
              <View className="w-10 h-10 rounded-full bg-blue-500/10 items-center justify-center mb-2">
                <Ionicons name="people" size={18} color="#3b82f6" />
              </View>
              <Text className={`${textColor} font-black text-lg`}>{store.followers_count?.toLocaleString() || '12K'}</Text>
              <Text className={`${subTextColor} text-[10px] font-bold uppercase tracking-widest mt-0.5`}>Followers</Text>
            </View>
            <View className={`w-[1px] h-12 ${isDark ? 'bg-white/10' : 'bg-slate-200'}`} />
            <View className="items-center flex-1">
              <View className="w-10 h-10 rounded-full bg-green-500/10 items-center justify-center mb-2">
                <Ionicons name="cube" size={18} color="#22c55e" />
              </View>
              <Text className={`${textColor} font-black text-lg`}>{storeProducts.length || '150+'}</Text>
              <Text className={`${subTextColor} text-[10px] font-bold uppercase tracking-widest mt-0.5`}>Items</Text>
            </View>
          </View>

          <View className={`h-[1px] w-full my-8 ${isDark ? 'bg-white/10' : 'bg-slate-200'}`} />

          {/* Store Tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-8 -mx-6 px-6">
            {['all', 'new', 'best_sellers'].map((tab) => (
              <TouchableOpacity key={tab} onPress={() => setActiveTab(tab as any)} className={`mr-3 px-6 py-3 rounded-full border ${activeTab === tab ? 'bg-orange-500 border-orange-500' : `${pillBg} border-transparent`}`}>
                <Text className={`font-bold text-sm capitalize ${activeTab === tab ? 'text-white' : textColor}`}>{tab.replace('_', ' ')} Products</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Products Grid */}
          {storeProducts.length > 0 ? (
            <View className="flex-row flex-wrap justify-between">
              {storeProducts.map((item, index) => (
                <View key={item.id} className="w-[48%] mb-5">
                  <ProductCard item={item} index={index} />
                </View>
              ))}
            </View>
          ) : (
            <View className="items-center justify-center py-10 bg-slate-50 dark:bg-white/5 rounded-3xl">
              <Ionicons name="basket-outline" size={48} color={isDark ? '#475569' : '#cbd5e1'} />
              <Text className={`${subTextColor} mt-4 font-bold text-sm`}>No products available right now.</Text>
            </View>
          )}

        </View>
      </ScrollView>
    </View>
  );
}
