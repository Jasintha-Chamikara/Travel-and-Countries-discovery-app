import * as SecureStore from 'expo-secure-store';
import type { StoredSession } from '../types';

/**
 * Secure session storage backed by iOS Keychain / Android Keystore.
 * The tokens and cached profile are stored as one encrypted entry.
 */
const SESSION_KEY = 'com.passport.app.session';

export async function saveSession(session: StoredSession): Promise<void> {
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session), {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function loadSession(): Promise<StoredSession | null> {
  try {
    const stored = await SecureStore.getItemAsync(SESSION_KEY);
    if (!stored) {
      return null;
    }
    const parsed = JSON.parse(stored) as StoredSession;
    return parsed.accessToken && parsed.user ? parsed : null;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}
