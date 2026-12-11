import React, { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppButton } from '../../../components/AppButton';
import { Icon } from '../../../components/Icon';
import { TOUCH_TARGET } from '../../../theme/tokens';
import { themePreferenceChanged } from '../../../theme/themeSlice';
import { useTheme } from '../../../theme/useTheme';
import { signOut } from '../../auth/authSlice';

export function ProfileScreen() {
  const { colors, spacing, radius, typography, scheme } = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const favouriteCount = useAppSelector(state => state.favourites.items.length);
  const preference = useAppSelector(state => state.theme.preference);
  const [imageFailed, setImageFailed] = useState(false);

  if (!user) {
    return null;
  }
  const fullName = `${user.firstName} ${user.lastName}`.trim();
  const initials = `${user.firstName[0] ?? ''}${
    user.lastName[0] ?? ''
  }`.toUpperCase();

  const confirmSignOut = () =>
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () => dispatch(signOut()),
      },
    ]);

  const card = [
    styles.card,
    {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: radius.lg,
    },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        { padding: spacing.lg, gap: spacing.lg },
      ]}
    >
      <View
        style={[card, styles.center, { padding: spacing.xl, gap: spacing.sm }]}
      >
        {user.image && !imageFailed ? (
          <Image
            source={{ uri: user.image }}
            style={[styles.avatar, { backgroundColor: colors.surfaceMuted }]}
            onError={() => setImageFailed(true)}
            accessibilityIgnoresInvertColors
          />
        ) : (
          <View
            style={[
              styles.avatar,
              styles.center,
              { backgroundColor: colors.primary },
            ]}
          >
            <Text style={[typography.heading, { color: colors.primaryText }]}>
              {initials}
            </Text>
          </View>
        )}
        <Text
          testID="profile-name"
          style={[typography.heading, { color: colors.text }]}
        >
          {fullName}
        </Text>
        <Text style={[typography.body, { color: colors.textMuted }]}>
          @{user.username}
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          {user.email}
        </Text>
      </View>

      <View style={card}>
        <View
          style={[
            styles.row,
            { paddingHorizontal: spacing.lg, gap: spacing.md },
          ]}
        >
          <Icon name="heart" size={20} color={colors.accent} />
          <Text style={[typography.body, styles.flex, { color: colors.text }]}>
            Saved countries
          </Text>
          <Text style={[typography.subheading, { color: colors.text }]}>
            {favouriteCount}
          </Text>
        </View>
        <View
          style={[
            styles.row,
            {
              paddingHorizontal: spacing.lg,
              gap: spacing.md,
              borderTopWidth: StyleSheet.hairlineWidth,
              borderColor: colors.border,
            },
          ]}
        >
          <Icon
            name={scheme === 'dark' ? 'moon' : 'sun'}
            size={20}
            color={colors.primary}
          />
          <View style={styles.flex}>
            <Text style={[typography.body, { color: colors.text }]}>
              Dark mode
            </Text>
            {preference === 'system' ? (
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Following system setting
              </Text>
            ) : null}
          </View>
          <Switch
            testID="dark-mode-toggle"
            accessibilityLabel="Dark mode"
            value={scheme === 'dark'}
            onValueChange={isDark => {
              dispatch(themePreferenceChanged(isDark ? 'dark' : 'light'));
            }}
            trackColor={{ true: colors.primary, false: colors.border }}
          />
        </View>
        {preference !== 'system' ? (
          <View
            style={{ paddingHorizontal: spacing.sm, paddingBottom: spacing.sm }}
          >
            <AppButton
              title="Use system setting"
              variant="ghost"
              onPress={() => dispatch(themePreferenceChanged('system'))}
            />
          </View>
        ) : null}
      </View>

      <AppButton
        testID="logout"
        title="Sign out"
        icon="log-out"
        variant="secondary"
        onPress={confirmSignOut}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  card: { borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  center: { alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 88, height: 88, borderRadius: 44 },
  row: {
    minHeight: TOUCH_TARGET + 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  flex: { flex: 1 },
});
