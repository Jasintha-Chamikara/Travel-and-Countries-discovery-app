module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|expo-linking|expo-secure-store|@expo(nent)?/.*|@react-navigation/.*|@react-native-async-storage/async-storage|immer|@reduxjs/toolkit|redux|react-redux|reselect)/)',
  ],
  testPathIgnorePatterns: ['/node_modules/', '/android/', '/ios/'],
};
