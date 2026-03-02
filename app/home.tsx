import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Dimensions,
  RefreshControl,
  StyleSheet,
  Modal,
  ScrollView 
} from 'react-native';
// 🛑 Clerk ka import hata diya, ab Kinde use hoga
import { useKindeAuth } from '@kinde/expo'; 
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import Animated, {
  FadeInUp,
  FadeInDown,
  SlideInRight,
  SlideInLeft,
  SlideInDown,
  FadeOut,
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
  Easing,
  runOnJS,
  withTiming
} from 'react-native-reanimated';

import { supabase } from '../lib/supabase';
import ProductCard from '../components/ProductCard';
import { useTheme } from '../hooks/useTheme'; 

import ThemeBottomSheet from '../components/ThemeBottomSheet';
import AlertSheet from '../components/ui/AlertSheet';
import Skeleton from '../components/ui/Skeleton';

const { width, height } = Dimensions.get('window');
const ITEM_WIDTH = width - 48;
const ITEM_MARGIN = 14;
const SNAP_INTERVAL = ITEM_WIDTH + ITEM_MARGIN;

// ================= BANNER POPUP COMPONENT ================= //
const BannerPopup = ({ banners, onComplete }: { banners: any[], onComplete: () => void }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const currentBanner = banners[currentIndex];

  const handleNext = () => {
    if (currentIndex < banners.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setVisible(false);
      onComplete();
    }
  };

  if (!currentBanner || !visible) return null;

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.modalOverlay}>
        <Animated.View 
          entering={SlideInDown.duration(1000).easing(Easing.out(Easing.exp))} 
          exiting={FadeOut.duration(300)}
          style={styles.popupContainer}
        >
          <Image 
            source={{ uri: currentBanner.image_url || 'https://via.placeholder.com/600x800' }} 
            style={styles.popupImage} 
            resizeMode="cover" 
          />
          
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.85)']}
            style={styles.popupTextOverlay}
          >
            <Text style={styles.popupTitle}>{currentBanner.title}</Text>
            <Text style={styles.popupMessage}>{currentBanner.message}</Text>
            
            <TouchableOpacity style={styles.popupBtn} onPress={handleNext}>
              <Text style={styles.popupBtnText}>
                {currentIndex < banners.length - 1 ? "Next Offer" : "Got it!"}
              </Text>
            </TouchableOpacity>
          </LinearGradient>

          <TouchableOpacity onPress={handleNext} style={styles.popupCloseIcon}>
            <Ionicons name="close-circle" size={32} color="#FFFFFF" />
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

// ================= WORKING PAGINATION DOT ================= //
const PaginationDot = ({ index, scrollX, dotColor }: { index: number, scrollX: Animated.SharedValue<number>, dotColor: string }) => {
  const animatedDotStyle = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * SNAP_INTERVAL,
      index * SNAP_INTERVAL,
      (index + 1) * SNAP_INTERVAL,
    ];

    const opacity = interpolate(scrollX.value, inputRange, [0.3, 1, 0.3], Extrapolation.CLAMP);
    const scale = interpolate(scrollX.value, inputRange, [0.8, 1.2, 0.8], Extrapolation.CLAMP);
    const dotWidth = interpolate(scrollX.value, inputRange, [8, 18, 8], Extrapolation.CLAMP); // Active dot lamba ho jayega

    return {
      opacity,
      transform: [{ scale }],
      width: dotWidth,
      backgroundColor: dotColor,
    };
  });

  return <Animated.View style={[styles.dot, animatedDotStyle]} />;
};


