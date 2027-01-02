import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_SPACE } from '@/src/components/layout/CustomTabBar';
import Button from '@/src/components/ui/Button';
import { IconButton } from '@/src/components/ui/ScreenHeader';
import StatusView from '@/src/components/ui/StatusView';
import { useProfile } from '@/src/contexts/ProfileContext';
import { colors } from '@/src/theme/colors';
import { radio } from '@/src/theme/radio';
import { spacing } from '@/src/theme/spacing';
import { fonts } from '@/src/theme/typography';
import ListNameModal from '../lists/ListNameModal';
import { createList } from '../vocab/services/createVocabService';
import ListsGrid from './components/ListsGrid';
import RecentWords from './components/RecentWords';
import SearchBar from './components/SearchBar';
import SearchResults from './components/SearchResults';
import { searchWords } from './searchWords';
import { fetchWords } from './services/wordsService';
import type { WordsData } from './types';

/** O vocabulário da pessoa: achar, organizar e praticar. */
export default function WordsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { activeLanguage, isLoadingProfile } = useProfile();

  const [data, setData] = useState<WordsData | null>(null);
  const [query, setQuery] = useState('');
  const [createListOpen, setCreateListOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);

  const languageId = activeLanguage?.id ?? null;
  const loadedLanguageId = useRef<string | null | undefined>(undefined);
  const latestLoad = useRef(0);

  const load = useCallback(
    async (isRefresh = false) => {
      const loadId = ++latestLoad.current;
      const hasData = loadedLanguageId.current === languageId;

      if (!hasData) {
        setData(null);
        setQuery('');
      }
      setRefreshing(isRefresh);
      setFailed(false);

      try {
        const loaded = await fetchWords();
        if (loadId !== latestLoad.current) return;

        setData(loaded);
        loadedLanguageId.current = languageId;
      } catch (err) {
        if (loadId !== latestLoad.current) return;

        console.error('Failed to load words:', err);
        // Uma falha ao atualizar em segundo plano não apaga o que já está na tela.
        if (isRefresh || !hasData) setFailed(true);
      } finally {
        if (loadId === latestLoad.current) setRefreshing(false);
      }
    },
    [languageId]
  );

  useFocusEffect(
    useCallback(() => {
      if (!isLoadingProfile) void load();
    }, [isLoadingProfile, load])
  );

  const results = useMemo(
    () => (data ? searchWords(query, data.words, data.lists) : null),
    [data, query]
  );

  const openWord = (vocabId: string) =>
    router.push({ pathname: '/vocab/[vocabId]', params: { vocabId } });
  const openList = (listId: string) =>
    router.push({ pathname: '/lists/[listId]', params: { listId } });

  // Abre a lista recém-criada, onde dá para adicionar palavras.
  const handleCreateList = async (name: string) => {
    const created = await createList(name);
    setCreateListOpen(false);
    openList(created.id);
  };

  const refreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={() => void load(true)}
      tintColor={colors.primary}
    />
  );

  const renderContent = () => {
    if (failed) {
      return (
        <StatusView message={t('words.loadFailed')}>
          <Button label={t('common.retry')} onPress={() => void load()} />
        </StatusView>
      );
    }

    if (!data) return <StatusView mood="wave" message={t('common.loading')} />;

    if (results) {
      return (
        <SearchResults
          results={results}
          incomplete={data.incomplete}
          refreshing={refreshing}
          onRefresh={() => void load(true)}
          onPressVocab={openWord}
          onPressList={openList}
        />
      );
    }

    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={refreshControl}
      >
        <ListsGrid
          lists={data.lists}
          onPressList={openList}
          onAddList={() => setCreateListOpen(true)}
        />

        <Text style={styles.sectionTitle}>{t('words.practice.title')}</Text>
        <View style={styles.links}>
          <PracticeLink
            icon="calendar"
            title={t('words.practice.reviews')}
            text={
              data.dueNow
                ? t('progressScreen.attention.dueNow', { count: data.dueNow })
                : t('words.practice.reviewsText')
            }
            onPress={() => router.push('/reviews')}
          />
          <View style={styles.divider} />
          <PracticeLink
            icon="options"
            title={t('words.practice.custom')}
            text={t('words.practice.customText')}
            onPress={() => router.push('/study')}
          />
        </View>

        {data.recent.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>{t('words.recent')}</Text>
            <RecentWords
              words={data.recent}
              language={activeLanguage?.language}
              onPressWord={openWord}
            />
          </>
        ) : data.words.length > 0 ? (
          <StatusView
            fill={false}
            mood="celebrate"
            title={t('words.allLearnedTitle')}
            message={t('words.allLearnedText')}
          />
        ) : (
          <StatusView fill={false} title={t('words.emptyTitle')} message={t('words.emptyText')}>
            <Button
              icon="add"
              label={t('home.addVocabButton')}
              onPress={() => router.push('/vocab/create')}
            />
          </StatusView>
        )}
      </ScrollView>
    );
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          {t('words.title')}
        </Text>
        <IconButton
          icon="add"
          label={t('home.addVocabButton')}
          color="#FFFFFF"
          background={colors.primary}
          onPress={() => router.push('/vocab/create')}
        />
      </View>

      {/* Fica fora da rolagem para não perder o foco quando os resultados aparecem. */}
      <SearchBar value={query} onChangeText={setQuery} />

      {renderContent()}

      <ListNameModal
        visible={createListOpen}
        title={t('addVocab.modals.createListTitle')}
        confirmLabel={t('addVocab.modals.create')}
        errorMessage={t('addVocab.alerts.createListFailed')}
        onClose={() => setCreateListOpen(false)}
        onSave={handleCreateList}
      />
    </View>
  );
}

interface PracticeLinkProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  text: string;
  onPress: () => void;
}

function PracticeLink({ icon, title, text, onPress }: PracticeLinkProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={styles.linkIcon}>
        <Ionicons name={icon} size={22} color={colors.ink} />
      </View>
      <View style={styles.linkTexts}>
        <Text style={styles.linkTitle}>{title}</Text>
        <Text style={styles.linkText}>{text}</Text>
      </View>
      <Ionicons name="arrow-forward" size={20} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s3,
    paddingHorizontal: spacing.s5,
    paddingTop: spacing.s3,
    paddingBottom: spacing.s4,
  },
  title: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 42,
    letterSpacing: -0.5,
    color: colors.text,
  },
  content: { paddingHorizontal: spacing.s5, paddingBottom: TAB_BAR_SPACE },
  sectionTitle: {
    marginTop: spacing.s6,
    marginBottom: spacing.s3,
    fontFamily: fonts.title,
    fontSize: 20,
    color: colors.text,
  },

  links: {
    paddingHorizontal: spacing.s4,
    borderRadius: radio.lg,
    backgroundColor: colors.surface,
  },
  link: {
    minHeight: 84,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    paddingVertical: spacing.s3,
  },
  pressed: { opacity: 0.6 },
  divider: { height: 1, backgroundColor: colors.border },
  linkIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radio.full,
    backgroundColor: colors.sun,
  },
  linkTexts: { flex: 1 },
  linkTitle: { fontFamily: 'DM Sans Bold', fontSize: 16, color: colors.text },
  linkText: { marginTop: 2, fontFamily: 'DM Sans', fontSize: 14, color: colors.muted },
});
