import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import authReducer from '../features/auth/authSlice';
import { authApi } from '../features/auth/api/authApi';
import { countriesApi } from '../features/countries/api/countriesApi';
import favouritesReducer from '../features/favourites/favouritesSlice';
import themeReducer from '../theme/themeSlice';
import { createPersistenceListener } from './persistence';

export const rootReducer = combineReducers({
  auth: authReducer,
  favourites: favouritesReducer,
  theme: themeReducer,
  [authApi.reducerPath]: authApi.reducer,
  [countriesApi.reducerPath]: countriesApi.reducer,
});

/** A factory, so tests (and app restarts in tests) can get a fresh store. */
export function createAppStore() {
  const store = configureStore({
    reducer: rootReducer,
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware()
        .prepend(createPersistenceListener().middleware)
        .concat(authApi.middleware, countriesApi.middleware),
  });
  // Enables refetchOnFocus / refetchOnReconnect behaviours.
  setupListeners(store.dispatch);
  return store;
}

export const store = createAppStore();

export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = AppStore['dispatch'];
