import React, { useEffect, useMemo } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { LoadingState } from '../components/StateView';
import { linking } from '../navigation/linking';
import { toNavigationTheme } from '../navigation/navigationTheme';
import { RootNavigator } from '../navigation/RootNavigator';
import { useTheme } from '../theme/useTheme';
import { bootstrapApp } from './bootstrap';
import { useAppDispatch, useAppSelector } from './hooks';
import { AppStore, store } from './store';

function AppShell() {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const isRestoring = useAppSelector(
    state => state.auth.status === 'restoring',
  );
  const navigationTheme = useMemo(() => toNavigationTheme(theme), [theme]);

  useEffect(() => {
    dispatch(bootstrapApp());
  }, [dispatch]);

  return (
    <>
      <StatusBar
        barStyle={theme.scheme === 'dark' ? 'light-content' : 'dark-content'}
      />
      {isRestoring ? (
        // NavigationContainer mounts only after the session is known, so an
        // incoming deep link is resolved against the correct auth state.
        <View
          style={[styles.flex, { backgroundColor: theme.colors.background }]}
        >
          <LoadingState label="Starting Passport…" />
        </View>
      ) : (
        <NavigationContainer linking={linking} theme={navigationTheme}>
          <RootNavigator />
        </NavigationContainer>
      )}
    </>
  );
}

export function AppRoot({ appStore }: { appStore: AppStore }) {
  return (
    <Provider store={appStore}>
      <SafeAreaProvider>
        <AppShell />
      </SafeAreaProvider>
    </Provider>
  );
}

export default function App() {
  return <AppRoot appStore={store} />;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
