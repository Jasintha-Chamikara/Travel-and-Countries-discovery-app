import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { AppButton } from './AppButton';
import { Icon, IconName } from './Icon';

interface MessageStateProps {
  icon: IconName;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  testID?: string;
}

/** Centered icon + message used for empty and error states. */
export function MessageState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  testID,
}: MessageStateProps) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View
      testID={testID}
      style={[styles.center, { padding: spacing.xl, gap: spacing.md }]}
    >
      <Icon name={icon} size={48} color={colors.textMuted} />
      <Text style={[typography.heading, styles.text, { color: colors.text }]}>
        {title}
      </Text>
      {message ? (
        <Text
          style={[typography.body, styles.text, { color: colors.textMuted }]}
        >
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <View style={{ marginTop: spacing.sm }}>
          <AppButton
            title={actionLabel}
            onPress={onAction}
            icon="refresh-cw"
            variant="secondary"
          />
        </View>
      ) : null}
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <MessageState
      testID="error-state"
      icon="alert-circle"
      title="Something went wrong"
      message={message}
      actionLabel="Try again"
      onAction={onRetry}
    />
  );
}

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View testID="loading-state" style={[styles.center, { gap: spacing.md }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[typography.body, { color: colors.textMuted }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    textAlign: 'center',
    maxWidth: 420,
  },
});
