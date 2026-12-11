/* global jest, globalThis */

// Native modules are not available in Jest, so replace them with in-memory
// fakes. Their data lives on globalThis so tests can inspect it and so it
// survives a simulated app restart (a fresh store reading the same "disk").
globalThis.__asyncStorage = {};
globalThis.__keychain = false;

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async key =>
      key in globalThis.__asyncStorage ? globalThis.__asyncStorage[key] : null,
    ),
    setItem: jest.fn(async (key, value) => {
      globalThis.__asyncStorage[key] = value;
    }),
    removeItem: jest.fn(async key => {
      delete globalThis.__asyncStorage[key];
    }),
    clear: jest.fn(async () => {
      globalThis.__asyncStorage = {};
    }),
  },
}));

jest.mock('react-native-keychain', () => ({
  ACCESSIBLE: {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'AccessibleWhenUnlockedThisDeviceOnly',
  },
  setGenericPassword: jest.fn(async (username, password) => {
    globalThis.__keychain = { username, password };
    return { service: 'test' };
  }),
  getGenericPassword: jest.fn(async () => globalThis.__keychain),
  resetGenericPassword: jest.fn(async () => {
    globalThis.__keychain = false;
    return true;
  }),
}));

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
