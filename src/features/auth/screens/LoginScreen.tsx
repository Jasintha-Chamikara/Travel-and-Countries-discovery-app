import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch } from '../../../app/hooks';
import { AppButton } from '../../../components/AppButton';
import { TOUCH_TARGET } from '../../../theme/tokens';
import { useTheme } from '../../../theme/useTheme';
import type { RootStackScreenProps } from '../../../navigation/types';
import { signIn } from '../authSlice';
import { AuthLayout } from '../components/AuthLayout';
import { Banner } from '../components/Banner';
import { FormTextField } from '../components/FormTextField';
import { LoginFormValues, loginSchema } from '../validation/schemas';

/** A real DummyJSON test account, shown so reviewers can sign in quickly. */
const DEMO_ACCOUNT = { username: 'emilys', password: 'emilyspass' };

export function LoginScreen({
  navigation,
  route,
}: RootStackScreenProps<'Login'>) {
  const { colors, spacing, typography } = useTheme();
  const dispatch = useAppDispatch();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const registeredUsername = route.params?.registeredUsername;

  const {
    control,
    handleSubmit,
    setValue,
    formState: { isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: registeredUsername ?? '', password: '' },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async values => {
    setSubmitError(null);
    const result = await dispatch(signIn(values));
    if (signIn.rejected.match(result)) {
      setSubmitError(result.payload ?? 'Could not sign in. Please try again.');
    }
    // On success the root navigator swaps to the app flow automatically.
  });

  const fillDemoAccount = () => {
    setValue('username', DEMO_ACCOUNT.username, { shouldValidate: true });
    setValue('password', DEMO_ACCOUNT.password, { shouldValidate: true });
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to keep exploring the world."
    >
      <View style={{ gap: spacing.lg }}>
        {registeredUsername ? (
          <Banner
            tone="success"
            message={`Account created for ${registeredUsername}. DummyJSON simulates sign-up and does not save new users, so sign in with the demo account below.`}
          />
        ) : null}
        {submitError ? (
          <Banner testID="login-error" tone="error" message={submitError} />
        ) : null}

        <FormTextField
          testID="login-username"
          control={control}
          name="username"
          label="Username"
          icon="user"
          placeholder="e.g. emilys"
          textContentType="username"
          returnKeyType="next"
        />
        <FormTextField
          testID="login-password"
          control={control}
          name="password"
          label="Password"
          icon="lock"
          placeholder="Your password"
          secure
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={() => onSubmit()}
        />

        <AppButton
          testID="login-submit"
          title="Sign in"
          icon="log-in"
          onPress={onSubmit}
          loading={isSubmitting}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Use the demo account"
          onPress={fillDemoAccount}
          style={styles.demo}
        >
          <Text
            style={[
              typography.caption,
              styles.centerText,
              { color: colors.textMuted },
            ]}
          >
            Demo account:{' '}
            <Text style={{ color: colors.primary }}>emilys / emilyspass</Text>{' '}
            (tap to fill)
          </Text>
        </Pressable>

        <AppButton
          title="Create an account"
          variant="ghost"
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  demo: { minHeight: TOUCH_TARGET, justifyContent: 'center' },
  centerText: { textAlign: 'center' },
});
