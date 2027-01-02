import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Button from '@/src/components/ui/Button';
import Chip from '@/src/components/ui/Chip';
import StatusView from '@/src/components/ui/StatusView';
import { useProfile } from '@/src/contexts/ProfileContext';
import { getListName } from '@/src/i18n/listName';
import { colors } from '../../theme/colors';
import { radio } from '../../theme/radio';
import { spacing } from '../../theme/spacing';
import { fonts } from '../../theme/typography';
import {
  fetchStudyConfig,
  fetchStudyLists,
  type SessionExerciseType,
  type StudyConfig,
  type StudyDirection,
  type StudyList,
  type StudyScope,
} from './services/studyService';
import { useStartStudy } from './useStartStudy';

const AMOUNTS = [5, 10, 20, 30];
const SCOPES: StudyScope[] = ['DUE', 'ALL', 'LAST_10'];
const DIRECTIONS: StudyDirection[] = ['WORD_TO_TRANSLATION', 'TRANSLATION_TO_WORD'];

const EXERCISE_OPTIONS: {
  type: SessionExerciseType;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}[] = [
  { type: 'RANDOM', icon: 'shuffle' },
  { type: 'FLASHCARD', icon: 'layers-outline' },
  { type: 'MULTIPLE_CHOICE_TRANSLATION', icon: 'list-outline' },
  { type: 'CLOZE', icon: 'create-outline' },
  { type: 'CHOOSE_CORRECT_EXAMPLE', icon: 'checkmark-circle-outline' },
  { type: 'WORD_ORDER', icon: 'reorder-three-outline' },
  { type: 'DICTATION', icon: 'volume-high-outline' },
  { type: 'MATCH', icon: 'git-compare-outline' },
  { type: 'CREATE_SENTENCE', icon: 'chatbubble-ellipses-outline' },
];

