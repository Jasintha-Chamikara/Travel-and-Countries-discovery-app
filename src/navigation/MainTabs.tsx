import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Icon, IconName } from '../components/Icon';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { useAppSelector } from '../app/hooks';
import { FavouritesStack, HomeStack } from './stacks';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const tabIcon =
  (name: IconName) =>
  ({ color, size }: { color: string; size: number }) =>
    <Icon name={name} color={color} size={size} />;

export function MainTabs() {
  const favouriteCount = useAppSelector(state => state.favourites.items.length);

  return (
    <Tab.Navigator screenOptions={{ tabBarHideOnKeyboard: true }}>
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={{
          title: 'Explore',
          headerShown: false,
          tabBarIcon: tabIcon('compass'),
        }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesStack}
        options={{
          title: 'Favourites',
          headerShown: false,
          tabBarIcon: tabIcon('heart'),
          tabBarBadge: favouriteCount > 0 ? favouriteCount : undefined,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Profile', tabBarIcon: tabIcon('user') }}
      />
    </Tab.Navigator>
  );
}
