/**
 * MathLens Design System / Theme
 * Friendly, colourful, student-focused educational palette.
 */
import { Platform } from 'react-native';

export const colors = {
  background: '#F4F7FF',
  card: '#FFFFFF',
  surfaceAlt: '#EEF2FF',
  primary: '#4F46E5',
  primaryDark: '#3730A3',
  primaryLight: '#E0E7FF',
  secondary: '#06B6D4',
  secondaryLight: '#CFFAFE',
  accent: '#F59E0B',
  accentLight: '#FEF3C7',
  text: '#1E293B',
  mutedText: '#64748B',
  border: '#E2E8F0',
  inputBackground: '#F8FAFC',
  white: '#FFFFFF',
  overlay: 'rgba(15, 23, 42, 0.45)',

  // Semantic status colours
  success: '#16A34A',
  successLight: '#DCFCE7',
  warning: '#EA580C',
  warningLight: '#FFEDD5',
  danger: '#DC2626',
  dangerLight: '#FEE2E2',

  // Topic palette
  topics: {
    Algebra: '#7C3AED',
    Geometry: '#0891B2',
    Arithmetic: '#2563EB',
    Fractions: '#D97706',
    Equations: '#DB2777',
    General: '#475569',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const borderRadius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
};

export const fontSizes = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 30,
  display: 38,
};

export const fontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
};

export const shadows = {
  sm: Platform.select({
    ios: {
      shadowColor: '#1E293B',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
    },
    android: {
      elevation: 2,
    },
    default: {
      shadowColor: '#1E293B',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
    },
  }),
  md: Platform.select({
    ios: {
      shadowColor: '#312E81',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
    },
    android: {
      elevation: 4,
    },
    default: {
      shadowColor: '#312E81',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
    },
  }),
  lg: Platform.select({
    ios: {
      shadowColor: '#4F46E5',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.22,
      shadowRadius: 16,
    },
    android: {
      elevation: 8,
    },
    default: {
      shadowColor: '#4F46E5',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.22,
      shadowRadius: 16,
    },
  }),
};

const theme = {
  colors,
  spacing,
  borderRadius,
  fontSizes,
  fontWeights,
  shadows,
};

export default theme;
