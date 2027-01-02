import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next'; // Importe o hook useTranslation
import '../src/i18n/i18n'; // Importe o arquivo de configuração do i18n

import { useIsServerWaking } from '@/src/api/serverWake';
import ServerWakeNotice from '@/src/components/layout/ServerWakeNotice';
import WordReminderListener from '@/src/components/reminders/WordReminderListener';
import { AuthProvider, useAuth } from '@/src/contexts/AuthContext';
import { colors } from '@/src/theme/colors';
import { useAppFonts } from '@/src/theme/typography';
import { ProfileProvider } from '@/src/contexts/ProfileContext';
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

function RootNavigator() {
  const { t } = useTranslation(); // Inicialize o hook de tradução
  const { status } = useAuth();
  const fontsLoaded = useAppFonts();
  const isServerWaking = useIsServerWaking();
  const [isSplashHidden, setIsSplashHidden] = useState(false);

  const onLayoutRootView = useCallback(async () => {
    setIsSplashHidden(true);
    await SplashScreen.hideAsync();
  }, []);

  // Mantém a Splash Screen enquanto fontes e sessão são verificadas.
  if (
    !fontsLoaded ||
    (status === 'loading' && !isServerWaking && !isSplashHidden)
  ) {
    return null;
  }

  // A sessão depende do servidor, que ainda está acordando.
  if (status === 'loading') {
    return (
      <View
        style={{ flex: 1, backgroundColor: colors.background }}
        onLayout={onLayoutRootView}
      >
        <ServerWakeNotice />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <StatusBar style="dark" />

      <ProfileProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'fade_from_bottom',
            animationDuration: 220,
            gestureEnabled: true,
          }}
        >
          {/* Toda rota nova do app precisa entrar no grupo "ready". */}
          <Stack.Protected guard={status === 'ready'}>
            <Stack.Screen
              name="(tabs)"
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="profile"
              options={{
                headerShown: true,
                title: t('rootLayout.titles.profile'),
                presentation: 'card',
              }}
            />

            <Stack.Screen
              name="languages"
              options={{
                headerShown: true,
                title: t('rootLayout.titles.languages'),
                presentation: 'card',
              }}
            />

            <Stack.Screen
              name="vocab/create"
              options={{
                headerShown: true,
                title: t('addVocab.title'),
                presentation: 'card',
              }}
            />

            <Stack.Screen
              name="study/exercise"
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="study/results"
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="vocab/edit/[vocabId]"
              options={{
                headerShown: true,
                title: t('editVocab.title'),
                presentation: 'card',
              }}
            />

            <Stack.Screen name="vocab/[vocabId]" />
            <Stack.Screen name="lists/[listId]" />
            <Stack.Screen name="reading/[readingId]" />
            <Stack.Screen name="modal" />
          </Stack.Protected>

          <Stack.Protected guard={status === 'signedOut'}>
            <Stack.Screen name="login" />
          </Stack.Protected>

          <Stack.Protected guard={status === 'linkWords'}>
            <Stack.Screen name="link-words" />
          </Stack.Protected>

          <Stack.Protected guard={status === 'onboarding'}>
            <Stack.Screen
              name="onboarding"
              options={{ headerShown: false }}
            />
          </Stack.Protected>
        </Stack>
      </ProfileProvider>

      <WordReminderListener />

      <ServerWakeNotice />
    </View>
  );
}