/** Treino montado pela pessoa. A sessão do dia, sem escolhas, fica na primeira aba. */
export default function StudyConfigScreen() {
  const { activeLanguage, isLoadingProfile } = useProfile();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { start, starting } = useStartStudy();

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const [config, setConfig] = useState<StudyConfig | null>(null);
  const [lists, setLists] = useState<StudyList[]>([]);

  const [listId, setListId] = useState('');
  const [scope, setScope] = useState<StudyScope>('DUE');
  const [limit, setLimit] = useState(10);
  const [direction, setDirection] = useState<StudyDirection>('WORD_TO_TRANSLATION');
  const [exerciseType, setExerciseType] = useState<SessionExerciseType>('RANDOM');
  const [showMore, setShowMore] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setFailed(false);

      const [studyConfig, studyLists] = await Promise.all([fetchStudyConfig(), fetchStudyLists()]);
      const { defaults } = studyConfig;

      setConfig(studyConfig);
      setLists(studyLists);
      setListId((studyLists.find((list) => list.isDefault) ?? studyLists[0])?.id ?? '');
      setScope(defaults.scope);
      setLimit(defaults.limit);
      setDirection(defaults.direction);
      setExerciseType(defaults.exerciseType);
    } catch (err: any) {
      console.error(
        '[StudyConfigScreen] load error:',
        err?.response?.data ?? err?.message ?? err
      );
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoadingProfile && activeLanguage?.id) void load();
  }, [activeLanguage?.id, isLoadingProfile, load]);

  if (failed) {
    return (
      <StatusView message={t('studyConfig.errors.loadConfig')}>
        <Button label={t('common.tryAgain')} onPress={() => void load()} />
      </StatusView>
    );
  }

  if (loading) return <StatusView mood="wave" message={t('studyConfig.loadingText')} />;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View>
          <Text style={styles.title} accessibilityRole="header">
            {t('studyConfig.title')}
          </Text>
          <Text style={styles.subtitle}>{t('studyConfig.subtitle')}</Text>
        </View>

        <Section title={t('studyConfig.listSection.title')}>
          {lists.length === 0 ? (
            <Text style={styles.subtitle}>{t('studyConfig.listSection.emptyState')}</Text>
          ) : (
            lists.map((list) => (
              <Chip
                key={list.id}
                label={getListName(list)}
                selected={list.id === listId}
                onPress={() => setListId(list.id)}
              />
            ))
          )}
        </Section>

        <Section title={t('studyConfig.reviewSection.title')}>
          {SCOPES.filter((item) => !config || config.scopes.includes(item)).map((item) => (
            <Chip
              key={item}
              label={t(`studyConfig.reviewSection.scope.${item}`)}
              selected={scope === item}
              onPress={() => setScope(item)}
            />
          ))}
        </Section>

        <Section title={t('studyConfig.reviewSection.quantityTitle')}>
          {AMOUNTS.map((amount) => (
            <Chip
              key={amount}
              label={String(amount)}
              selected={limit === amount}
              onPress={() => setLimit(amount)}
            />
          ))}
        </Section>

        <Pressable
          style={styles.more}
          onPress={() => setShowMore((open) => !open)}
          accessibilityRole="button"
          accessibilityState={{ expanded: showMore }}
        >
          <View style={styles.moreTexts}>
            <Text style={styles.moreTitle}>{t('studyConfig.more')}</Text>
            <Text style={styles.moreText}>
              {t(`studyConfig.exerciseFormatSection.option.${exerciseType}`)} ·{' '}
              {t(`studyConfig.directionSection.option.${direction}`)}
            </Text>
          </View>
          <Ionicons
            name={showMore ? 'chevron-up' : 'chevron-down'}
            size={22}
            color={colors.muted}
          />
        </Pressable>

        {showMore ? (
          <>
            <Section title={t('studyConfig.exerciseFormatSection.title')}>
              {EXERCISE_OPTIONS.filter(
                ({ type }) => !config || config.exerciseTypes.includes(type)
              ).map(({ type, icon }) => {
                const selected = exerciseType === type;

                return (
                  <Pressable
                    key={type}
                    style={[styles.format, selected && styles.formatSelected]}
                    onPress={() => setExerciseType(type)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                  >
                    <Ionicons name={icon} size={24} color={selected ? colors.sun : colors.primary} />
                    <Text style={[styles.formatText, selected && styles.formatTextSelected]}>
                      {t(`studyConfig.exerciseFormatSection.option.${type}`)}
                    </Text>
                  </Pressable>
                );
              })}
            </Section>

            <Section title={t('studyConfig.directionSection.title')}>
              {DIRECTIONS.map((item) => (
                <Chip
                  key={item}
                  label={t(`studyConfig.directionSection.option.${item}`)}
                  selected={direction === item}
                  onPress={() => setDirection(item)}
                />
              ))}
            </Section>
          </>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.s4 }]}>
        <Button
          label={t('studyConfig.startButton')}
          loading={starting}
          disabled={!listId}
          onPress={() => void start({ listId, scope, limit, direction, exerciseType })}
        />
      </View>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.options}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { gap: spacing.s6, padding: spacing.s5, paddingTop: spacing.s2 },
  title: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.s1,
    fontFamily: 'DM Sans',
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
  },

  section: { gap: spacing.s3 },
  sectionTitle: { fontFamily: fonts.title, fontSize: 18, color: colors.text },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },

  more: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    paddingHorizontal: spacing.s4,
    paddingVertical: spacing.s3,
    borderRadius: radio.lg,
    backgroundColor: colors.primaryMid,
  },
  moreTexts: { flex: 1 },
  moreTitle: { fontFamily: 'DM Sans Bold', fontSize: 16, color: colors.text },
  moreText: { marginTop: 2, fontFamily: 'DM Sans', fontSize: 14, color: colors.muted },

  format: {
    width: '31.5%',
    minHeight: 96,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: spacing.s2,
    borderRadius: radio.md,
    backgroundColor: colors.surface,
  },
  formatSelected: { backgroundColor: colors.ink },
  formatText: {
    fontFamily: 'DM Sans SemiBold',
    fontSize: 13,
    lineHeight: 17,
    color: colors.text,
    textAlign: 'center',
  },
  formatTextSelected: { color: '#FFFFFF' },

  footer: {
    paddingHorizontal: spacing.s5,
    paddingTop: spacing.s3,
    backgroundColor: colors.background,
  },
});
