export type AppThemeName = 'light' | 'dark';

export type AppTheme = {
  mode: AppThemeName;
  colors: {
    background: string;
    surface: string;
    surfaceAlt: string;
    text: string;
    muted: string;
    border: string;
    primary: string;
    primarySoft: string;
    primaryText: string;
    danger: string;
    dangerSoft: string;
    warning: string;
    success: string;
    shadow: string;
  };
};

const lightColors = {
  background: '#eef7f4',
  surface: '#ffffff',
  surfaceAlt: '#f5faf8',
  text: '#0f172a',
  muted: '#64748b',
  border: '#d7e7e2',
  primary: '#0f766e',
  primarySoft: '#ccfbf1',
  primaryText: '#ffffff',
  danger: '#b91c1c',
  dangerSoft: '#fee2e2',
  warning: '#b45309',
  success: '#15803d',
  shadow: 'rgba(15, 23, 42, 0.08)',
};

const darkColors = {
  background: '#091311',
  surface: '#10201d',
  surfaceAlt: '#162c27',
  text: '#ecfdf5',
  muted: '#9fb5ad',
  border: '#24423b',
  primary: '#2dd4bf',
  primarySoft: '#134e4a',
  primaryText: '#06221f',
  danger: '#f87171',
  dangerSoft: '#3b1418',
  warning: '#fbbf24',
  success: '#86efac',
  shadow: 'rgba(0, 0, 0, 0.24)',
};

export const appThemes: Record<AppThemeName, AppTheme> = {
  light: {
    mode: 'light',
    colors: lightColors,
  },
  dark: {
    mode: 'dark',
    colors: darkColors,
  },
};
