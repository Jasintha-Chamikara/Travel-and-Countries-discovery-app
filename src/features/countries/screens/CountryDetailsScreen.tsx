import React, { useCallback, useLayoutEffect } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppButton } from '../../../components/AppButton';
import { Icon, IconName } from '../../../components/Icon';
import { IconButton } from '../../../components/IconButton';
import {
  ErrorState,
  LoadingState,
  MessageState,
} from '../../../components/StateView';
import { getErrorMessage } from '../../../services/errors';
import { useTheme } from '../../../theme/useTheme';
import type { CountryDetailsScreenProps } from '../../../navigation/types';
import {
  favouriteToggled,
  selectIsFavourite,
} from '../../favourites/favouritesSlice';
import {
  buildCountryLink,
  isValidCountryCode,
  normaliseCountryCode,
} from '../../share/deepLink';
import { shareCountry } from '../../share/shareCountry';
import { useGetCountryQuery } from '../api/countriesApi';
import { FlagImage } from '../components/FlagImage';
import type { CountryDetails } from '../types';

const MAX_REGIONS = 12;

export function CountryDetailsScreen({
  route,
  navigation,
}: CountryDetailsScreenProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();

  // The route only carries the ID; this screen loads its own data.
  const code = normaliseCountryCode(route.params.code);
  const validCode = isValidCountryCode(code);
  const {
    data: country,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetCountryQuery(code, {
    skip: !validCode,
  });
  const isFavourite = useAppSelector(state => selectIsFavourite(state, code));

  const onShare = useCallback(async () => {
    if (!country) {
      return;
    }
    try {
      await shareCountry(country);
    } catch {
      Alert.alert('Could not share', 'Please try again.');
    }
  }, [country]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: country?.name ?? '',
      headerRight: country
        ? () => (
            <IconButton
              testID="share-header"
              icon="share-2"
              accessibilityLabel={`Share ${country.name}`}
              onPress={onShare}
            />
          )
        : undefined,
    });
  }, [navigation, country, onShare]);

  if (!validCode) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <MessageState
          icon="map"
          title="Country not found"
          message={`"${route.params.code}" is not a valid country code.`}
        />
      </View>
    );
  }
  if (isLoading) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <LoadingState label="Loading country…" />
      </View>
    );
  }
  if (error && !country) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <ErrorState message={getErrorMessage(error)} onRetry={refetch} />
      </View>
    );
  }
  if (!country) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <MessageState
          icon="map"
          title="Country not found"
          message={`We couldn't find a country with the code "${code}".`}
        />
      </View>
    );
  }

  const contentWidth = Math.min(width, 640) - spacing.lg * 2;

  return (
    <ScrollView
      testID="country-details"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        { padding: spacing.lg, gap: spacing.lg },
      ]}
    >
      <FlagImage
        code={country.code}
        emoji={country.emoji}
        width={contentWidth}
        resolution={640}
        style={{ borderRadius: radius.lg }}
      />

      <View style={{ gap: spacing.xs }}>
        <Text
          accessibilityRole="header"
          style={[typography.title, { color: colors.text }]}
        >
          {country.name} {country.emoji}
        </Text>
        {country.native && country.native !== country.name ? (
          <Text style={[typography.subheading, { color: colors.textMuted }]}>
            {country.native}
          </Text>
        ) : null}
      </View>

      <View style={[styles.actions, { gap: spacing.md }]}>
        <View style={styles.flex}>
          <AppButton
            testID="details-favourite"
            title={isFavourite ? 'Saved' : 'Save'}
            icon="heart"
            variant={isFavourite ? 'primary' : 'secondary'}
            onPress={() => dispatch(favouriteToggled(country))}
          />
        </View>
        <View style={styles.flex}>
          <AppButton
            testID="details-share"
            title="Share"
            icon="share-2"
            variant="secondary"
            onPress={onShare}
          />
        </View>
      </View>

      <InfoSection country={country} />

      <View
        style={[
          styles.linkBox,
          {
            backgroundColor: colors.surfaceMuted,
            borderRadius: radius.md,
            padding: spacing.md,
            gap: spacing.sm,
          },
        ]}
      >
        <Icon name="link" size={16} color={colors.textMuted} />
        <Text
          selectable
          style={[typography.caption, styles.flex, { color: colors.textMuted }]}
        >
          {buildCountryLink(country.code)}
        </Text>
      </View>

      {isFetching ? (
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          Updating…
        </Text>
      ) : null}
    </ScrollView>
  );
}

function InfoSection({ country }: { country: CountryDetails }) {
  const { colors, spacing, radius, typography } = useTheme();
  const languages = country.languages
    .map(l =>
      l.native && l.native !== l.name ? `${l.name} (${l.native})` : l.name,
    )
    .join(', ');
  const callingCodes = country.phone
    .split(',')
    .map(p => `+${p.trim()}`)
    .join(', ');
  const regions = country.subdivisions.map(s => s.name);
  const regionText =
    regions.length > MAX_REGIONS
      ? `${regions.slice(0, MAX_REGIONS).join(', ')} and ${
          regions.length - MAX_REGIONS
        } more`
      : regions.join(', ');

  const rows: { icon: IconName; label: string; value: string }[] = [
    { icon: 'map-pin', label: 'Capital', value: country.capital ?? '—' },
    { icon: 'globe', label: 'Continent', value: country.continent.name },
    { icon: 'message-circle', label: 'Languages', value: languages || '—' },
    {
      icon: 'dollar-sign',
      label: 'Currencies',
      value: country.currencies.filter(Boolean).join(', ') || '—',
    },
    { icon: 'phone', label: 'Calling code', value: callingCodes || '—' },
    { icon: 'flag', label: 'Country code', value: country.code },
  ];
  if (regionText) {
    rows.push({
      icon: 'map',
      label: `Regions (${regions.length})`,
      value: regionText,
    });
  }

  return (
    <View
      style={[
        styles.info,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
        },
      ]}
    >
      {rows.map((row, index) => (
        <View
          key={row.label}
          style={[
            styles.row,
            index > 0 && styles.rowDivider,
            {
              padding: spacing.md,
              gap: spacing.md,
              borderColor: colors.border,
            },
          ]}
        >
          <Icon name={row.icon} size={18} color={colors.primary} />
          <View style={[styles.flex, { gap: spacing.xxs }]}>
            <Text style={[typography.label, { color: colors.textMuted }]}>
              {row.label}
            </Text>
            <Text style={[typography.body, { color: colors.text }]}>
              {row.value}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  actions: { flexDirection: 'row' },
  info: { borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  rowDivider: { borderTopWidth: StyleSheet.hairlineWidth },
  linkBox: { flexDirection: 'row', alignItems: 'center' },
});
