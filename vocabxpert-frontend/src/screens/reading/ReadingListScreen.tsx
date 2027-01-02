import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useProfile } from '../../contexts/ProfileContext';
import { colors } from '../../theme/colors';
import { radio } from '../../theme/radio';
import { spacing } from '../../theme/spacing';
import { getInterestLabel } from './interestLabel';
import {
  fetchReadings,
  requestReading,
  type CreationStatus,
  type ReadingSummary,
} from './services/readingService';

/** Quantos textos o app cria sozinho quando ainda não há nenhum. */
const STARTER_TEXTS = 3;
const POLL_MS = 3000;
/** Depois deste tempo, a tela explica que a demora é da IA. */
const SLOW_AFTER_MS = 20000;
const IDLE: CreationStatus = { creating: [], failure: null };

export default function ReadingListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { activeLanguage, isLoadingProfile } = useProfile();

  const [interests, setInterests] = useState<string[]>([]);
  const [items, setItems] = useState<ReadingSummary[]>([]);
  const [selectedInterest, setSelectedInterest] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [status, setStatus] = useState<CreationStatus>(IDLE);
  const [requesting, setRequesting] = useState(false);
  const [isSlow, setIsSlow] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [requestFailed, setRequestFailed] = useState(false);

  // Muda quando o idioma ou o nível muda, para descartar respostas do anterior.
  const shelf = activeLanguage ? `${activeLanguage.id}/${activeLanguage.level}` : null;
  const currentShelf = useRef(shelf);
  const loadedShelf = useRef<string | null>(null);
  currentShelf.current = shelf;

  useEffect(
    () => () => {
      currentShelf.current = null;
    },
    []
  );

  const create = useCallback(
    async (count: number, interest?: string) => {
      setRequesting(true);
      setRequestFailed(false);

      try {
        for (let i = 0; i < count; i++) {
          const next = await requestReading(interest);
          if (currentShelf.current !== shelf) return;
          setStatus(next);
        }
      } catch {
        if (currentShelf.current === shelf) setRequestFailed(true);
      } finally {
        if (currentShelf.current === shelf) setRequesting(false);
      }
    },
    [shelf]
  );

  /** Busca os textos e a situação dos que estão sendo escritos. */
  const update = useCallback(async () => {
    const data = await fetchReadings();
    if (currentShelf.current !== shelf) return;

    const isFirst = loadedShelf.current !== shelf;
    loadedShelf.current = shelf;

    setInterests(data.interests);
    setItems(data.items);
    setStatus({ creating: data.creating, failure: data.failure });
    // O interesse escolhido pode ter saído do perfil.
    setSelectedInterest((current) => (current && data.interests.includes(current) ? current : null));

    if (isFirst && data.items.length === 0 && data.creating.length === 0) {
      void create(STARTER_TEXTS);
    }
  }, [create, shelf]);

  const load = useCallback(
    async (isRefresh = false) => {
      const isNewShelf = loadedShelf.current !== shelf;

      if (isNewShelf) {
        setLoading(true);
        setItems([]);
        setSelectedInterest(null);
        setStatus(IDLE);
        setRequesting(false);
        setRequestFailed(false);
      }
      setRefreshing(isRefresh);
      setLoadFailed(false);

      try {
        await update();
      } catch {
        // Uma falha ao atualizar não esconde os textos que já estão na tela.
        if (currentShelf.current === shelf && (isNewShelf || isRefresh)) setLoadFailed(true);
      } finally {
        if (currentShelf.current === shelf) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [shelf, update]
  );

  useFocusEffect(
    useCallback(() => {
      if (isLoadingProfile) return;
      if (shelf) void load();
      else setLoading(false);
    }, [isLoadingProfile, load, shelf])
  );

  const isWriting = status.creating.length > 0;
  const creating = requesting || isWriting;

  // Enquanto a IA escreve, confere de tempos em tempos se o texto chegou.
  useFocusEffect(
    useCallback(() => {
      if (!isWriting) return;

      const poll = setInterval(() => void update().catch(() => undefined), POLL_MS);
      const slow = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);

      return () => {
        clearInterval(poll);
        clearTimeout(slow);
        setIsSlow(false);
      };
    }, [isWriting, update])
  );

  const createError = requestFailed
    ? t('reading.list.createFailed')
    : status.failure && !creating
      ? t(status.failure === 'QUOTA' ? 'reading.list.createQuota' : 'reading.list.createFailed')
      : null;

  const visibleItems = selectedInterest
    ? items.filter(({ interest }) => interest === selectedInterest)
    : items;

  const createLabel = selectedInterest
    ? t('reading.list.createAbout', { interest: getInterestLabel(selectedInterest, t).name })
    : t('reading.list.create');

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.s5 }]}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <View>
        <Text style={styles.title}>{t('reading.list.title')}</Text>
        <Text style={styles.subtitle}>
          {activeLanguage
            ? t('reading.list.subtitle', {
                language: t(`languagesScreen.languageNames.${activeLanguage.language}`),
                level: t(`levels.${activeLanguage.level.toLowerCase()}.label`),
              })
            : t('reading.list.noLanguage')}
        </Text>
      </View>

      {interests.length > 1 && !loading ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsRow}
          contentContainerStyle={styles.chips}
        >
          {[null, ...interests].map((interest) => {
            const selected = interest === selectedInterest;
            const label = interest && getInterestLabel(interest, t);

            return (
              <Pressable
                key={interest ?? 'all'}
                style={[styles.chip, selected && styles.chipSelected]}
                onPress={() => setSelectedInterest(interest)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {label ? `${label.icon} ${label.name}` : t('reading.list.all')}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      {loading ? <ActivityIndicator style={styles.loading} color={colors.primary} /> : null}

      {loadFailed ? (
        <View style={styles.notice}>
          <Text style={styles.noticeText}>{t('reading.list.loadFailed')}</Text>
          <Pressable onPress={() => load()} accessibilityRole="button" hitSlop={10}>
            <Text style={styles.link}>{t('common.retry')}</Text>
          </Pressable>
        </View>
      ) : null}

      {visibleItems.map((item) => {
        const interest = getInterestLabel(item.interest, t);

        return (
          <Pressable
            key={item.id}
            style={styles.card}
            onPress={() =>
              router.push({ pathname: '/reading/[readingId]', params: { readingId: item.id } })
            }
            accessibilityRole="button"
            accessibilityLabel={
              item.isRead ? `${item.title}, ${t('reading.list.read')}` : item.title
            }
          >
            <View style={styles.cardIcon}>
              <Text style={styles.cardEmoji}>{interest.icon}</Text>
            </View>
            <View style={styles.cardBody}>
              <View style={styles.cardTop}>
                <Text style={styles.cardInterest}>{interest.name}</Text>
                {item.isRead ? (
                  <View style={styles.readBadge}>
                    <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                    <Text style={styles.readText}>{t('reading.list.read')}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardPreview} numberOfLines={2}>
                {item.preview}
              </Text>
            </View>
          </Pressable>
        );
      })}

      {shelf && !loading && !loadFailed ? (
        <>
          {visibleItems.length === 0 && !creating && !createError ? (
            <Text style={styles.noticeText}>{t('reading.list.empty')}</Text>
          ) : null}
          {createError ? (
            <Text style={styles.noticeText}>{createError}</Text>
          ) : null}
          {creating && isSlow ? (
            <Text style={styles.noticeText}>{t('reading.list.slow')}</Text>
          ) : null}

          <Pressable
            style={[styles.createButton, creating && styles.createButtonBusy]}
            onPress={() => create(1, selectedInterest ?? undefined)}
            disabled={creating}
            accessibilityRole="button"
          >
            {creating ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Ionicons name="sparkles-outline" size={18} color={colors.primary} />
            )}
            <Text style={styles.createText}>
              {creating ? t('reading.list.creating') : createLabel}
            </Text>
          </Pressable>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  // O espaço de baixo deixa o último item acima do menu.
  content: { padding: spacing.s5, paddingBottom: 130, gap: spacing.s3 },

  title: { fontFamily: 'DM Sans Bold', fontSize: 24, color: colors.text },
  subtitle: {
    marginTop: spacing.s1,
    fontFamily: 'DM Sans',
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },

  chipsRow: { flexGrow: 0, marginHorizontal: -spacing.s5 },
  chips: { gap: spacing.s2, paddingHorizontal: spacing.s5 },
  chip: {
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: spacing.s3,
    borderRadius: radio.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipSelected: { borderColor: colors.primary, backgroundColor: colors.primary },
  chipText: { fontFamily: 'DM Sans Medium', fontSize: 13, color: colors.text },
  chipTextSelected: { color: '#fff' },

  loading: { marginTop: spacing.s8 },
  notice: { alignItems: 'center', gap: spacing.s2, paddingVertical: spacing.s4 },
  noticeText: {
    fontFamily: 'DM Sans Medium',
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
    textAlign: 'center',
  },
  link: { fontFamily: 'DM Sans SemiBold', fontSize: 14, color: colors.primary },

  card: {
    flexDirection: 'row',
    gap: spacing.s3,
    padding: spacing.s4,
    borderRadius: radio.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radio.sm,
    backgroundColor: colors.primaryLight,
  },
  cardEmoji: { fontSize: 22 },
  cardBody: { flex: 1 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  readBadge: { flexDirection: 'row', alignItems: 'center', gap: spacing.s1 },
  readText: { fontFamily: 'DM Sans Medium', fontSize: 12, color: colors.muted },
  cardInterest: { fontFamily: 'DM Sans Medium', fontSize: 12, color: colors.primary },
  cardTitle: {
    marginTop: 2,
    fontFamily: 'DM Sans Bold',
    fontSize: 16,
    lineHeight: 21,
    color: colors.text,
  },
  cardPreview: {
    marginTop: spacing.s1,
    fontFamily: 'DM Sans',
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },

  createButton: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s2,
    paddingHorizontal: spacing.s4,
    paddingVertical: spacing.s2,
    borderRadius: radio.full,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  createButtonBusy: { borderColor: colors.border },
  createText: {
    flexShrink: 1,
    fontFamily: 'DM Sans SemiBold',
    fontSize: 14,
    color: colors.primary,
    textAlign: 'center',
  },
});
