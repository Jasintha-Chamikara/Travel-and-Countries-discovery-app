import type { LinkingOptions } from '@react-navigation/native';
import * as Linking from 'expo-linking';
import {
  COUNTRY_PATH,
  LINK_PREFIX,
  normaliseCountryCode,
} from '../features/share/deepLink';
import type { RootStackParamList } from './types';

/**
 * Maps passport:// URLs onto the navigator tree.
 *
 *   passport://country/LK  ->  Main > HomeTab > [Countries, CountryDetails { code: 'LK' }]
 *
 * `initialRouteName` puts Countries underneath Details so Back still works
 * after a cold start from a link.
 */
export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [Linking.createURL('/'), LINK_PREFIX],
  config: {
    screens: {
      Login: 'login',
      Register: 'register',
      Main: {
        screens: {
          HomeTab: {
            initialRouteName: 'Countries',
            screens: {
              Countries: 'countries',
              CountryDetails: {
                path: `${COUNTRY_PATH}/:code`,
                parse: { code: (code: string) => normaliseCountryCode(code) },
              },
            },
          },
          FavouritesTab: {
            screens: { Favourites: 'favourites' },
          },
          ProfileTab: 'profile',
        },
      },
    },
  },
};