// ================= HOME SCREEN ================= //
export default function Home() {
  // 🚀 Kinde Auth use kar rahe hain yahan
  const { user, logout } = useKindeAuth();
  const router = useRouter();
  const { isDark, setScheme } = useTheme();

  const [slides, setSlides] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [topDeals, setTopDeals] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  
  const [activeBanners, setActiveBanners] = useState<any[]>([]);
  const [showPopups, setShowPopups] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [themeSheetVisible, setThemeSheetVisible] = useState(false);
  const [alertSheetVisible, setAlertSheetVisible] = useState(false);
  const [themeMode, setThemeMode] = useState<'system' | 'light' | 'dark'>('system');

  const activeIsDark = themeMode === 'system' ? isDark : themeMode === 'dark';

  useEffect(() => {
    if (setScheme) {
      setScheme(themeMode);
    }
  }, [themeMode]);

  const scrollX = useSharedValue(0);
  const activeIndexSV = useSharedValue(0);
  const currentIndexRef = useRef(0);

  const loadHomeData = async () => {
    try {
      const { data: bannerData } = await supabase
        .from("banners")
        .select("*")
        .eq("is_active", true)
        .order("priority", { ascending: false });

      if (bannerData && bannerData.length > 0) {
        setActiveBanners(bannerData);
        setTimeout(() => setShowPopups(true), 2500);
      }

      const [slidesRes, catsRes, prodsRes] = await Promise.all([
        supabase.from("hero_slides").select("*").eq("is_active", true).order("sort_order"),
        supabase.from("categories").select("*").order("sort_order").limit(6),
        supabase.from("products").select("*, stores(name, logo_url)").eq("is_active", true).eq("is_banned", false).order("created_at", { ascending: false }).limit(10),
      ]);
      setSlides(slidesRes.data || []);
      setCategories(catsRes.data || []);
      setTopDeals((prodsRes.data || []).slice(0, 4)); 
      setProducts(prodsRes.data || []); 
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadHomeData(); }, []);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
      const idx = Math.round(event.contentOffset.x / SNAP_INTERVAL);
      if (idx >= 0 && idx !== activeIndexSV.value) {
        activeIndexSV.value = idx;
        runOnJS(currentIndexRef.current = idx);
      }
    }
  });

  const sheetBg = activeIsDark ? '#000000' : '#FFFFFF';
  const categoryBg = activeIsDark ? '#121212' : '#F8FAFC'; 
  const textColor = activeIsDark ? '#FFFFFF' : '#0F172A';
  const dotColor = activeIsDark ? '#FFFFFF' : '#FF6B00'; 
  const smoothEasing = Easing.bezier(0.25, 1, 0.5, 1);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <View style={StyleSheet.absoluteFillObject}>
        <LinearGradient colors={['#FF5E00', '#FF7A00', '#FF9500']} style={StyleSheet.absoluteFillObject} />
      </View>

      {/* POP-UP SYSTEM */}
      {showPopups && activeBanners.length > 0 && (
        <BannerPopup banners={activeBanners} onComplete={() => setShowPopups(false)} />
      )}

      {loading && !refreshing ? (
        <View style={styles.scrollContent}>
          <View style={styles.headerContainer}>
             <Skeleton width={width * 0.6} height={48} borderRadius={24} />
             <View style={{ flexDirection: 'row', gap: 10 }}>
               <Skeleton width={44} height={44} borderRadius={22} />
               <Skeleton width={44} height={44} borderRadius={22} />
             </View>
          </View>
        </View>
      ) : (
        <Animated.ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {setRefreshing(true); loadHomeData();}} tintColor="#fff" />}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header */}
          <View style={styles.headerContainer}>
            <Animated.View entering={FadeInDown.delay(200).duration(1000).easing(smoothEasing)} style={{ flex: 1 }}>
              <TouchableOpacity activeOpacity={0.9} onPress={() => router.push('/SearchScreen')} style={styles.searchBox}>
                <Ionicons name="search" size={20} color="#1A1A1A" />
                <Text style={styles.searchText}>Search grocery...</Text>
              </TouchableOpacity>
            </Animated.View>

            <View style={{ flexDirection: 'row', gap: 10, paddingLeft: 12 }}>
              <Animated.View entering={SlideInLeft.delay(600).duration(1000).easing(smoothEasing)}>
                <TouchableOpacity style={styles.solidIconBox} onPress={() => setThemeSheetVisible(true)}>
                  <Ionicons name={themeMode === 'light' ? 'sunny' : 'moon'} size={20} color="#FF6B00" />
                </TouchableOpacity>
              </Animated.View>

              <Animated.View entering={SlideInLeft.delay(800).duration(1000).easing(smoothEasing)}>
                <TouchableOpacity style={styles.solidAvatarBox} onPress={() => setAlertSheetVisible(true)}>
                  {/* Kinde user ka picture yahan show hoga */}
                  {user?.picture ? <Image source={{ uri: user.picture }} style={styles.avatarImage} /> : <Ionicons name="person" size={20} color="#FF6B00" />}
                </TouchableOpacity>
              </Animated.View>
            </View>
          </View>

          {/* Hero Slider */}
          <Animated.View entering={SlideInRight.delay(500).duration(1200).easing(smoothEasing)} style={styles.sliderSection}>
            <Animated.ScrollView 
              horizontal 
              pagingEnabled={false} // Disable standard paging for smooth custom snap
              showsHorizontalScrollIndicator={false} 
              onScroll={scrollHandler} 
              scrollEventThrottle={16} 
              contentContainerStyle={styles.sliderContainer} 
              snapToInterval={SNAP_INTERVAL} // Hamara custom width taake preview nazar aye
              decelerationRate="fast"
            >
              {slides.map((slide, i) => (
                <View key={slide.id || i} style={styles.slideWrapper}>
                   <Image source={{ uri: slide.image_url }} style={styles.slideImageFull} resizeMode="cover" />
                </View>
              ))}
            </Animated.ScrollView>
          </Animated.View>

          {/* Main Content Area */}
          <Animated.View entering={FadeInUp.delay(800).duration(1500).easing(smoothEasing)} style={[styles.bottomSheetContainer, { backgroundColor: sheetBg }]}>
            
            {/* 🚀 ANIMATED PAGINATION DOTS */}
            <View style={styles.dotsContainer}>
               {slides.map((_, i) => (
                 <PaginationDot key={i} index={i} scrollX={scrollX} dotColor={dotColor} />
               ))}
            </View>

            {/* Categories */}
            <View style={styles.sectionContainer}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>Categories</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.listPadding}>
                {categories.map((cat) => (
                  <TouchableOpacity key={cat.id} style={[styles.categoryCard, { backgroundColor: categoryBg }]}>
                    <Image source={{ uri: cat.image_url }} style={styles.categoryImage} resizeMode="contain" />
                    <Text style={[styles.categoryText, { color: textColor }]}>{cat.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Top Selling Grid */}
            <View style={styles.sectionContainer}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>Top Selling</Text>
              <View style={styles.productsGrid}>
                {products.map((item, index) => <View key={item.id} style={{ width: '48%' }}><ProductCard item={item} index={index} /></View>)}
              </View>
            </View>
          </Animated.View>
        </Animated.ScrollView>
      )}

      <ThemeBottomSheet visible={themeSheetVisible} onClose={() => setThemeSheetVisible(false)} themeMode={themeMode} setThemeMode={setThemeMode} isDarkApp={activeIsDark} />
      <AlertSheet 
        visible={alertSheetVisible} 
        onClose={() => setAlertSheetVisible(false)} 
        title="Sign Out?" 
        message="Log out karna chahte hain?" 
        // 🚀 Kinde Logout function yahan lagaya hai
        onConfirm={async () => { setAlertSheetVisible(false); await logout(); }} 
        confirmText="Logout" 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FF5E00' },
  scrollContent: { paddingTop: 45 },
  headerContainer: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 15, zIndex: 100 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', height: 48, borderRadius: 24, paddingHorizontal: 18, flex: 1, elevation: 5 },
  searchText: { marginLeft: 10, fontSize: 14, color: '#6B7280' },
  solidIconBox: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', elevation: 5 },
  solidAvatarBox: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFFFFF', overflow: 'hidden', justifyContent: 'center', alignItems: 'center', elevation: 5 },
  avatarImage: { width: '100%', height: '100%' },

  sliderSection: { marginTop: 10, marginBottom: -40, zIndex: 50 },
  sliderContainer: { paddingHorizontal: 24 },
  slideWrapper: { width: ITEM_WIDTH, height: 200, marginRight: ITEM_MARGIN, borderRadius: 24, overflow: 'hidden', backgroundColor: '#000' },
  slideImageFull: { width: '100%', height: '100%' },

  bottomSheetContainer: { minHeight: height, borderTopLeftRadius: 36, borderTopRightRadius: 36, paddingTop: 60, paddingBottom: 100 },
  dotsContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 25, height: 10 },
  dot: { height: 8, borderRadius: 4, marginHorizontal: 4 }, // Width animated style me manage ho rahi hai
  
  sectionContainer: { marginBottom: 30 },
  sectionTitle: { fontSize: 20, fontWeight: '800', marginHorizontal: 24, marginBottom: 15 },
  listPadding: { paddingHorizontal: 24 },
  categoryCard: { width: 100, height: 120, borderRadius: 20, padding: 10, marginRight: 15, alignItems: 'center', justifyContent: 'center' },
  categoryImage: { width: 60, height: 60, marginBottom: 8 },
  categoryText: { fontSize: 12, fontWeight: '700', textAlign: 'center' },
  productsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 24 },

  // Popup Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center' },
  popupContainer: { width: width * 0.85, height: height * 0.65, borderRadius: 30, overflow: 'hidden', backgroundColor: '#FFF', position: 'relative' },
  popupImage: { width: '100%', height: '100%' },
  popupTextOverlay: { position: 'absolute', bottom: 0, width: '100%', padding: 25, paddingTop: 60 },
  popupTitle: { color: '#FFF', fontSize: 26, fontWeight: '900', marginBottom: 8 },
  popupMessage: { color: 'rgba(255,255,255,0.85)', fontSize: 15, marginBottom: 25, lineHeight: 22 },
  popupBtn: { backgroundColor: '#FF6B00', paddingVertical: 14, borderRadius: 15, alignItems: 'center' },
  popupBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  popupCloseIcon: { position: 'absolute', top: 20, right: 20, zIndex: 10 }
});
