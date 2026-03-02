import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

// 🚀 KindeAuthProvider
import { KindeAuthProvider, useKindeAuth } from '@kinde/expo';

import { ThemeProvider } from '../hooks/useTheme';
import BottomNav from '../components/BottomNav'; 
import { CartProvider } from '../context/CartContext'; // 🛒 Yahan CartProvider import kiya
import "../global.css";

function InitialLayout() {
  const { isAuthenticated, isLoading } = useKindeAuth(); 

  const segments = useSegments();
  const router = useRouter();

  const [isFirstLaunch, setIsFirstLaunch] = useState<boolean | null>(null);

  useEffect(() => {
    const checkLaunchStatus = async () => {
      try {
        const hasLaunched = await SecureStore.getItemAsync('appHasLaunched');
        if (hasLaunched === null) {
          await SecureStore.setItemAsync('appHasLaunched', 'true');
          setIsFirstLaunch(true);
        } else {
          setIsFirstLaunch(false);
        }
      } catch (error) {
        setIsFirstLaunch(false);
      }
    };
    checkLaunchStatus();
  }, []);

  useEffect(() => {
    if (isLoading || isFirstLaunch === null) return;

    const inAuthGroup = segments[0] === 'auth';
    const inIndex = segments.length === 0 || segments[0] === 'index'; 

    if (isAuthenticated) {
      // Agar user login hai aur splash/auth par jaye, tu fauran home pe bhejo
      if (inIndex || inAuthGroup) {
        router.replace('/home'); 
      }
    } else {
      // 1. Agar user bina login kiye Home ya kisi aur tab par jane ki koshish kare:
      if (!inIndex && !inAuthGroup) {
        router.replace(isFirstLaunch ? '/' : '/auth');
      } 
      // 2. Agar user purana hai (First Launch nahi) aur Splash (index) par aaye, toh direct Auth pe bhejo:
      else if (!isFirstLaunch && inIndex) {
        router.replace('/auth');
      }
    }
  }, [isAuthenticated, isLoading, isFirstLaunch, segments]);

  if (isLoading || isFirstLaunch === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}>
        <ActivityIndicator size="large" color="#FF6B00" />
      </View>
    );
  }

  // 🛒 Cart screen par bottom nav hide karne ke liye 'cart' ko array me check karwa diya
  const hideBottomNav = segments.length === 0 || segments[0] === 'index' || segments[0] === 'auth' || segments.includes('cart');

  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="auth" />
        <Stack.Screen name="home" /> 
        <Stack.Screen name="ProductDetail" />
        <Stack.Screen name="StoreDetail" />
        <Stack.Screen name="cart" /> {/* 🛒 Yahan cart route ka izafa kiya */}
      </Stack>

      {!hideBottomNav && <BottomNav />}
    </View>
  );
}

export default function RootLayout() {
  return (
    <KindeAuthProvider
      config={{
        domain: process.env.EXPO_PUBLIC_KINDE_ISSUER_URL!,
        clientId: process.env.EXPO_PUBLIC_KINDE_CLIENT_ID!,
        scopes: "openid profile email offline",
      }}
    >
      {/* 🛒 App ko CartProvider se wrap kar diya */}
      <CartProvider>
        <ThemeProvider>
          <InitialLayout />
        </ThemeProvider>
      </CartProvider>
    </KindeAuthProvider>
  );
}
