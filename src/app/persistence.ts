import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import {
  favouriteRemoved,
  favouriteToggled,
} from '../features/favourites/favouritesSlice';
import type { FavouritesState } from '../features/favourites/favouritesSlice';
import { StorageKeys, writeJSON } from '../services/storage';
import { themePreferenceChanged } from '../theme/themeSlice';
import type { ThemeState } from '../theme/themeSlice';

interface PersistedState {
  favourites: FavouritesState;
  theme: ThemeState;
}

/**
 * Writes favourites and the theme preference to AsyncStorage whenever the
 * user changes them. Hydration actions are not listened to, so restoring
 * state never triggers a redundant write.
 */
export function createPersistenceListener() {
  const listener = createListenerMiddleware();

  listener.startListening({
    matcher: isAnyOf(favouriteToggled, favouriteRemoved),
    effect: async (_action, api) => {
      const { favourites } = api.getState() as PersistedState;
      await writeJSON(StorageKeys.favourites, favourites.items);
    },
  });

  listener.startListening({
    actionCreator: themePreferenceChanged,
    effect: async action => {
      await writeJSON(StorageKeys.theme, action.payload);
    },
  });

  return listener;
}
