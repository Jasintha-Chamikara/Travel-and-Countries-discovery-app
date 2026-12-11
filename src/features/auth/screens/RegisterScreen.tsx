import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppButton } from '../../../components/AppButton';
import { getErrorMessage } from '../../../services/errors';
import { useTheme } from '../../../theme/useTheme';
import type { RootStackScreenProps } from '../../../navigation/types';
import { useRegisterMutation } from '../api/authApi';
import { AuthLayout } from '../components/AuthLayout';
import { Banner } from '../components/Banner';
import { FormTextField } from '../components/FormTextField';
import { RegisterFormValues, registerSchema } from '../validation/schemas';

export function RegisterScreen({
  navigation,
}: RootStackScreenProps<'Register'>) {
  const { spacing } = useTheme();
  const [register, { isLoading }] = useRegisterMutation();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { control, handleSubmit } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(
    async ({ confirmPassword: _confirm, ...values }) => {
      setSubmitError(null);
      try {
        // Simulated sign-up: DummyJSON echoes the user back but does not store it.
        const user = await register(values).unwrap();
        navigation.navigate('Login', { registeredUsername: user.username });
      } catch (error) {
        setSubmitError(
          getErrorMessage(error, 'Could not create your account.'),
        );
      }
    },
  );

  return (
    <AuthLayout
      title="Create account"
      subtitle="Plan your next trip and save the places you love."
    >
      <View style={{ gap: spacing.lg }}>
        {submitError ? <Banner tone="error" message={submitError} /> : null}
        <View style={[styles.row, { gap: spacing.md }]}>
          <View style={styles.flex}>
            <FormTextField
              control={control}
              name="firstName"
              label="First name"
              autoCapitalize="words"
              textContentType="givenName"
            />
          </View>
          <View style={styles.flex}>
            <FormTextField
              control={control}
              name="lastName"
              label="Last name"
              autoCapitalize="words"
              textContentType="familyName"
            />
          </View>
        </View>
        <FormTextField
          control={control}
          name="email"
          label="Email"
          icon="mail"
          keyboardType="email-address"
          textContentType="emailAddress"
          placeholder="you@example.com"
        />
        <FormTextField
          control={control}
          name="username"
          label="Username"
          icon="user"
          textContentType="username"
        />
        <FormTextField
          control={control}
          name="password"
          label="Password"
          icon="lock"
          secure
          textContentType="newPassword"
          placeholder="8+ chars, upper, lower, number"
        />
        <FormTextField
          control={control}
          name="confirmPassword"
          label="Confirm password"
          icon="lock"
          secure
          textContentType="newPassword"
          onSubmitEditing={() => onSubmit()}
        />
        <AppButton
          title="Create account"
          icon="user-plus"
          onPress={onSubmit}
          loading={isLoading}
        />
        <AppButton
          title="I already have an account"
          variant="ghost"
          onPress={() => navigation.goBack()}
        />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  flex: { flex: 1 },
});
