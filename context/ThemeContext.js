import React, { createContext, useContext, useState, useMemo, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import baseColors from '../utils/colors';

const THEME_STORAGE_KEY = '@app_theme_mode';

const lightColors = {
  background: baseColors.background,
  backgroundColor: baseColors.background,
  foreground: baseColors.text,
  primary: baseColors.primary,
  primaryForeground: '#ffffff',
  card: '#ffffff',
  border: baseColors.border,
  mutedForeground: baseColors.secondaryText,
  muted: baseColors.muted,
  error: baseColors.error,
  text: baseColors.text,
  success: baseColors.success,
  warning: baseColors.warning,
};

const darkColors = {
  background: baseColors.darkBackground,
  backgroundColor: baseColors.darkBackground,
  foreground: baseColors.darkText,
  primary: baseColors.darkPrimary,
  primaryForeground: '#ffffff',
  card: baseColors.darkBackground,
  border: baseColors.darkBorder,
  mutedForeground: baseColors.darkSecondaryText,
  muted: baseColors.darkMuted,
  error: baseColors.darkError,
  text: baseColors.darkText,
  success: baseColors.darkSuccess,
  warning: baseColors.darkWarning,
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY).then((value) => {
      if (value !== null) setIsDark(value === 'dark');
      setLoaded(true);
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      AsyncStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      colors: isDark ? darkColors : lightColors,
      isDark,
      setTheme: (dark) => {
        setIsDark(!!dark);
        AsyncStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light');
      },
      toggleTheme,
      loaded,
    }),
    [isDark, toggleTheme, loaded]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
