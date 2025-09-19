import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeState } from '../types';

interface ThemeContextType extends ThemeState {
  toggleTheme: () => void;
  setPrimaryColor: (color: string) => void;
  setAccentColor: (color: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeState>({
    isDark: false,
    primaryColor: '#7C6FF6',
    accentColor: '#A7F3D0',
  });

  useEffect(() => {
    // Load theme from localStorage
    const savedTheme = localStorage.getItem('echoes-theme');
    if (savedTheme) {
      setTheme(JSON.parse(savedTheme));
    }
  }, []);

  useEffect(() => {
    // Save theme to localStorage
    localStorage.setItem('echoes-theme', JSON.stringify(theme));
    
    // Apply theme to document
    if (theme.isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => ({ ...prev, isDark: !prev.isDark }));
  };

  const setPrimaryColor = (color: string) => {
    setTheme(prev => ({ ...prev, primaryColor: color }));
  };

  const setAccentColor = (color: string) => {
    setTheme(prev => ({ ...prev, accentColor: color }));
  };

  const value: ThemeContextType = {
    ...theme,
    toggleTheme,
    setPrimaryColor,
    setAccentColor,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
