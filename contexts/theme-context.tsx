import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { appThemes, AppTheme, AppThemeName } from '@/constants/apotek-theme';

type ThemeContextValue = {
  theme: AppThemeName;
  appTheme: AppTheme;
  colors: AppTheme['colors'];
  isLoading: boolean;
  toggleTheme: () => Promise<void>;
};

const THEME_KEY = '@apotek_theme';

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: PropsWithChildren) {
  const [theme, setTheme] = useState<AppThemeName>('light');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function restoreTheme() {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_KEY);
        if (savedTheme === 'light' || savedTheme === 'dark') {
          setTheme(savedTheme);
        }
      } catch (error) {
        console.log('Gagal memuat tema:', error);
      } finally {
        setIsLoading(false);
      }
    }

    restoreTheme();
  }, []);

  const toggleTheme = useCallback(async () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    await AsyncStorage.setItem(THEME_KEY, nextTheme);
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      appTheme: appThemes[theme],
      colors: appThemes[theme].colors,
      isLoading,
      toggleTheme,
    }),
    [isLoading, theme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }

  return context;
}
