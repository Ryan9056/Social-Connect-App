import { Redirect, useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { BackButton } from '@/components/ui/BackButton';
import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/FormMessage';
import { TextField } from '@/components/ui/TextField';
import { TextLink } from '@/components/ui/TextLink';
import { Brand } from '@/constants/brand';
import { validateEmail, validatePassword } from '@/features/auth/validation';
import { useAuth } from '@/providers/AuthProvider';

export default function SignUpScreen() {
  const router = useRouter();
  const { session, signUp } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; confirm?: string }>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  // Signed up and logged in: hand over to the index route, which sends new accounts to profile setup.
  if (session) return <Redirect href="/" />;

  const goToLogin = () => (router.canGoBack() ? router.back() : router.replace('/login'));

  const handleSignUp = async () => {
    const next = {
      email: validateEmail(email),
      password: validatePassword(password),
      confirm: confirm === password ? undefined : 'Passwords do not match.',
    };
    setErrors(next);
    setFormError(undefined);
    if (next.email || next.password || next.confirm) return;

    setSubmitting(true);
    const result = await signUp(email, password);
    setSubmitting(false);

    if (!result.ok) {
      setFormError(result.message);
    } else if (result.needsEmailConfirmation) {
      router.replace('/confirm-email' as Href);
    }
    // Otherwise (email confirmation is off) the session changes and the route guards take over.
  };

  return (
    <Screen>
      <View style={styles.header}>
        <BackButton onPress={goToLogin} />
      </View>

      <View style={styles.titleBlock}>
        <AppText variant="display">Create your account</AppText>
        <AppText color={Brand.textMuted}>
          Use your UC email. You'll set up your profile next.
        </AppText>
      </View>

      <View style={styles.form}>
        <TextField
          label="UC email"
          placeholder="you@mail.uc.edu"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
        />
        <TextField
          label="Password"
          placeholder="At least 8 characters"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
        />
        <TextField
          label="Confirm password"
          placeholder="Re-enter your password"
          value={confirm}
          onChangeText={setConfirm}
          error={errors.confirm}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          onSubmitEditing={handleSignUp}
        />
        {formError ? <FormMessage>{formError}</FormMessage> : null}
        <Button label="Create account" onPress={handleSignUp} loading={submitting} />
        <TextLink prefix="Already have an account?" label="Log in" onPress={goToLogin} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', marginBottom: 24 },
  titleBlock: { gap: 8, marginBottom: 20 },
  form: { gap: 12 },
});