import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

// YML Control theme colors
export const themeColors = {
  light: {
    services: {
      success: '#9EE9C7',
      danger: '#E99EA1',
      warning: '#F4DB93',
      info: '#9ED3E9',
      success2: '#22AF6F',
      danger2: '#CC5155',
      warning2: '#D7A925',
      info2: '#348FB7',
    },
    devices: {
      purple: '#EABAE5',
      violet: '#C09EE9',
      orange: '#F6C6A3',
      green: '#92CEC5',
      purple2: '#C058B7',
      violet2: '#9358DA',
      orange2: '#EE8C45',
      green2: '#24A19C',
    },
    mainBackground: '#ffffff',
    onBackground: '#201A19',
  },
  dark: {
    services: {
      success: '#6BDFAA',
      danger: '#E38286',
      warning: '#F1D074',
      info: '#82C6E3',
      success2: '#097544',
      danger2: '#A4191F',
      warning2: '#99740A',
      info2: '#0C4E6A',
    },
    devices: {
      purple: '#E49BDD',
      violet: '#AE82E3',
      orange: '#F0AA77',
      green: '#6EC0B5',
      purple2: '#85137B',
      violet2: '#501A8F',
      orange2: '#B95105',
      green2: '#03605C',
    },
    mainBackground: '#0B344E',
    onBackground: '#E3E2E6',
  },
  other: {
    light: '#F6F5F5',
    dark: '#0B344E',
  },
};

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) {
      return saved === 'dark';
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const colors = isDark ? themeColors.dark : themeColors.light;

  useEffect(() => {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const toggleTheme = () => setIsDark(prev => !prev);

  return (
    <ThemeContext.Provider value={{ isDark, colors, toggleTheme, themeColors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
