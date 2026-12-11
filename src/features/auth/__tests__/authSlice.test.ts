import * as Keychain from 'react-native-keychain';
import reducer, {
  AuthState,
  restoreSession,
  signOut,
  tokensRefreshed,
} from '../authSlice';
import {
  clearSession,
  loadSession,
  saveSession,
} from '../services/tokenStorage';
import type { StoredSession } from '../types';

const session: StoredSession = {
  accessToken: 'access-1',
  refreshToken: 'refresh-1',
  user: {
    id: 1,
    username: 'emilys',
    email: 'emily@example.com',
    firstName: 'Emily',
    lastName: 'Johnson',
  },
};

const initial: AuthState = reducer(undefined, { type: '@@init' });

describe('auth reducer', () => {
  it('starts in the restoring state', () => {
    expect(initial.status).toBe('restoring');
    expect(initial.accessToken).toBeNull();
  });

  it('becomes authenticated when a session is restored', () => {
    const state = reducer(initial, restoreSession.fulfilled(session, 'req'));
    expect(state.status).toBe('authenticated');
    expect(state.user?.firstName).toBe('Emily');
    expect(state.accessToken).toBe('access-1');
  });

  it('becomes unauthenticated when there is no saved session', () => {
    const state = reducer(initial, restoreSession.fulfilled(null, 'req'));
    expect(state.status).toBe('unauthenticated');
  });

  it('updates tokens on refresh and clears everything on sign out', () => {
    let state = reducer(initial, restoreSession.fulfilled(session, 'req'));
    state = reducer(
      state,
      tokensRefreshed({ accessToken: 'access-2', refreshToken: 'refresh-2' }),
    );
    expect(state.accessToken).toBe('access-2');

    state = reducer(state, signOut.fulfilled(undefined, 'req'));
    expect(state).toEqual({
      status: 'unauthenticated',
      user: null,
      accessToken: null,
      refreshToken: null,
    });
  });
});

describe('tokenStorage', () => {
  it('stores the session in the Keychain, not AsyncStorage', async () => {
    await saveSession(session);
    expect(Keychain.setGenericPassword).toHaveBeenCalledWith(
      'emilys',
      JSON.stringify(session),
      expect.objectContaining({
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      }),
    );
    await expect(loadSession()).resolves.toEqual(session);
  });

  it('returns null after the session is cleared', async () => {
    await saveSession(session);
    await clearSession();
    await expect(loadSession()).resolves.toBeNull();
  });
});
