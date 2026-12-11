import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { createAppAsyncThunk } from '../../app/createAppAsyncThunk';
import { getErrorMessage } from '../../services/errors';
import { authApi } from './api/authApi';
import {
  clearSession,
  loadSession,
  saveSession,
} from './services/tokenStorage';
import type {
  AuthTokens,
  AuthUser,
  LoginRequest,
  StoredSession,
} from './types';

export type AuthStatus = 'restoring' | 'authenticated' | 'unauthenticated';

export interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
}

const initialState: AuthState = {
  status: 'restoring',
  user: null,
  accessToken: null,
  refreshToken: null,
};

const toSession = ({
  accessToken,
  refreshToken,
  ...user
}: AuthUser & AuthTokens): StoredSession => ({
  accessToken,
  refreshToken,
  user: {
    id: user.id,
    username: user.username,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    image: user.image,
  },
});

/** Logs in against DummyJSON and stores the session in the Keychain. */
export const signIn = createAppAsyncThunk<StoredSession, LoginRequest>(
  'auth/signIn',
  async (credentials, { dispatch, rejectWithValue }) => {
    try {
      const response = await dispatch(
        authApi.endpoints.login.initiate(credentials),
      ).unwrap();
      const session = toSession(response);
      await saveSession(session);
      return session;
    } catch (error) {
      const status = (error as FetchBaseQueryError | undefined)?.status;
      if (status === 400 || status === 401) {
        return rejectWithValue('Incorrect username or password.');
      }
      return rejectWithValue(
        getErrorMessage(error, 'Could not sign in. Please try again.'),
      );
    }
  },
);

/** Reads a previously saved session from secure storage on app start. */
export const restoreSession = createAppAsyncThunk<StoredSession | null>(
  'auth/restoreSession',
  async () => loadSession(),
);

/** Clears the Keychain entry and all cached authenticated data. */
export const signOut = createAppAsyncThunk<void>(
  'auth/signOut',
  async (_, { dispatch }) => {
    await clearSession();
    dispatch(authApi.util.resetApiState());
  },
);

/**
 * Checks the restored token with GET /auth/me. An expired token is refreshed once;
 * if that fails the user is signed out. Network errors keep the session so the
 * app still opens offline.
 */
export const validateSession = createAppAsyncThunk<void>(
  'auth/validateSession',
  async (_, { dispatch, getState }) => {
    const request = dispatch(
      authApi.endpoints.me.initiate(undefined, { forceRefetch: true }),
    );
    try {
      await request.unwrap();
      return;
    } catch (error) {
      const status = (error as FetchBaseQueryError).status;
      if (status !== 401 && status !== 403) {
        return;
      }
    } finally {
      request.unsubscribe();
    }

    const { refreshToken, user } = getState().auth;
    if (!refreshToken || !user) {
      await dispatch(signOut());
      return;
    }
    try {
      const tokens = await dispatch(
        authApi.endpoints.refresh.initiate({ refreshToken }),
      ).unwrap();
      await saveSession({ ...tokens, user });
      dispatch(tokensRefreshed(tokens));
    } catch {
      await dispatch(signOut());
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    tokensRefreshed(state, action: PayloadAction<AuthTokens>) {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(signIn.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        if (action.payload) {
          state.status = 'authenticated';
          state.user = action.payload.user;
          state.accessToken = action.payload.accessToken;
          state.refreshToken = action.payload.refreshToken;
        } else {
          state.status = 'unauthenticated';
        }
      })
      .addCase(restoreSession.rejected, state => {
        state.status = 'unauthenticated';
      })
      .addCase(signOut.fulfilled, () => ({
        ...initialState,
        status: 'unauthenticated',
      }))
      .addCase(signOut.rejected, () => ({
        ...initialState,
        status: 'unauthenticated',
      }));
  },
});

export const { tokensRefreshed } = authSlice.actions;
export default authSlice.reducer;
