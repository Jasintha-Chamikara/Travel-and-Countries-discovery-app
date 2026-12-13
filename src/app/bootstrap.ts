import { restoreSession, validateSession } from '../features/auth/authSlice';
import { favouritesHydrated } from '../features/favourites/favouritesSlice';
import type { FavouriteCountry } from '../features/favourites/favouritesSlice';
import { readJSON, StorageKeys } from '../services/storage';
import { isThemePreference, themeHydrated } from '../theme/themeSlice';
import { createAppAsyncThunk } from './createAppAsyncThunk';

/**
 * Runs once on launch: restores theme + favourites from AsyncStorage and the
 * session from secure device storage, then validates the token in the background.
 */
export const bootstrapApp = createAppAsyncThunk<void>(
  'app/bootstrap',
  async (_, { dispatch }) => {
    const [theme, favourites] = await Promise.all([
      readJSON<unknown>(StorageKeys.theme),
      readJSON<FavouriteCountry[]>(StorageKeys.favourites),
    ]);
    if (isThemePreference(theme)) {
      dispatch(themeHydrated(theme));
    }
    dispatch(favouritesHydrated(Array.isArray(favourites) ? favourites : []));

    const session = await dispatch(restoreSession()).unwrap();
    if (session) {
      dispatch(validateSession());
    }
  },
);
