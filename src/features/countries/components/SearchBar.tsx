import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { IconButton } from '../../../components/IconButton';
import { Icon } from '../../../components/Icon';
import { TOUCH_TARGET } from '../../../theme/tokens';
import { useTheme } from '../../../theme/useTheme';

interface SearchBarProps {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search',
}: SearchBarProps) {
  const { colors, spacing, radius, typography } = useTheme();
  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.md,
          paddingLeft: spacing.md,
          gap: spacing.sm,
        },
      ]}
    >
      <Icon name="search" size={18} color={colors.textMuted} />
      <TextInput
        testID="country-search"
        accessibilityLabel="Search countries"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        autoCorrect={false}
        returnKeyType="search"
        style={[styles.input, typography.body, { color: colors.text }]}
      />
      {value ? (
        <IconButton
          icon="x"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText('')}
          color={colors.textMuted}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  input: { flex: 1, paddingVertical: 10 },
});
