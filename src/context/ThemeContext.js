import React, { createContext, useState, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Colors from '../constants/Colors';

const THEME_KEY = '@servicely_dark_theme';

export const ThemeContext = createContext({});

export const getThemeColors = (isDark) => ({
  ...Colors,
  background: isDark ? Colors.dark.background : Colors.light.background,
  card: isDark ? Colors.dark.card : Colors.light.card,
  text: isDark ? Colors.dark.text : Colors.light.text,
  textSecondary: isDark ? Colors.dark.textSecondary : Colors.light.textSecondary,
  textMuted: isDark ? Colors.dark.textMuted : Colors.light.textMuted,
  border: isDark ? Colors.dark.border : Colors.light.border,
  headerBg: isDark ? Colors.dark.card : Colors.white,
  inputBg: isDark ? Colors.dark.background : Colors.gray100,
  tabBarBg: isDark ? Colors.dark.card : Colors.white,
});

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const stored = await AsyncStorage.getItem(THEME_KEY);
        if (stored !== null) {
          setIsDark(stored === 'true');
        }
      } catch (err) {
        console.error('Failed to load theme preference:', err);
      } finally {
        setIsReady(true);
      }
    };
    loadTheme();
  }, []);

  const toggleTheme = async (value) => {
    const next = typeof value === 'boolean' ? value : !isDark;
    setIsDark(next);
    try {
      await AsyncStorage.setItem(THEME_KEY, String(next));
    } catch (err) {
      console.error('Failed to save theme preference:', err);
    }
  };

  const theme = useMemo(() => getThemeColors(isDark), [isDark]);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, theme, isReady }}>
      {children}
    </ThemeContext.Provider>
  );
};
