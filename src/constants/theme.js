// Color palette for the banking app
export const Colors = {
  // Primary colors
  primary: '#1a1a2e',
  primaryLight: '#16213e',
  primaryDark: '#0f0f1a',
  
  // Accent colors
  accent: '#e94560',
  accentLight: '#ff6b8a',
  accentDark: '#c73e54',
  
  // Secondary colors
  secondary: '#0f3460',
  secondaryLight: '#1a4a7a',
  
  // Background colors
  background: '#1a1a2e',
  backgroundLight: '#252545',
  cardBackground: '#16213e',
  
  // Text colors
  textPrimary: '#ffffff',
  textSecondary: '#a0a0a0',
  textMuted: '#6b6b6b',
  
  // Status colors
  success: '#4caf50',
  successLight: '#81c784',
  warning: '#ff9800',
  warningLight: '#ffb74d',
  error: '#f44336',
  errorLight: '#e57373',
  info: '#2196f3',
  infoLight: '#64b5f6',
  
  // Border colors
  border: '#333355',
  borderLight: '#444477',
  
  // Overlay
  overlay: 'rgba(0, 0, 0, 0.7)',
  overlayLight: 'rgba(0, 0, 0, 0.5)',
  
  // White and black
  white: '#ffffff',
  black: '#000000',
  
  // Transparent
  transparent: 'transparent',
};

// Typography
export const Typography = {
  fontSizes: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 24,
    xxxl: 32,
    display: 40,
  },
  fontWeights: {
    light: '300',
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
};

// Spacing
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Border radius
export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  round: 9999,
};

// Shadows
export const Shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.37,
    shadowRadius: 7.49,
    elevation: 8,
  },
};

export default {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
};
