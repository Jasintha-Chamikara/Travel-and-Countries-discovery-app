import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useAppSelector } from '../app/hooks';
import { buildTheme, ColorScheme, Theme } from './tokens';

export const useColorSchemeName = (): ColorScheme => {
  const system = useColorScheme();
  const preference = useAppSelector(state => state.theme.preference);
  if (preference === 'system') {
    return system === 'dark' ? 'dark' : 'light';
  }
  return preference;
};

export const useTheme = (): Theme => {
  const scheme = useColorSchemeName();
  return useMemo(() => buildTheme(scheme), [scheme]);
};
