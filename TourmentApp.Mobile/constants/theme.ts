import { Platform } from 'react-native';

const tintColorLight = '#8a2be2';
const tintColorDark = '#f0f0f5';

export const Colors = {
  light: {
    text: '#0d0d1a',
    background: '#f0f0f5',
    tint: tintColorLight,
    icon: '#0d0d1a',
    tabIconDefault: '#0d0d1a',
    tabIconSelected: tintColorLight,
    primary: '#8a2be2',
    secondary: '#4a1e9e',
    accent: '#ff3864',
    surface: '#ffffff',
    success: '#00cc99',
    card: '#ffffff',
  },
  dark: {
    text: '#f0f0f5',
    background: '#0d0d1a',
    tint: tintColorDark,
    icon: '#f0f0f5',
    tabIconDefault: '#f0f0f5',
    tabIconSelected: '#8a2be2',
    primary: '#8a2be2',
    secondary: '#4a1e9e',
    accent: '#ff3864',
    surface: '#1a1a2e',
    success: '#00cc99',
    card: 'rgba(26, 26, 46, 0.7)',
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});