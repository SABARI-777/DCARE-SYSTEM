import React, { createContext, useContext, useState, useEffect } from 'react';

export const DCARE_THEMES = [
  {
    id: 'yrp-light',
    name: 'Warm Editorial',
    tagline: 'Clean Ivory Light (YRP)',
    mode: 'light',
    swatches: ['#FAF9F5', '#FFFFFF', '#C15F3F']
  },
  {
    id: 'yrp-dark',
    name: 'Carbon Terracotta',
    tagline: 'Warm Charcoal Dark (YRP)',
    mode: 'dark',
    swatches: ['#0D0E0D', '#151714', '#E17B58']
  },
  {
    id: 'obsidian',
    name: 'Midnight Blue',
    tagline: 'Executive Slate Dark',
    mode: 'dark',
    swatches: ['#070b14', '#152038', '#2563eb']
  },
  {
    id: 'emerald',
    name: 'Emerald Sentinel',
    tagline: 'Fintech Forest Dark',
    mode: 'dark',
    swatches: ['#040d0b', '#0a1c18', '#059669']
  },
  {
    id: 'daylight',
    name: 'Crisp Daylight',
    tagline: 'Cool White Light',
    mode: 'light',
    swatches: ['#f1f5f9', '#ffffff', '#2563eb']
  }
];

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(() => {
    const saved = localStorage.getItem('dcare_theme');
    return DCARE_THEMES.some((t) => t.id === saved) ? saved : 'yrp-light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dcare_theme', theme);
  }, [theme]);

  const activeTheme = DCARE_THEMES.find((t) => t.id === theme) || DCARE_THEMES[0];

  const setTheme = (id) => {
    if (DCARE_THEMES.some((t) => t.id === id)) {
      setThemeState(id);
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        activeTheme,
        themes: DCARE_THEMES,
        setTheme,
        isLight: activeTheme.mode === 'light'
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
};
