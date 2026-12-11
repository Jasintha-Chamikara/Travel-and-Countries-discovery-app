import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/** 'system' follows the OS until the user flips the toggle. */
export type ThemePreference = 'system' | 'light' | 'dark';

export interface ThemeState {
  preference: ThemePreference;
}

const initialState: ThemeState = { preference: 'system' };

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    themePreferenceChanged(state, action: PayloadAction<ThemePreference>) {
      state.preference = action.payload;
    },
    themeHydrated(state, action: PayloadAction<ThemePreference>) {
      state.preference = action.payload;
    },
  },
});

export const { themePreferenceChanged, themeHydrated } = themeSlice.actions;
export default themeSlice.reducer;

export const isThemePreference = (value: unknown): value is ThemePreference =>
  value === 'system' || value === 'light' || value === 'dark';
