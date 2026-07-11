/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const accentLime = '#C6F135';
const neutralNearBlack = '#0A0A0A';
const neutralOffWhite = '#F7F7F5';

export const Colors = {
  light: {
    text: neutralNearBlack,
    background: neutralOffWhite,
    tint: neutralNearBlack, // On light surface, active tab or text icon tint can be sharp black or lime
    accent: accentLime,
    card: '#FFFFFF',
    icon: '#707070',
    tabIconDefault: '#888888',
    tabIconSelected: neutralNearBlack,
  },
  dark: {
    text: neutralOffWhite,
    background: neutralNearBlack,
    tint: accentLime,
    accent: accentLime,
    card: '#151515',
    icon: '#888888',
    tabIconDefault: '#666666',
    tabIconSelected: accentLime,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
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
