import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../../components/Icon';
import { useTheme } from '../../../theme/useTheme';

interface BannerProps {
  tone: 'error' | 'success' | 'info';
  message: string;
  testID?: string;
}

export function Banner({ tone, message, testID }: BannerProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const tint =
    tone === 'error'
      ? colors.danger
      : tone === 'success'
      ? colors.success
      : colors.primary;
  const icon =
    tone === 'error'
      ? 'alert-circle'
      : tone === 'success'
      ? 'check-circle'
      : 'info';

  return (
    <View
      testID={testID}
      accessibilityRole="alert"
      style={[
        styles.row,
        {
          borderColor: tint,
          borderRadius: radius.md,
          padding: spacing.md,
          gap: spacing.sm,
        },
      ]}
    >
      <Icon name={icon} size={18} color={tint} />
      <Text style={[typography.caption, styles.text, { color: colors.text }]}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', borderWidth: 1 },
  text: { flex: 1 },
});
