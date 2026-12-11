import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector } from '../app/hooks';
import { LoginScreen } from '../features/auth/screens/LoginScreen';
import { RegisterScreen } from '../features/auth/screens/RegisterScreen';
import { MainTabs } from './MainTabs';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Auth flow and app flow are separate screen groups: only one is mounted
 * at a time, so a signed-out user can never reach app screens.
 *
 * 'lastUnhandled' remembers a deep link that arrived while signed out and
 * opens it as soon as the user signs in.
 */
export function RootNavigator() {
  const isSignedIn = useAppSelector(
    state => state.auth.status === 'authenticated',
  );

  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      UNSTABLE_routeNamesChangeBehavior="lastUnhandled"
    >
      {isSignedIn ? (
        <Stack.Screen name="Main" component={MainTabs} />
      ) : (
        <Stack.Group screenOptions={{ animationTypeForReplace: 'pop' }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
}
