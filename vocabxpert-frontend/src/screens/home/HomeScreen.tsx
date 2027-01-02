import React, { useCallback, useRef, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_SPACE } from '@/src/components/layout/CustomTabBar';
import LanguagePicker from '@/src/components/layout/LanguagePicker';
import Button from '@/src/components/ui/Button';
import Highlight from '@/src/components/ui/Highlight';
import StatusView from '@/src/components/ui/StatusView';
import { useProfile } from '@/src/contexts/ProfileContext';
import { syncWordReminders } from '@/src/services/reminders/wordReminders';
import { colors } from '@/src/theme/colors';
import { radio } from '@/src/theme/radio';
import { spacing } from '@/src/theme/spacing';
import { fonts } from '@/src/theme/typography';
import type { ReadingSummary } from '../reading/services/readingService';
import { useStartStudy } from '../study/useStartStudy';
import { NextReadingCard, WordOfTheDayCard } from './components/DiscoverCards';
import SessionCard from './components/SessionCard';
import WeekCard from './components/WeekCard';
import { DAILY_WORDS, fetchNextReading, fetchToday, type Today } from './services/todayService';

/** Responde a uma pergunta só: o que eu faço agora? */
export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { profile, activeLanguage, isLoadingProfile, refreshProfile } = useProfile();
  const { start, starting } = useStartStudy();

  const [today, setToday] = useState<Today | null>(null);
  const [reading, setReading] = useState<ReadingSummary | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);

  const languageId = activeLanguage?.id ?? null;
  // Idioma e número do último carregamento, para descartar respostas atrasadas.
  const loadedLanguageId = useRef<string | null>(null);
  const latestLoad = useRef(0);

  const load = useCallback(
    async (isRefresh = false) => {
      if (!languageId) return;

      const loadId = ++latestLoad.current;
      const hasData = loadedLanguageId.current === languageId;

      if (!hasData) {
        setToday(null);
        setReading(null);
      }
      setRefreshing(isRefresh);
      setFailed(false);

      void fetchNextReading().then((next) => {
        if (loadId === latestLoad.current) setReading(next);
      });

      try {
        const data = await fetchToday();
        if (loadId !== latestLoad.current) return;

        setToday(data);
        loadedLanguageId.current = languageId;
        void syncWordReminders();
      } catch (err) {
        if (loadId !== latestLoad.current) return;

        console.error('Failed to load home data:', err);
        // Uma falha ao atualizar em segundo plano não apaga o que já está na tela.
        if (isRefresh || !hasData) setFailed(true);
      } finally {
        if (loadId === latestLoad.current) setRefreshing(false);
      }
    },
    [languageId]
  );

  // Ao voltar para a aba, atualiza sem mostrar "carregando".
  useFocusEffect(
    useCallback(() => {
      if (!isLoadingProfile) void load();
    }, [isLoadingProfile, load])
  );

  const startSession = async () => {
    if (!today?.session) return;

    const started = await start({
      listId: today.session.listId,
      scope: 'DUE',
      limit: DAILY_WORDS,
      direction: 'WORD_TO_TRANSLATION',
      exerciseType: 'RANDOM',
    });
    if (!started) void load();
  };

  const name = profile?.displayName?.trim() || t('home.header.defaultUserName');

  const renderContent = () => {
    if (!isLoadingProfile && profile && !activeLanguage) {
      return (
        <StatusView fill={false} title={t('home.noLanguage')}>
          <Button
            label={t('home.header.manageLanguages')}
            onPress={() => router.push('/languages')}
          />
        </StatusView>
      );
    }

    if (failed || (!isLoadingProfile && !profile)) {
      return (
        <StatusView fill={false} message={t('home.errors.loadFailed')}>
          <Button
            label={t('common.retry')}
            onPress={() => void (profile ? load() : refreshProfile())}
          />
        </StatusView>
      );
    }

    if (!today) return <StatusView fill={false} mood="wave" message={t('home.loading')} />;

    const { wordOfTheDay } = today;

    return (
      <>
        <View accessible accessibilityRole="header">
          <Text style={styles.hello}>{t('home.hello', { name })}</Text>
          <Highlight>
            {t(
              today.studiedToday
                ? 'home.headline.studied'
                : today.hasWords
                  ? 'home.headline.ready'
                  : 'home.headline.first'
            )}
          </Highlight>
        </View>

        <SessionCard
          today={today}
          starting={starting}
          onStart={() => void startSession()}
          onAddWord={() => router.push('/vocab/create')}
          onPractice={() => router.push('/study')}
        />

        <WeekCard
          streak={today.streak}
          week={today.week}
          onPress={() => router.push('/progress')}
        />

        {wordOfTheDay ? (
          <WordOfTheDayCard
            word={wordOfTheDay}
            language={activeLanguage?.language}
            onPress={() =>
              router.push({ pathname: '/vocab/[vocabId]', params: { vocabId: wordOfTheDay.id } })
            }
          />
        ) : null}

        {reading ? (
          <NextReadingCard
            reading={reading}
            onPress={() =>
              router.push({ pathname: '/reading/[readingId]', params: { readingId: reading.id } })
            }
          />
        ) : null}
      </>
    );
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable
          style={({ pressed }) => [styles.avatar, pressed && styles.pressed]}
          onPress={() => router.push('/profile')}
          accessibilityRole="button"
          accessibilityLabel={t('home.header.myProfile')}
        >
          <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
        </Pressable>
        <LanguagePicker />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void load(true)}
            tintColor={colors.primary}
          />
        }
      >
        {renderContent()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
    paddingHorizontal: spacing.s5,
    paddingVertical: spacing.s2,
  },
  avatar: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radio.full,
    backgroundColor: colors.primary,
  },
  pressed: { opacity: 0.7 },
  avatarText: { fontFamily: fonts.display, fontSize: 20, color: '#FFFFFF' },
  content: {
    gap: spacing.s3,
    paddingHorizontal: spacing.s5,
    paddingTop: spacing.s2,
    paddingBottom: TAB_BAR_SPACE,
  },
  hello: {
    marginBottom: 2,
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 42,
    letterSpacing: -0.5,
    color: colors.text,
  },
});
