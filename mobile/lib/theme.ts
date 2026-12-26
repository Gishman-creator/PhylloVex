import { DefaultTheme, type Theme } from 'expo-router/react-navigation';

/** Colours for the few places that can't use a class name. The rest live in global.css. */
export const COLORS = { background: '#f1f5ee', forest: '#1f5631', forestDeep: '#143a21', sprout: '#d3e593', ink: '#14291c', white: '#ffffff', placeholder: '#5b6d60' };

export const NAV_THEME: Theme = {
  ...DefaultTheme,
  colors: { background: COLORS.background, border: '#d9e4d5', card: COLORS.white, notification: '#a8431c', primary: COLORS.forest, text: COLORS.ink },
};
