import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';

// 1. Asli import ko temporary comment kar diya hai taake crash na ho
// import AsyncStorage from '@react-native-async-storage/async-storage';

// 2. Yeh fake in-memory storage hai abhi ke guzare ke liye
let tempStorage: { [key: string]: string } = {};

const AsyncStorage = {
  getItem: async (key: string) => {
    return tempStorage[key] || null;
  },
  setItem: async (key: string, value: string) => {
    tempStorage[key] = value;
  }
};

type ThemeMode = 'system' | 'light' | 'dark';

interface ThemeContextType {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  isDark: boolean;
  cycleTheme: () => void;
  colors: any; // You can define a stricter type for colors if needed
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');

  // Load saved theme on startup
  useEffect(() => {
    const loadTheme = async () => {
      const savedTheme = await AsyncStorage.getItem('themeMode');
      if (savedTheme) setThemeModeState(savedTheme as ThemeMode);
    };
    loadTheme();
  }, []);

  // Save theme on change
  const setThemeMode = async (mode: ThemeMode) => {
    setThemeModeState(mode);
    await AsyncStorage.setItem('themeMode', mode);
  };

  const cycleTheme = () => {
    if (themeMode === 'system') setThemeMode('light');
    else if (themeMode === 'light') setThemeMode('dark');
    else setThemeMode('system');
  };

  const isDark = (themeMode === 'system' ? systemColorScheme : themeMode) === 'dark';

  // Define Colors Here for Global Access
  const colors = {
    bg: isDark ? '#111827' : '#FAFAFA',
    text: isDark ? '#F9FAFB' : '#111827',
    subText: isDark ? '#9CA3AF' : '#6B7280',
    glassBg: isDark ? 'rgba(31, 41, 55, 0.7)' : 'rgba(255, 255, 255, 0.5)',
    glassBorder: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.6)',
    brand: '#F97316',
    // Better Gradients for Dark Mode (More subtle)
    grad1: isDark ? ['rgba(4, 47, 46, 0.8)', '#111827'] : ['#dcfce7', '#FAFAFA'],
    grad2: isDark ? ['rgba(76, 29, 149, 0.6)', '#111827'] : ['#fce7f3', '#FAFAFA'],
    grad3: isDark ? ['rgba(124, 45, 18, 0.7)', '#111827'] : ['#ffedd5', '#FAFAFA'],
    // Highlighters
    hl1: isDark ? 'rgba(52, 211, 153, 0.15)' : 'rgba(74, 222, 128, 0.2)',
    hl2: isDark ? 'rgba(244, 114, 182, 0.15)' : 'rgba(236, 72, 153, 0.2)',
    hl3: isDark ? 'rgba(251, 146, 60, 0.15)' : 'rgba(249, 115, 22, 0.2)',
  };

  return (
    <ThemeContext.Provider value={{ themeMode, setThemeMode, isDark, cycleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};

