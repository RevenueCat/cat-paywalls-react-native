import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';
import { useColorScheme } from 'react-native';

/** Same tokens as the Compose sample's CatArticleColors (light and dark). */
const lightColors = {
  primary: '#F2545B',
  background: '#F4EBF4',
  backgroundLight: '#D0C7C7',
  backgroundDark: '#FFFFFF',
  /** Main text color. Named like the Compose token, so it inverts in dark mode. */
  black: '#000000',
  white: '#FFFFFF',
  white56: 'rgba(0, 0, 0, 0.56)',
  white70: 'rgba(0, 0, 0, 0.70)',
};

const darkColors: typeof lightColors = {
  primary: '#F2545B',
  background: '#2B292B',
  backgroundLight: '#424242',
  backgroundDark: '#212121',
  black: '#FFFFFF',
  white: '#000000',
  white56: 'rgba(255, 255, 255, 0.56)',
  white70: 'rgba(255, 255, 255, 0.70)',
};

export type CatColors = typeof lightColors;

/** Colors that do not change with the color scheme. */
export const fixedColors = {
  absoluteWhite: '#FFFFFF',
  absoluteBlack: '#000000',
  scrim: 'rgba(0, 0, 0, 0.65)',
  primaryTint: 'rgba(242, 84, 91, 0.10)',
  limitBackground: '#FFF3CD',
  limitText: '#856404',
  gold: '#FFD700',
  goldTint: 'rgba(255, 215, 0, 0.15)',
  green: '#4CAF50',
  greenTint: 'rgba(76, 175, 80, 0.10)',
  gray: '#888888',
  lightGrayTint: 'rgba(204, 204, 204, 0.20)',
  error: '#D32F2F',
};

export function useCatColors(): CatColors {
  return useColorScheme() === 'dark' ? darkColors : lightColors;
}

export function useNavigationTheme(): Theme {
  const dark = useColorScheme() === 'dark';
  const colors = dark ? darkColors : lightColors;
  const base = dark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.primary,
      text: fixedColors.absoluteWhite,
    },
  };
}
