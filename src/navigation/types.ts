import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/** Details receives only the item ID; the screen fetches its own data. */
export type CountryDetailsParams = { code: string };

export type HomeStackParamList = {
  Countries: undefined;
  CountryDetails: CountryDetailsParams;
};

export type FavouritesStackParamList = {
  Favourites: undefined;
  CountryDetails: CountryDetailsParams;
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  Login: { registeredUsername?: string } | undefined;
  Register: undefined;
  Main: NavigatorScreenParams<MainTabParamList>;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type MainTabScreenProps<T extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, T>,
    RootStackScreenProps<keyof RootStackParamList>
  >;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<HomeStackParamList, T>,
    MainTabScreenProps<'HomeTab'>
  >;

export type FavouritesStackScreenProps<
  T extends keyof FavouritesStackParamList,
> = CompositeScreenProps<
  NativeStackScreenProps<FavouritesStackParamList, T>,
  MainTabScreenProps<'FavouritesTab'>
>;

/** CountryDetails is mounted in both the Home and Favourites stacks. */
export type CountryDetailsScreenProps =
  | HomeStackScreenProps<'CountryDetails'>
  | FavouritesStackScreenProps<'CountryDetails'>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
