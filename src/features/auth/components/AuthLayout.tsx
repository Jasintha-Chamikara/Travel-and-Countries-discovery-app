import React, { PropsWithChildren } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../../../components/Icon';
import { useTheme } from '../../../theme/useTheme';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
}

/** Shared scaffold for the auth screens; the form is capped in width on tablets. */
export function AuthLayout({
  title,
  subtitle,
  children,
}: PropsWithChildren<AuthLayoutProps>) {
  const { colors, spacing, radius, typography } = useTheme();

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { padding: spacing.xl }]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.content, { gap: spacing.xl }]}>
            <View style={{ gap: spacing.sm }}>
              <View
                style={[
                  styles.logo,
                  { backgroundColor: colors.primary, borderRadius: radius.lg },
                ]}
              >
                <Icon name="compass" size={32} color={colors.primaryText} />
              </View>
              <Text
                accessibilityRole="header"
                style={[typography.title, { color: colors.text }]}
              >
                {title}
              </Text>
              <Text style={[typography.body, { color: colors.textMuted }]}>
                {subtitle}
              </Text>
            </View>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center' },
  content: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  logo: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
