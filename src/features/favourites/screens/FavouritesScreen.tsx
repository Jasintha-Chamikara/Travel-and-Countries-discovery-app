import React, { useCallback } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { MessageState } from '../../../components/StateView';
import { useTheme } from '../../../theme/useTheme';
import type { FavouritesStackScreenProps } from '../../../navigation/types';
import { CountryCard } from '../../countries/components/CountryCard';
import type { CountrySummary } from '../../countries/types';
import { getColumnCount } from '../../countries/utils/countryUtils';
import {
  favouriteRemoved,
  FavouriteCountry,
  selectFavourites,
} from '../favouritesSlice';

export function FavouritesScreen({
  navigation,
}: FavouritesStackScreenProps<'Favourites'>) {
  const { colors, spacing, typography } = useTheme();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();
  const favourites = useAppSelector(selectFavourites);
  const columns = getColumnCount(width);

  const openDetails = useCallback(
    (code: string) => navigation.navigate('CountryDetails', { code }),
    [navigation],
  );
  const remove = useCallback(
    (country: CountrySummary) => dispatch(favouriteRemoved(country.code)),
    [dispatch],
  );

  const renderItem = useCallback(
    ({ item }: { item: FavouriteCountry }) => (
      <View style={{ width: `${100 / columns}%`, padding: spacing.xs }}>
        <CountryCard
          country={item}
          isFavourite
          onPress={openDetails}
          onToggleFavourite={remove}
        />
      </View>
    ),
    [columns, openDetails, remove, spacing.xs],
  );

  return (
    <FlatList
      key={`favourites-${columns}`}
      testID="favourites-list"
      style={{ backgroundColor: colors.background }}
      data={favourites}
      numColumns={columns}
      keyExtractor={item => item.code}
      renderItem={renderItem}
      contentContainerStyle={[styles.content, { padding: spacing.md }]}
      ListHeaderComponent={
        favourites.length > 0 ? (
          <Text
            style={[
              typography.caption,
              { color: colors.textMuted, padding: spacing.xs },
            ]}
          >
            {favourites.length} saved{' '}
            {favourites.length === 1 ? 'country' : 'countries'} · tap the heart
            to remove
          </Text>
        ) : undefined
      }
      ListEmptyComponent={
        <MessageState
          testID="favourites-empty"
          icon="heart"
          title="No favourites yet"
          message="Tap the heart on any country to save it for your travel wishlist."
          actionLabel="Explore countries"
          onAction={() =>
            navigation.navigate('HomeTab', { screen: 'Countries' })
          }
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, width: '100%', maxWidth: 1200, alignSelf: 'center' },
});
