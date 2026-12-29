import React, { createContext, useContext, useState, useEffect } from 'react';

export const DCARE_THEMES = [
  {
    id: 'obsidian',
    name: 'Midnight Obsidian',
    tagline: 'Executive Blue Dark',
    mode: 'dark',
    swatches: ['#060a14', '#2563eb', '#4f46e5']
  },
  {
    id: 'emerald',
    name: 'Emerald Sentinel',
    tagline: 'Fintech Forest Dark',
    mode: 'dark',
    swatches: ['#040d0b', '#059669', '#0d9488']
  },
  {
    id: 'aurora',
    name: 'Aurora Violet',
    tagline: 'AI Lab Cosmos Dark',
    mode: 'dark',
    swatches: ['#080514', '#7c3aed', '#c026d3']
  },
  {
    id: 'copper',
    name: 'Executive Gold',
    tagline: 'Obsidian Amber Dark',
    mode: 'dark',
    swatches: ['#0d0a07', '#d97706', '#ea580c']
  },
  {
    id: 'daylight',
    name: 'Crisp Daylight',
    tagline: 'Clean Enterprise Light',
    mode: 'light',
    swatches: ['#f1f5f9', '#ffffff', '#2563eb']
  }
];

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(() => {
    const saved = localStorage.getItem('dcare_theme');
    return DCARE_THEMES.some((t) => t.id === saved) ? saved : 'obsidian';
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
