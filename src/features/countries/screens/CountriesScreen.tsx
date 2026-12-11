import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { Chip } from '../../../components/Chip';
import {
  ErrorState,
  LoadingState,
  MessageState,
} from '../../../components/StateView';
import { getErrorMessage } from '../../../services/errors';
import { useTheme } from '../../../theme/useTheme';
import type { HomeStackScreenProps } from '../../../navigation/types';
import {
  favouriteToggled,
  selectFavourites,
} from '../../favourites/favouritesSlice';
import { useGetCountriesQuery } from '../api/countriesApi';
import { CountryCard } from '../components/CountryCard';
import { SearchBar } from '../components/SearchBar';
import type { CountrySummary } from '../types';
import {
  ALL_CONTINENTS,
  filterCountries,
  getColumnCount,
  getContinents,
} from '../utils/countryUtils';

export function CountriesScreen({
  navigation,
}: HomeStackScreenProps<'Countries'>) {
  const { colors, spacing, typography } = useTheme();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();
  const firstName = useAppSelector(state => state.auth.user?.firstName);
  const favourites = useAppSelector(selectFavourites);

  const [query, setQuery] = useState('');
  const [continent, setContinent] = useState(ALL_CONTINENTS);

  const { data, error, isLoading, isFetching, refetch } =
    useGetCountriesQuery();

  const countries = useMemo(() => data ?? [], [data]);
  const continents = useMemo(() => getContinents(countries), [countries]);
  const visible = useMemo(
    () => filterCountries(countries, { query, continent }),
    [countries, query, continent],
  );
  const favouriteCodes = useMemo(
    () => new Set(favourites.map(f => f.code)),
    [favourites],
  );
  const columns = getColumnCount(width);

  const openDetails = useCallback(
    (code: string) => navigation.navigate('CountryDetails', { code }),
    [navigation],
  );
  const toggleFavourite = useCallback(
    (country: CountrySummary) => dispatch(favouriteToggled(country)),
    [dispatch],
  );
  const clearFilters = () => {
    setQuery('');
    setContinent(ALL_CONTINENTS);
  };

  const renderItem = useCallback(
    ({ item }: { item: CountrySummary }) => (
      <View style={{ width: `${100 / columns}%`, padding: spacing.xs }}>
        <CountryCard
          country={item}
          isFavourite={favouriteCodes.has(item.code)}
          onPress={openDetails}
          onToggleFavourite={toggleFavourite}
        />
      </View>
    ),
    [favouriteCodes, openDetails, toggleFavourite, spacing.xs, columns],
  );

  const renderBody = () => {
    if (isLoading) {
      return <LoadingState label="Loading countries…" />;
    }
    if (error && !data) {
      return <ErrorState message={getErrorMessage(error)} onRetry={refetch} />;
    }
    return (
      <FlatList
        key={`grid-${columns}`}
        testID="country-list"
        data={visible}
        numColumns={columns}
        keyExtractor={item => item.code}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          { padding: spacing.md, paddingTop: spacing.xs },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={12}
        windowSize={7}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => {
              refetch();
            }}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          countries.length === 0 ? (
            <MessageState
              icon="globe"
              title="No countries yet"
              message="The server returned an empty list. Pull down to refresh."
              actionLabel="Refresh"
              onAction={refetch}
            />
          ) : (
            <MessageState
              testID="empty-search"
              icon="search"
              title="No matches"
              message={
                query
                  ? `No countries match "${query}" with the current filters.`
                  : 'No countries match the current filters.'
              }
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          )
        }
      />
    );
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.lg,
            gap: spacing.sm,
          },
        ]}
      >
        <Text
          testID="home-greeting"
          style={[typography.heading, { color: colors.text }]}
        >
          {firstName ? `Where to next, ${firstName}?` : 'Where to next?'}
        </Text>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search by country or capital"
        />
        {continents.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.sm }}
          >
            <Chip
              label="All"
              selected={continent === ALL_CONTINENTS}
              onPress={() => setContinent(ALL_CONTINENTS)}
            />
            {continents.map(item => (
              <Chip
                key={item.code}
                label={item.name}
                selected={continent === item.code}
                onPress={() => setContinent(item.code)}
              />
            ))}
          </ScrollView>
        ) : null}
        {data ? (
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {visible.length} of {countries.length} countries
          </Text>
        ) : null}
      </View>
      {renderBody()}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { width: '100%', maxWidth: 1200, alignSelf: 'center' },
  listContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
  },
});
