import { ColorSchemeName } from 'react-native';

export type AppTheme = {
  scheme: 'light' | 'dark';
  colors: {
    bg: string;
    card: string;
    text: string;
    muted: string;
    border: string;
    primary: string;
    primaryText: string;
    success: string;
    danger: string;
    warning: string;
  };
  radius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
};

export function getTheme(scheme: ColorSchemeName): AppTheme {
  const isDark = scheme === 'dark';
  return {
    scheme: isDark ? 'dark' : 'light',
    colors: {
      bg: isDark ? '#0B1220' : '#F6F7FB',
      card: isDark ? '#111B2E' : '#FFFFFF',
      text: isDark ? '#ECF1FF' : '#0E1430',
      muted: isDark ? '#A7B0C8' : '#5A6485',
      border: isDark ? 'rgba(255,255,255,0.10)' : 'rgba(10,20,50,0.10)',
      primary: '#6D28D9',
      primaryText: '#FFFFFF',
      success: '#10B981',
      danger: '#EF4444',
      warning: '#F59E0B',
    },
    radius: {
      sm: 10,
      md: 14,
      lg: 18,
      xl: 24,
    },
  };
}
