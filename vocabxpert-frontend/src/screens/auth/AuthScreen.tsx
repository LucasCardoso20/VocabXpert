import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type TextInputProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import OnboardingButton from '@/src/components/onboarding/OnboardingButton';
import { useAuth } from '@/src/contexts/AuthContext';
import {
  AuthError,
  requestPasswordReset,
} from '@/src/services/auth/firebaseAuth';
import { colors } from '@/src/theme/colors';
import { radio } from '@/src/theme/radio';
import { spacing } from '@/src/theme/spacing';

type Mode = 'signIn' | 'signUp' | 'reset';

const MIN_PASSWORD_LENGTH = 6;

function Field({ label, ...input }: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        style={styles.input}
        placeholderTextColor={colors.light}
        {...input}
      />
    </View>
  );
}

export default function AuthScreen() {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { signIn, signUp, sessionEndCode } = useAuth();

  const [mode, setMode] = useState<Mode>('signIn');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Explica por que o app voltou sozinho para o login.
  const [error, setError] = useState<string | null>(() =>
    sessionEndCode ? t(`auth.errors.${sessionEndCode}`) : null
  );
  const [notice, setNotice] = useState<string | null>(null);

  const changeMode = (next: Mode) => {
    setMode(next);
    setPassword('');
    setError(null);
    setNotice(null);
  };

  const validate = (): string | null => {
    if (mode === 'signUp' && !name.trim()) return t('auth.errors.nameRequired');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return t('auth.errors.invalidEmail');
    if (mode === 'signIn' && !password) return t('auth.errors.passwordRequired');
    if (mode === 'signUp' && password.length < MIN_PASSWORD_LENGTH) {
      return t('auth.errors.weakPassword');
    }

    return null;
  };

  const submit = async () => {
    if (isSubmitting) return;

    const problem = validate();
    setError(problem);
    setNotice(null);
    if (problem) return;

    setIsSubmitting(true);

    try {
      if (mode === 'signIn') {
        await signIn(email.trim(), password);
      } else if (mode === 'signUp') {
        await signUp(name.trim(), email.trim(), password);
      } else {
        await requestPasswordReset(email.trim(), i18n.language);
        setNotice(t('auth.reset.sent'));
      }
    } catch (caught) {
      const code = caught instanceof AuthError ? caught.code : 'unknown';
      setError(t(`auth.errors.${code}`));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + spacing.s8,
            paddingBottom: insets.bottom + spacing.s6,
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.brand}>VocabXpert</Text>
        <Text style={styles.title}>{t(`auth.${mode}.title`)}</Text>
        <Text style={styles.subtitle}>{t(`auth.${mode}.subtitle`)}</Text>

        {mode === 'signUp' ? (
          <Field
            label={t('auth.fields.name')}
            value={name}
            onChangeText={setName}
            autoComplete="name"
            maxLength={80}
          />
        ) : null}

        <Field
          label={t('auth.fields.email')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          keyboardType="email-address"
        />

        {mode === 'reset' ? null : (
          <View>
            <Field
              label={t('auth.fields.password')}
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
              autoComplete={
                mode === 'signUp' ? 'new-password' : 'current-password'
              }
              secureTextEntry={!isPasswordVisible}
              onSubmitEditing={() => void submit()}
            />
            <TouchableOpacity
              style={styles.eye}
              onPress={() => setIsPasswordVisible((visible) => !visible)}
              accessibilityRole="button"
              accessibilityLabel={t(
                isPasswordVisible
                  ? 'auth.fields.hidePassword'
                  : 'auth.fields.showPassword'
              )}
            >
              <Ionicons
                name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={colors.muted}
              />
            </TouchableOpacity>
          </View>
        )}

        {mode === 'signIn' ? (
          <TouchableOpacity
            style={styles.forgot}
            onPress={() => changeMode('reset')}
          >
            <Text style={styles.link}>{t('auth.signIn.forgot')}</Text>
          </TouchableOpacity>
        ) : null}

        {error ? (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}

        <OnboardingButton
          label={t(`auth.${mode}.submit`)}
          onPress={() => void submit()}
          isLoading={isSubmitting}
        />

        <TouchableOpacity
          style={styles.switch}
          disabled={isSubmitting}
          onPress={() => changeMode(mode === 'signIn' ? 'signUp' : 'signIn')}
        >
          <Text style={styles.link}>{t(`auth.${mode}.switch`)}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.s5,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  brand: {
    fontSize: 15,
    fontFamily: 'DM Sans Bold',
    color: colors.primary,
    marginBottom: spacing.s3,
  },
  title: { fontSize: 26, fontFamily: 'DM Sans Bold', color: colors.text },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: 'DM Sans',
    color: colors.muted,
    marginTop: spacing.s2,
    marginBottom: spacing.s6,
  },
  field: { marginBottom: spacing.s4 },
  label: {
    fontSize: 13,
    fontFamily: 'DM Sans SemiBold',
    color: colors.text,
    marginBottom: spacing.s2,
  },
  input: {
    height: 52,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radio.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.s4,
    fontSize: 15,
    fontFamily: 'DM Sans',
    color: colors.text,
  },
  eye: {
    position: 'absolute',
    right: 0,
    bottom: spacing.s4,
    height: 52,
    width: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forgot: { alignSelf: 'flex-end', paddingVertical: spacing.s1 },
  switch: { alignItems: 'center', paddingVertical: spacing.s3 },
  link: { fontSize: 14, fontFamily: 'DM Sans SemiBold', color: colors.primary },
  error: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'DM Sans',
    color: colors.danger,
    marginTop: spacing.s3,
  },
  notice: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'DM Sans',
    color: colors.text,
    marginTop: spacing.s3,
  },
});
