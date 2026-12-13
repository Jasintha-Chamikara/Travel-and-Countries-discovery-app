/* global jest, globalThis */

// Native modules are not available in Jest, so replace them with in-memory
// fakes. Their data lives on globalThis so tests can inspect it and so it
// survives a simulated app restart (a fresh store reading the same "disk").
globalThis.__asyncStorage = {};
globalThis.__secureStore = {};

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

jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
  setItemAsync: jest.fn(async (key, value) => {
    globalThis.__secureStore[key] = value;
  }),
  getItemAsync: jest.fn(async key => globalThis.__secureStore[key] ?? null),
  deleteItemAsync: jest.fn(async key => {
    delete globalThis.__secureStore[key];
  }),
}));

jest.mock('expo-linking', () => ({
  createURL: jest.fn(path => `exp://127.0.0.1:8081/--/${path.replace(/^\//, '')}`),
}));

jest.mock('@expo/vector-icons', () => ({
  Feather: () => null,
}));

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
