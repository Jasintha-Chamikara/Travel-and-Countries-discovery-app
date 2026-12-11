import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { CountrySummary } from '../countries/types';

export interface FavouriteCountry extends CountrySummary {
  savedAt: number;
}

export interface FavouritesState {
  /** Newest first. A summary is kept so the tab works without refetching. */
  items: FavouriteCountry[];
  hydrated: boolean;
}

const initialState: FavouritesState = { items: [], hydrated: false };

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    favouriteToggled: {
      reducer(state, action: PayloadAction<FavouriteCountry>) {
        const index = state.items.findIndex(
          item => item.code === action.payload.code,
        );
        if (index >= 0) {
          state.items.splice(index, 1);
        } else {
          state.items.unshift(action.payload);
        }
      },
      prepare(country: CountrySummary) {
        const { code, name, capital, emoji, continent } = country;
        return {
          payload: {
            code,
            name,
            capital,
            emoji,
            continent,
            savedAt: Date.now(),
          },
        };
      },
    },
    favouriteRemoved(state, action: PayloadAction<string>) {
      state.items = state.items.filter(item => item.code !== action.payload);
    },
    favouritesHydrated(state, action: PayloadAction<FavouriteCountry[]>) {
      // Merge so anything favourited before hydration finished is not lost.
      const existing = new Set(state.items.map(item => item.code));
      const restored = action.payload.filter(item => !existing.has(item.code));
      state.items = [...state.items, ...restored];
      state.hydrated = true;
    },
  },
});

export const { favouriteToggled, favouriteRemoved, favouritesHydrated } =
  favouritesSlice.actions;
export default favouritesSlice.reducer;

export const selectFavourites = (state: { favourites: FavouritesState }) =>
  state.favourites.items;

export const selectIsFavourite = (
  state: { favourites: FavouritesState },
  code: string,
) => state.favourites.items.some(item => item.code === code);
