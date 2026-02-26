import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { ClerkProvider, useAuth } from '@clerk/clerk-expo';
import * as SecureStore from 'expo-secure-store';

import { tokenCache } from '../lib/tokenCache';
import { ThemeProvider } from '../hooks/useTheme';
import BottomNav from '../components/BottomNav'; // 🚀 BottomNav import kar liya
import "../global.css";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

function InitialLayout() {
  const { isLoaded, isSignedIn } = useAuth();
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
    if (!isLoaded || isFirstLaunch === null) return;

    const inAuthGroup = segments[0] === 'auth';
    const inIndex = segments.length === 0 || segments[0] === 'index'; 

    if (isSignedIn) {
      if (inIndex || inAuthGroup) {
        // 🚀 Seedha home pe redirect
        router.replace('/home'); 
      }
    } else {
      if (isFirstLaunch) {
        if (!inIndex) router.replace('/');
      } else {
        if (!inAuthGroup) router.replace('/auth');
      }
    }
  }, [isSignedIn, isLoaded, isFirstLaunch, segments]);

  if (!isLoaded || isFirstLaunch === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}>
        <ActivityIndicator size="large" color="#FF6B00" />
      </View>
    );
  }

  // 🚀 Logic: Bottom Nav ko Splash ('index') aur Login ('auth') screen par hide karna hai
  const hideBottomNav = segments.length === 0 || segments[0] === 'index' || segments[0] === 'auth';

  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="auth" />
        <Stack.Screen name="home" /> {/* 🚀 Declare kar diya taake crash na ho */}
        <Stack.Screen name="ProductDetail" />
        <Stack.Screen name="StoreDetail" />
      </Stack>

      {/* 🚀 BottomNav Tabhi dikhega jab user Home ya kisi main screen par hoga */}
      {!hideBottomNav && <BottomNav />}
    </View>
  );
}

export default function RootLayout() {
  if (!publishableKey) {
    throw new Error('Missing Publishable Key');
  }

  return (
    <ClerkProvider tokenCache={tokenCache} publishableKey={publishableKey}>
      <ThemeProvider>
        <InitialLayout />
      </ThemeProvider>
    </ClerkProvider>
  );
}

