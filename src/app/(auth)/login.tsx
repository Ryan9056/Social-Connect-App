import { Redirect, useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/FormMessage';
import { Logo } from '@/components/ui/Logo';
import { TextField } from '@/components/ui/TextField';
import { Brand } from '@/constants/brand';
import { validateEmail } from '@/features/auth/validation';
import { useAuth } from '@/providers/AuthProvider';

export default function LoginScreen() {
  const router = useRouter();
  const { session, signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  // Logged in: hand over to the index route, which checks the profile and routes onward.
  if (session) return <Redirect href="/" />;

  const handleLogin = async () => {
    const invalid = validateEmail(email);
    setEmailError(invalid);
    setFormError(undefined);
    if (invalid) return;
    if (!password) {
      setFormError('Enter your password.');
      return;
    }

    setSubmitting(true);
    const result = await signIn(email, password);
    setSubmitting(false);
    if (!result.ok) setFormError(result.message);
    // On success the session changes and the route guards take over.
  };

  return (
    <Screen centered>
      <View style={styles.brand}>
        <Logo width={72} />
        <AppText variant="display" style={styles.title}>
          Social Connect
        </AppText>
        <AppText color={Brand.textMuted}>Find your people at UC.</AppText>
      </View>

      <View style={styles.form}>
        <TextField
          label="UC email"
          placeholder="you@mail.uc.edu"
          value={email}
          onChangeText={setEmail}
          error={emailError}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
        />
        <TextField
          label="Password"
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="password"
          textContentType="password"
          onSubmitEditing={handleLogin}
        />
        {formError ? <FormMessage>{formError}</FormMessage> : null}
        <Button label="Log in" onPress={handleLogin} loading={submitting} />
        <Button
          label="Create account"
          variant="secondary"
          onPress={() => router.push('/sign-up' as Href)}
          disabled={submitting}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', gap: 6, marginBottom: 32 },
  title: { marginTop: 8, fontSize: 26 },
  form: { gap: 12 },
});