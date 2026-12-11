import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { TOUCH_TARGET } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function Chip({ label, selected, onPress }: ChipProps) {
  const { colors, spacing, radius, typography } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`Filter by ${label}`}
      onPress={onPress}
      // The visible pill is 36 high; vertical padding keeps the tap area at 48.
      style={styles.hitArea}
    >
      <Text
        style={[
          typography.label,
          styles.pill,
          {
            paddingHorizontal: spacing.lg,
            borderRadius: radius.pill,
            color: selected ? colors.primaryText : colors.text,
            backgroundColor: selected ? colors.primary : colors.surface,
            borderColor: selected ? colors.primary : colors.border,
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hitArea: {
    minHeight: TOUCH_TARGET,
    justifyContent: 'center',
  },
  pill: {
    height: 36,
    lineHeight: 34,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
