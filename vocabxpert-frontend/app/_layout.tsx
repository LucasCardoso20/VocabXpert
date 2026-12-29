import { Stack, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next'; // Importe o hook useTranslation
import '../src/i18n/i18n'; // Importe o arquivo de configuração do i18n

import { appStorage } from '@/src/storage/appStorage';
import { restoreDevUser } from '@/src/storage/restoreDevUser';
import { useAppFonts } from '@/src/theme/typography';
import { ProfileProvider } from '@/src/contexts/ProfileContext';
SplashScreen.preventAutoHideAsync();

type OnboardingStatus = 'loading' | 'completed' | 'not_completed';

export default function RootLayout() {
  const { t } = useTranslation(); // Inicialize o hook de tradução
  const router = useRouter();
  const fontsLoaded = useAppFonts();

  const [onboardingStatus, setOnboardingStatus] =
    useState<OnboardingStatus>('loading');

  useEffect(() => {
    async function checkOnboarding() {
      try {
        await restoreDevUser();

        const onboarded = await appStorage.getItem('onboarded');

        setOnboardingStatus(
          onboarded === 'true' ? 'completed' : 'not_completed'
        );
      } catch (error) {
        console.error('Failed to check onboarding status:', error);

        // Em caso de falha, o caminho seguro é exibir onboarding.
        setOnboardingStatus('not_completed');
      }
    }

    void checkOnboarding();
  }, []);

  // O Expo Router sempre abre a rota "/", mesmo com outro initialRouteName.
  useEffect(() => {
    if (fontsLoaded && onboardingStatus === 'not_completed') {
      router.replace('/onboarding');
    }
  }, [fontsLoaded, onboardingStatus, router]);

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded && onboardingStatus !== 'loading') {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded, onboardingStatus]);

  // Mantém a Splash Screen enquanto fontes e storage são verificados.
  if (!fontsLoaded || onboardingStatus === 'loading') {
    return null;
  }

  const initialRouteName =
    onboardingStatus === 'completed' ? '(tabs)' : 'onboarding';

  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <StatusBar style="dark" />

      <ProfileProvider>
        <Stack
          initialRouteName={initialRouteName}
          screenOptions={{
            headerShown: false,
            animation: 'fade_from_bottom',
            animationDuration: 220,
            gestureEnabled: true,
          }}
        >
          <Stack.Screen
            name="onboarding"
            options={{ headerShown: false }}
          />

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
            name="vocab/edit/[vocabId]"
            options={{
              headerShown: true,
              title: t('editVocab.title'),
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


        </Stack>
      </ProfileProvider>
    </View>
  );
}