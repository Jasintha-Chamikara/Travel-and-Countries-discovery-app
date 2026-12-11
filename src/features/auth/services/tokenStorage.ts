import * as Keychain from 'react-native-keychain';
import type { StoredSession } from '../types';

/**
 * Secure session storage backed by the iOS Keychain / Android Keystore.
 * The tokens (and the cached profile) are stored as one encrypted entry.
 */
const SERVICE = 'com.passport.app.session';

export async function saveSession(session: StoredSession): Promise<void> {
  await Keychain.setGenericPassword(
    session.user.username,
    JSON.stringify(session),
    {
      service: SERVICE,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    },
  );
}

export async function loadSession(): Promise<StoredSession | null> {
  try {
    const credentials = await Keychain.getGenericPassword({ service: SERVICE });
    if (!credentials) {
      return null;
    }
    const parsed = JSON.parse(credentials.password) as StoredSession;
    return parsed.accessToken && parsed.user ? parsed : null;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await Keychain.resetGenericPassword({ service: SERVICE });
}
