import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../../components/Icon';
import { IconButton } from '../../../components/IconButton';
import { useTheme } from '../../../theme/useTheme';
import type { CountrySummary } from '../types';
import { FlagImage } from './FlagImage';

interface CountryCardProps {
  country: CountrySummary;
  isFavourite: boolean;
  onPress: (code: string) => void;
  onToggleFavourite: (country: CountrySummary) => void;
}

/** Presentational card: no store access, so it is easy to reuse and test. */
function CountryCardComponent({
  country,
  isFavourite,
  onPress,
  onToggleFavourite,
}: CountryCardProps) {
  const { colors, spacing, radius, typography } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
        },
      ]}
    >
      <Pressable
        testID={`country-card-${country.code}`}
        accessibilityRole="button"
        accessibilityLabel={`${country.name}, capital ${
          country.capital ?? 'none'
        }, ${country.continent.name}`}
        accessibilityHint="Opens country details"
        onPress={() => onPress(country.code)}
        style={({ pressed }) => [
          styles.main,
          { padding: spacing.md, gap: spacing.md, opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <FlagImage code={country.code} emoji={country.emoji} width={72} />
        <View style={[styles.text, { gap: spacing.xxs }]}>
          <Text
            numberOfLines={1}
            style={[typography.subheading, { color: colors.text }]}
          >
            {country.name}
          </Text>
          <View style={[styles.meta, { gap: spacing.xs }]}>
            <Icon name="map-pin" size={13} color={colors.textMuted} />
            <Text
              numberOfLines={1}
              style={[
                typography.caption,
                styles.flex,
                { color: colors.textMuted },
              ]}
            >
              {country.capital ?? 'No capital'} · {country.continent.name}
            </Text>
          </View>
        </View>
      </Pressable>
      <View style={{ paddingRight: spacing.xs }}>
        <IconButton
          testID={`favourite-toggle-${country.code}`}
          icon="heart"
          active={isFavourite}
          accessibilityLabel={
            isFavourite
              ? `Remove ${country.name} from favourites`
              : `Add ${country.name} to favourites`
          }
          color={colors.textMuted}
          onPress={() => onToggleFavourite(country)}
        />
      </View>
    </View>
  );
}

export const CountryCard = memo(CountryCardComponent);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: { flex: 1 },
  meta: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
