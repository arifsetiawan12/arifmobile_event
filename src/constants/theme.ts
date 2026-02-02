export const COLORS = {
  // Primary Colors
  primary: '#8B5CF6',
  primaryDark: '#A855F7',
  primaryLight: '#EC4899',
  
  // Secondary Colors
  secondary: '#FF6B6B',
  secondaryDark: '#FF5252',
  secondaryLight: '#FF8A80',
  
  // Accent Colors
  accent: '#4ECDC4',
  accentDark: '#26A69A',
  accentLight: '#80CBC4',
  
  // Neutral Colors
  background: '#F8FAFF',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  
  // Text Colors
  textPrimary: '#2C3E50',
  textSecondary: '#5D6D7E',
  textTertiary: '#7F8C8D',
  textLight: '#BDC3C7',
  
  // Status Colors
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',
  
  // Overlay Colors
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',
  
  // Border Colors
  border: '#E1E8ED',
  borderLight: '#F0F3F7',
  
  // Shadow Colors
  shadow: '#000000',
};

export const GRADIENTS = {
  primary: [COLORS.primary, COLORS.primaryDark, COLORS.primaryLight],
  secondary: [COLORS.secondary, COLORS.secondaryDark],
  accent: [COLORS.accent, COLORS.accentDark],
  card: ['rgba(255,255,255,0.95)', 'rgba(255,255,255,1)'],
  overlay: ['rgba(0,0,0,0)', 'rgba(0,0,0,0.5)'],
};

export const TYPOGRAPHY = {
  // Font Sizes
  xs: 10,
  sm: 12,
  base: 14,
  lg: 16,
  xl: 18,
  '2xl': 20,
  '3xl': 24,
  '4xl': 32,
  '5xl': 42,
  
  // Font Weights
  light: '300' as const,
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  full: 9999,
};

export const SHADOWS = {
  sm: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  xl: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const THEME = {
  colors: COLORS,
  gradients: GRADIENTS,
  typography: TYPOGRAPHY,
  spacing: SPACING,
  borderRadius: BORDER_RADIUS,
  shadows: SHADOWS,
};