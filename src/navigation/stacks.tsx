import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CountriesScreen } from '../features/countries/screens/CountriesScreen';
import { CountryDetailsScreen } from '../features/countries/screens/CountryDetailsScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import type { FavouritesStackParamList, HomeStackParamList } from './types';

const Home = createNativeStackNavigator<HomeStackParamList>();
const Favourites = createNativeStackNavigator<FavouritesStackParamList>();

export function HomeStack() {
  return (
    <Home.Navigator>
      <Home.Screen
        name="Countries"
        component={CountriesScreen}
        options={{ title: 'Explore' }}
      />
      <Home.Screen
        name="CountryDetails"
        component={CountryDetailsScreen}
        options={{ title: '', headerBackButtonDisplayMode: 'minimal' }}
      />
    </Home.Navigator>
  );
}

export function FavouritesStack() {
  return (
    <Favourites.Navigator>
      <Favourites.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={{ title: 'Favourites' }}
      />
      <Favourites.Screen
        name="CountryDetails"
        component={CountryDetailsScreen}
        options={{ title: '', headerBackButtonDisplayMode: 'minimal' }}
      />
    </Favourites.Navigator>
  );
}
