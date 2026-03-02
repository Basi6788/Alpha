import React, { useState, useEffect, useRef } from "react";
import { 
  View, 
  Text, 
  Image, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions, 
  ScrollView,
  Modal,
  Share,
  ActivityIndicator
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router"; 
import Animated, { FadeInDown, FadeInUp, Easing } from 'react-native-reanimated';

// 🚀 Kinde Auth & Image Picker Imports
import { useKindeAuth } from '@kinde/expo';
import * as ImagePicker from 'expo-image-picker';

// Supabase and Custom Hooks Imports
import { supabase } from '../lib/supabase';
import { useTheme } from '../hooks/useTheme'; 
import AlertSheet from '../components/ui/AlertSheet';
import Skeleton from '../components/ui/Skeleton';

const { width, height } = Dimensions.get("window");

export default function ProductDetailScreen() {
  const router = useRouter(); 
  const params = useLocalSearchParams(); 
  const identifier = params.slug || params.id; 
  
  const { user, isAuthenticated } = useKindeAuth(); 

  const { isDark } = useTheme(); 
  const insets = useSafeAreaInsets();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  
  const [selectedSize, setSelectedSize] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'reviews' | 'vto'>('description');
  const [reviews, setReviews] = useState<any[]>([]);

  // 🚀 VTO State Variables
  const [personImageBase64, setPersonImageBase64] = useState<string | null>(null);
  const [personImageUri, setPersonImageUri] = useState<string | null>(null);
  const [vtoResultImage, setVtoResultImage] = useState<string | null>(null);
  const [isVtoProcessing, setIsVtoProcessing] = useState(false);

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertData, setAlertData] = useState({ title: '', message: '', confirmText: 'OK', onConfirm: () => {} });

  const smoothEasing = Easing.bezier(0.25, 1, 0.5, 1);
  const fsScrollRef = useRef<ScrollView>(null);

  const showAlert = (title: string, message: string, confirmText = "OK", onConfirm = () => setAlertVisible(false)) => {
    setAlertData({ title, message, confirmText, onConfirm });
    setAlertVisible(true);
  };

  // ================= SUPABASE API FETCHING ================= //
  useEffect(() => {
    const fetchProductDetails = async () => {
      if (!identifier) {
        setLoading(false);
        return;
      }

      try {
        const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(identifier));
        
        let query = supabase.from('products').select('*');
        if (isUUID) {
          query = query.eq('id', identifier);
        } else {
          query = query.eq('slug', identifier);
        }

        const { data: fetchedProduct, error: productError } = await query.single();

        if (productError) throw productError;
        setProduct(fetchedProduct || null);

        if (fetchedProduct?.id) {
          const { data: reviewsData, error: reviewsError } = await supabase
            .from('reviews')
            .select('*')
            .eq('product_id', fetchedProduct.id);

          if (!reviewsError && reviewsData) {
            setReviews(reviewsData);
          }
        }

        const sizePrices = fetchedProduct?.size_prices || [];
        if (sizePrices.length > 0) {
          setSelectedSize(sizePrices[0]);
        }
      } catch (error: any) {
        console.error("❌ Fetch Error:", error.message || error);
        showAlert("Error", "Product load nahi ho saka.");
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [identifier]);

  // ================= ACTIONS ================= //
  const handleAddToCart = async (redirect = false) => {
    if (!isAuthenticated || !user) {
      return showAlert("Login Required", "Please login to add items to cart.");
    }
    
    const sizePrices: any[] = product?.size_prices || [];
    const plainSizes: string[] = product?.sizes || [];
    const hasSizes = sizePrices.length > 0 || plainSizes.length > 0;
    
    if (hasSizes && !selectedSize) {
      const label = isLiquid ? 'Quantity' : 'Size';
      return showAlert(`${label} Required`, `Please select a ${label.toLowerCase()} first.`);
    }

    setAdding(true);
    try {
      const client = supabase; 
      
      const { data: existing } = await client.from("cart_items")
        .select("id, quantity")
        .eq("user_id", user.id) 
        .eq("product_id", product.id)
        .maybeSingle(); 
      
      if (existing) {
        await client.from("cart_items")
          .update({ quantity: (existing.quantity || 0) + quantity })
          .eq("id", existing.id);
      } else {
        await client.from("cart_items")
          .insert({ 
            user_id: user.id, 
            product_id: product.id, 
            quantity 
          });
      }
      
      if (redirect) {
        router.push("/Cart");
      } else {
        showAlert("Success", "Added to Cart!", "Continue", () => setAlertVisible(false));
      }
    } catch (err) { 
        showAlert("Error", "Failed to add to cart"); 
    } finally { 
        setAdding(false); 
    }
  };

  const handleShare = async () => {
    try { await Share.share({ message: `Check out: ${product?.name}` }); } catch (error) {}
  };

  const handleFsThumbnailPress = (index: number) => {
    setActiveImageIndex(index);
    fsScrollRef.current?.scrollTo({ x: index * width, animated: true });
  };

  // ================= 🚀 VTO LOGIC START ================= //
  const pickPersonImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showAlert("Permission Required", "Gallery ki permission zaroori hai photo upload karne ke liye.");
      return;
    }

    // ✅ FIXED: Using the new array format for mediaTypes
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], 
      allowsEditing: true,
      aspect: [3, 4], 
      quality: 0.8,
      base64: true, 
    });

    if (!result.canceled && result.assets.length > 0) {
      setPersonImageUri(result.assets[0].uri);
      setPersonImageBase64(`data:image/jpeg;base64,${result.assets[0].base64}`);
      setVtoResultImage(null); 
    }
  };

  const handleProcessVTO = async () => {
    if (!personImageBase64) {
      return showAlert("Missing Image", "Pehle apni photo upload karein!");
    }

    setIsVtoProcessing(true);
    try {
      const currentProductImgUrl = images[activeImageIndex];

      // 🚀 URL to Base64 (Without Expo FileSystem to avoid deprecation warning)
      const response = await fetch(currentProductImgUrl);
      const blob = await response.blob();
      
      const productBase64ToSend = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });

      // 🚀 Direct API Call to Your Cloud Run
      const apiResponse = await fetch("https://ais-dev-jycfqc2twkudyt5ol7xncq-500987546315.asia-southeast1.run.app/api/vto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          personImage: personImageBase64,
          productImage: productBase64ToSend,
          prompt: "Try on this dress" 
        })
      });

      // ✅ FIXED: Read as raw text first to avoid JSON parse crash on HTML errors
      const responseText = await apiResponse.text();

      if (!apiResponse.ok) {
        console.log("🔥 CLOUD RUN ERROR TEXT:", responseText); 
        showAlert("Server Error", `Backend ne status ${apiResponse.status} diya hai. Terminal check karein.`);
        setIsVtoProcessing(false);
        return;
      }

      // Response successful hai, ab JSON parse karna safe hai
      const data = JSON.parse(responseText);
      
      if (data && data.outputImage) { 
        setVtoResultImage(data.outputImage); 
      } else if (data && typeof data === 'string' && data.startsWith('data:image')) {
        setVtoResultImage(data); 
      } else {
        console.log("API Response Output:", data);
        showAlert("Error", "VTO image generate nahi ho saki.");
      }
    } catch (error) {
      console.error("VTO Catch Error:", error);
      showAlert("Error", "API se connect hone mein masla aaya.");
    } finally {
      setIsVtoProcessing(false);
    }
  };
  // ================= 🚀 VTO LOGIC END ================= //

  // ================= THEMING ================= //
  const bgColor = isDark ? '#000000' : '#FFFFFF'; 
  const cardBg = isDark ? '#121212' : '#F8F9FA'; 
  const textColor = isDark ? '#FFFFFF' : '#000000';
  const mutedText = isDark ? '#A1A1AA' : '#6B7280';
  const iconBg = isDark ? '#1A1A1A' : '#F3F4F6';
  const bubbleBg = isDark ? '#27272A' : '#000000'; 
  
  const ORANGE = '#FF6B00';
  const selectedPillBg = ORANGE;
  const selectedPillText = '#FFFFFF';
  const unselectedPillBg = cardBg;
  const unselectedPillText = mutedText;

  // ================= PRICING LOGIC ================= //
  const isLiquid = product?.product_type === 'liquid';
  const sizePrices: { label: string; price: number }[] = product?.size_prices || [];
  const plainSizes: string[] = product?.sizes || [];
  
  const displayPrice = selectedSize?.price || product?.price || 0;
  const displayComparePrice = (!selectedSize && product?.compare_price) ? product.compare_price : 0;
  const discount = displayComparePrice > displayPrice 
    ? Math.round(((displayComparePrice - displayPrice) / displayComparePrice) * 100) : 0;

  const sectionLabel = isLiquid ? "Available Quantities" : "Available Sizes";

  const avgRating = reviews.length 
    ? (reviews.reduce((s: number, r: any) => s + (r.rating || 0), 0) / reviews.length).toFixed(1) 
    : null;

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
        <StatusBar style={isDark ? "light" : "dark"} backgroundColor={bgColor} />
        <View style={styles.header}>
          <Skeleton width={44} height={44} borderRadius={22} isDark={isDark} />
          <Skeleton width={150} height={20} borderRadius={6} isDark={isDark} />
          <Skeleton width={44} height={44} borderRadius={22} isDark={isDark} />
        </View>
        <View style={{ paddingHorizontal: 20, marginTop: 10 }}>
          <Skeleton width={'100%'} height={width * 0.9} borderRadius={24} isDark={isDark} />
          <Skeleton width={200} height={32} borderRadius={8} style={{ marginTop: 25 }} isDark={isDark} />
          <Skeleton width={'100%'} height={80} borderRadius={12} style={{ marginTop: 25 }} isDark={isDark} />
        </View>
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <View style={[styles.centered, { backgroundColor: bgColor }]}>
        <Ionicons name="alert-circle-outline" size={60} color={ORANGE} />
        <Text style={{ fontSize: 18, color: textColor, marginTop: 10 }}>Product not found</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.goBackBtn}>
          <Text style={styles.goBackText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const images = product.images?.length ? product.images : ["https://via.placeholder.com/600"];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
      <StatusBar style={isDark ? "light" : "dark"} backgroundColor={bgColor} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.headerIconBox, { backgroundColor: iconBg }]}>
          <Ionicons name="arrow-back" size={20} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Product Details</Text>
        <TouchableOpacity onPress={() => router.push('/Cart')} style={[styles.headerIconBox, { backgroundColor: iconBg }]}>
          <Ionicons name="cart-outline" size={20} color={textColor} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        
        <Animated.View entering={FadeInDown.duration(400).easing(smoothEasing)} style={styles.mainImageContainer}>
          <TouchableOpacity activeOpacity={0.9} onPress={() => setIsFullScreen(true)}>
            <Image source={{ uri: images[activeImageIndex] }} style={styles.mainImage} resizeMode="cover" />
          </TouchableOpacity>
        </Animated.View>

        {images.length > 1 && (
          <Animated.View entering={FadeInUp.delay(100).duration(400).easing(smoothEasing)}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbnailList}>
              {images.map((img: string, idx: number) => {
                const isActive = activeImageIndex === idx;
                return (
                  <TouchableOpacity 
                    key={idx} 
                    onPress={() => setActiveImageIndex(idx)}
                    style={[
                      styles.thumbnailBox, 
                      { backgroundColor: cardBg, borderColor: isActive ? ORANGE : 'transparent', borderWidth: isActive ? 2 : 0 }
                    ]}
                  >
                    <Image source={{ uri: img }} style={styles.thumbnailImage} resizeMode="cover" />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Animated.View>
        )}

        <Animated.View entering={FadeInUp.delay(200).duration(400).easing(smoothEasing)} style={styles.detailsPadding}>
          
          <View style={styles.titleRow}>
            <Text style={[styles.productTitle, { color: textColor }]}>{product.name}</Text>
            <View style={styles.actionIconsRow}>
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: cardBg }]} onPress={() => setIsFullScreen(true)}>
                <Ionicons name="expand-outline" size={22} color={textColor} />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: cardBg }]} onPress={handleShare}>
                <Ionicons name="share-outline" size={22} color={textColor} />
              </TouchableOpacity>
            </View>
          </View>

          {avgRating && (
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={16} color="#F59E0B" />
              <Text style={[styles.ratingText, { color: textColor }]}>{avgRating}</Text>
              <Text style={{ color: mutedText, fontSize: 13 }}>({reviews.length} reviews)</Text>
            </View>
          )}

          <View style={styles.pricingRow}>
            <Text style={[styles.newPrice, { color: textColor }]}>Rs. {Number(displayPrice).toLocaleString()}</Text>
            {discount > 0 && (
              <>
                <Text style={[styles.oldPrice, { color: mutedText }]}>Rs. {Number(displayComparePrice).toLocaleString()}</Text>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>{discount}% OFF</Text>
                </View>
              </>
            )}
          </View>
          
          {selectedSize && (
             <Text style={[styles.selectedVariantSubtitle, { color: mutedText }]}>
               Selected: <Text style={{ color: textColor, fontWeight: '700' }}>{selectedSize.label}</Text>
               {' — Rs. '}{Number(selectedSize.price).toLocaleString()}
             </Text>
          )}

          <View style={{ marginTop: 8 }}>
            {product.stock > 0 ? (
              <Text style={{ color: '#22C55E', fontSize: 13, fontWeight: '600' }}>✓ In stock ({product.stock} available)</Text>
            ) : (
              <Text style={{ color: '#EF4444', fontSize: 13, fontWeight: '600' }}>Out of stock</Text>
            )}
          </View>

          {sizePrices.length > 0 && (
            <View style={styles.selectionSection}>
              <Text style={[styles.sectionHeading, { color: textColor }]}>{sectionLabel}</Text>
              <View style={styles.sizesRow}>
                {sizePrices.map((sp: any, idx: number) => {
                  const isSelected = selectedSize?.label === sp.label;
                  return (
                    <TouchableOpacity 
                      key={idx}
                      onPress={() => setSelectedSize(isSelected ? null : sp)}
                      style={[styles.sizePricePill, { backgroundColor: isSelected ? selectedPillBg : unselectedPillBg }]}
                    >
                      <Text style={[styles.sizePricePillLabel, { color: isSelected ? selectedPillText : textColor }]}>
                        {sp.label}
                      </Text>
                      <Text style={[styles.sizePricePillPrice, { color: isSelected ? 'rgba(255,255,255,0.8)' : mutedText }]}>
                        Rs. {Number(sp.price).toLocaleString()}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {sizePrices.length === 0 && plainSizes.length > 0 && (
            <View style={styles.selectionSection}>
              <Text style={[styles.sectionHeading, { color: textColor }]}>Sizes</Text>
              <View style={styles.sizesRow}>
                {plainSizes.map((s: string, idx: number) => {
                  const isSelected = selectedSize?.label === s;
                  return (
                    <TouchableOpacity 
                      key={idx}
                      onPress={() => setSelectedSize(isSelected ? null : { label: s, price: product.price })}
                      style={[styles.sizePill, { backgroundColor: isSelected ? selectedPillBg : unselectedPillBg }]}
                    >
                      <Text style={[styles.sizeText, { color: isSelected ? selectedPillText : unselectedPillText }]}>
                        {s}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* 🚀 Tabs Container with Horizontal Scroll */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 30 }}>
            <View style={styles.tabsContainer}>
               <TouchableOpacity 
                 style={[styles.tabButton, activeTab === 'description' && { backgroundColor: selectedPillBg }]} 
                 onPress={() => setActiveTab('description')}
               >
                 <Text style={[styles.tabText, { color: activeTab === 'description' ? selectedPillText : mutedText }]}>Description</Text>
               </TouchableOpacity>
               
               <TouchableOpacity 
                 style={[styles.tabButton, activeTab === 'reviews' && { backgroundColor: selectedPillBg }]} 
                 onPress={() => setActiveTab('reviews')}
               >
                 <Text style={[styles.tabText, { color: activeTab === 'reviews' ? selectedPillText : mutedText }]}>
                   Reviews {reviews.length > 0 ? `(${reviews.length})` : ''}
                 </Text>
               </TouchableOpacity>

               {/* Virtual Try On Tab */}
               <TouchableOpacity 
                 style={[styles.tabButton, activeTab === 'vto' && { backgroundColor: selectedPillBg }]} 
                 onPress={() => setActiveTab('vto')}
               >
                 <Ionicons name="shirt-outline" size={16} color={activeTab === 'vto' ? selectedPillText : mutedText} style={{ marginRight: 5 }} />
                 <Text style={[styles.tabText, { color: activeTab === 'vto' ? selectedPillText : mutedText }]}>Try On (AI)</Text>
               </TouchableOpacity>
            </View>
          </ScrollView>

          <View style={{ marginTop: 15 }}>
            {activeTab === 'description' && (
              <Text style={[styles.descriptionText, { color: mutedText }]}>
                {product.description || "No description available for this product."}
              </Text>
            )} 
            
            {activeTab === 'reviews' && (
              reviews.length > 0 ? (
                <View style={{ gap: 12 }}>
                  {reviews.map((r: any) => (
                    <View key={r.id} style={[styles.reviewCard, { backgroundColor: cardBg }]}>
                      <View style={{ flexDirection: 'row', gap: 2, marginBottom: 6 }}>
                        {[...Array(5)].map((_, i) => (
                          <Ionicons key={i} name="star" size={14} color={i < (r.rating || 0) ? '#F59E0B' : (isDark ? '#334155' : '#E2E8F0')} />
                        ))}
                      </View>
                      {r.comment && <Text style={{ color: textColor, fontSize: 14, lineHeight: 20 }}>{r.comment}</Text>}
                    </View>
                  ))}
                </View>
              ) : (
                <View style={styles.reviewsEmptyState}>
                  <Ionicons name="chatbubbles-outline" size={32} color={mutedText} />
                  <Text style={{ color: mutedText, marginTop: 10 }}>No reviews yet.</Text>
                </View>
              )
            )}

            {/* 🚀 Virtual Try On UI */}
            {activeTab === 'vto' && (
              <View style={styles.vtoContainer}>
                <Text style={{ color: mutedText, marginBottom: 15, fontSize: 14 }}>
                  Apni photo upload karein aur AI ko jadoo dikhane dein! Perfect quality ke liye roshni wali photo use karein.
                </Text>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
                    <TouchableOpacity style={[styles.vtoUploadBox, { borderColor: personImageUri ? ORANGE : mutedText, backgroundColor: cardBg }]} onPress={pickPersonImage}>
                        {personImageUri ? (
                            <Image source={{ uri: personImageUri }} style={styles.vtoPreviewImage} />
                        ) : (
                            <>
                                <Ionicons name="camera-outline" size={32} color={mutedText} />
                                <Text style={{ color: mutedText, marginTop: 8, fontSize: 12, fontWeight: '600' }}>Your Photo</Text>
                            </>
                        )}
                    </TouchableOpacity>

                    <View style={{ justifyContent: 'center' }}>
                       <Ionicons name="add" size={24} color={mutedText} />
                    </View>

                    <View style={[styles.vtoUploadBox, { borderColor: 'transparent', backgroundColor: cardBg }]}>
                        <Image source={{ uri: images[activeImageIndex] }} style={styles.vtoPreviewImage} />
                        <View style={styles.vtoProductLabel}>
                           <Text style={{ color: '#FFF', fontSize: 10, fontWeight: 'bold' }}>Product</Text>
                        </View>
                    </View>
                </View>

                <TouchableOpacity
                  style={[styles.vtoGenerateBtn, { backgroundColor: isVtoProcessing || !personImageBase64 ? cardBg : ORANGE }]}
                  onPress={handleProcessVTO}
                  disabled={isVtoProcessing || !personImageBase64}
                >
                  {isVtoProcessing ? (
                    <ActivityIndicator color={ORANGE} />
                  ) : (
                    <Text style={[styles.vtoGenerateBtnText, { color: !personImageBase64 ? mutedText : '#FFF' }]}>
                      ✨ Generate Try-On
                    </Text>
                  )}
                </TouchableOpacity>

                {vtoResultImage && (
                    <Animated.View entering={FadeInUp.duration(400)} style={{ marginTop: 25, alignItems: 'center' }}>
                       <Text style={[styles.sectionHeading, { color: textColor, marginBottom: 15 }]}>Your Result</Text>
                       <Image source={{ uri: vtoResultImage }} style={styles.vtoResultImage} resizeMode="cover" />
                    </Animated.View>
                )}
              </View>
            )}
          </View>
        </Animated.View>
      </ScrollView>

      <View style={[styles.bottomActionBar, { backgroundColor: bgColor }]}>
        <TouchableOpacity style={[styles.cartBubble, { backgroundColor: bubbleBg }]} onPress={() => handleAddToCart(false)} disabled={adding || product.stock <= 0} activeOpacity={0.8}>
          {adding ? <ActivityIndicator color="#FFF" /> : <Ionicons name="cart-outline" size={26} color="#FFF" />}
        </TouchableOpacity>

        <View style={[styles.quantityBox, { backgroundColor: cardBg }]}>
          <TouchableOpacity onPress={() => setQuantity(prev => Math.max(1, prev - 1))} style={styles.qtyBtn}>
            <Ionicons name="remove" size={18} color={textColor} />
          </TouchableOpacity>
          <Text style={[styles.qtyText, { color: textColor }]}>{quantity}</Text>
          <TouchableOpacity onPress={() => setQuantity(prev => prev + 1)} style={styles.qtyBtn}>
            <Ionicons name="add" size={18} color={textColor} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.buyNowPill} onPress={() => handleAddToCart(true)} disabled={adding || product.stock <= 0} activeOpacity={0.9}>
          <LinearGradient colors={['#FF7A00', '#FF5E00']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradientFill}>
            <Text style={styles.buyNowText}>Buy Now</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <Modal visible={isFullScreen} transparent={true} animationType="fade" onRequestClose={() => setIsFullScreen(false)}>
        <View style={styles.fullScreenBg}>
          <TouchableOpacity style={styles.closeModalBtn} onPress={() => setIsFullScreen(false)}>
            <Ionicons name="close-circle" size={36} color="#FFFFFF" />
          </TouchableOpacity>
          
          <ScrollView
            ref={fsScrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            contentOffset={{ x: activeImageIndex * width, y: 0 }}
            onMomentumScrollEnd={(e) => setActiveImageIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
            style={{ flex: 1 }}
          >
            {images.map((img: string, i: number) => (
              <View key={i} style={{ width, height: '100%', justifyContent: 'center' }}>
                <Image source={{ uri: img }} style={styles.fullScreenImage} resizeMode="contain" />
              </View>
            ))}
          </ScrollView>

          {images.length > 1 && (
            <View style={styles.fsThumbnailsContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
                {images.map((img: string, idx: number) => {
                  const isActive = activeImageIndex === idx;
                  return (
                    <TouchableOpacity 
                      key={idx} 
                      onPress={() => handleFsThumbnailPress(idx)}
                      style={[styles.fsThumbnailBox, { borderColor: isActive ? ORANGE : 'rgba(255,255,255,0.2)' }]}
                    >
                      <Image source={{ uri: img }} style={styles.fsThumbnailImage} resizeMode="cover" />
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}
        </View>
      </Modal>

      <AlertSheet visible={alertVisible} onClose={() => setAlertVisible(false)} title={alertData.title} message={alertData.message} onConfirm={alertData.confirmText !== 'OK' ? alertData.onConfirm : undefined} confirmText={alertData.confirmText} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  goBackBtn: { marginTop: 20, paddingHorizontal: 20, paddingVertical: 12, backgroundColor: '#FF6B00', borderRadius: 12 },
  goBackText: { color: '#FFF', fontWeight: 'bold' },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 10 },
  headerIconBox: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3 },
  headerTitle: { fontSize: 18, fontWeight: '700' },

  mainImageContainer: { paddingHorizontal: 20, marginTop: 10 },
  mainImage: { width: '100%', height: width * 0.9, borderRadius: 24, backgroundColor: '#E2E8F0' },

  thumbnailList: { paddingHorizontal: 20, marginTop: 15, gap: 12 },
  thumbnailBox: { width: 65, height: 65, borderRadius: 16, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  thumbnailImage: { width: '85%', height: '85%', borderRadius: 10 },

  detailsPadding: { paddingHorizontal: 20, marginTop: 25 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  productTitle: { fontSize: 24, fontWeight: '800', flex: 1, marginRight: 15, lineHeight: 32 },
  actionIconsRow: { flexDirection: 'row', gap: 10 },
  actionBtn: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },

  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  ratingText: { fontSize: 15, fontWeight: '700' },

  pricingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12, flexWrap: 'wrap', gap: 10 },
  newPrice: { fontSize: 28, fontWeight: '900' },
  oldPrice: { fontSize: 16, textDecorationLine: 'line-through', fontWeight: '500' },
  discountBadge: { backgroundColor: 'rgba(239, 68, 68, 0.15)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.3)' },
  discountText: { color: '#EF4444', fontSize: 12, fontWeight: '800' },
  selectedVariantSubtitle: { fontSize: 13, marginTop: 4, fontWeight: '500' },

  selectionSection: { marginTop: 25 },
  sectionHeading: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  sizesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  
  sizePricePill: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 25, alignItems: 'center', minWidth: 90 },
  sizePricePillLabel: { fontSize: 14, fontWeight: '800' },
  sizePricePillPrice: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  
  sizePill: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 25 },
  sizeText: { fontSize: 14, fontWeight: '700' },

  tabsContainer: { flexDirection: 'row', backgroundColor: 'transparent', gap: 10 },
  tabButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20 },
  tabText: { fontSize: 14, fontWeight: '700' },
  descriptionText: { fontSize: 15, lineHeight: 24 },
  reviewsEmptyState: { paddingVertical: 30, alignItems: 'center', justifyContent: 'center' },
  reviewCard: { padding: 14, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },

  bottomActionBar: { position: 'absolute', bottom: 0, width: '100%', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 25, paddingTop: 15, gap: 12 },
  cartBubble: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 5 },
  quantityBox: { flexDirection: 'row', alignItems: 'center', borderRadius: 28, height: 56, paddingHorizontal: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  qtyBtn: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  qtyText: { fontSize: 16, fontWeight: '700', marginHorizontal: 8 },
  buyNowPill: { flex: 1, height: 56, borderRadius: 28, overflow: 'hidden', shadowColor: '#FF6B00', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 8 },
  gradientFill: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  buyNowText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', letterSpacing: 0.5 },

  fullScreenBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)' },
  closeModalBtn: { position: 'absolute', top: 50, right: 25, zIndex: 10, padding: 5 },
  fullScreenImage: { width: '100%', height: '80%' },
  fsThumbnailsContainer: { position: 'absolute', bottom: 40, width: '100%', height: 70 },
  fsThumbnailBox: { width: 60, height: 60, borderRadius: 12, overflow: 'hidden', borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  fsThumbnailImage: { width: '100%', height: '100%' },

  // VTO Specific Styles
  vtoContainer: { paddingVertical: 10 },
  vtoUploadBox: { 
    width: '42%', height: 160, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed',
    justifyContent: 'center', alignItems: 'center', overflow: 'hidden' 
  },
  vtoPreviewImage: { width: '100%', height: '100%', borderRadius: 16 },
  vtoProductLabel: { 
    position: 'absolute', bottom: 10, backgroundColor: 'rgba(0,0,0,0.6)', 
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 
  },
  vtoGenerateBtn: { 
    width: '100%', height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 5, elevation: 3
  },
  vtoGenerateBtnText: { fontSize: 16, fontWeight: '800' },
  vtoResultImage: { width: '100%', height: width * 1.2, borderRadius: 20 },
});
