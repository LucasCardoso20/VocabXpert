import React from 'react';
import { Pressable, RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import { spacing } from '../../../theme/spacing';
import { radio } from '../../../theme/radio';
import type { HomeSearchResult } from '../searchHome';

interface Props {
  results: HomeSearchResult;
  incomplete: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onPressVocab: (vocabId: string) => void;
  onPressList: (listId: string) => void;
}

type Row = {
  key: string;
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string | null;
  tag?: string;
  onPress: () => void;
};

export default function HomeSearchResults({
  results,
  incomplete,
  refreshing,
  onRefresh,
  onPressVocab,
  onPressList,
}: Props) {
  const { t } = useTranslation();

  const listRows: Row[] = results.lists.map((list) => ({
    key: `list-${list.id}`,
    icon: 'document-text-outline',
    title: list.title,
    subtitle: t('home.vocabLists.flashcardsCount', { count: list.count }),
    onPress: () => onPressList(list.id),
  }));

  const vocabRows: Row[] = results.vocabs.map((vocab) => ({
    key: `vocab-${vocab.id}`,
    title: vocab.word,
    subtitle: vocab.translation,
    tag: vocab.listTitle,
    onPress: () => onPressVocab(vocab.id),
  }));

  const sections = [
    { title: t('home.searchBar.lists'), data: listRows },
    { title: t('home.searchBar.words'), data: vocabRows },
  ].filter((section) => section.data.length > 0);

  return (
    <SectionList
      sections={sections}
      keyExtractor={(row) => row.key}
      stickySectionHeadersEnabled={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListHeaderComponent={
        incomplete ? <Text style={styles.notice}>{t('home.searchBar.incomplete')}</Text> : null
      }
      renderSectionHeader={({ section }) => (
        <Text style={styles.sectionTitle}>{section.title}</Text>
      )}
      renderItem={({ item }) => (
        <Pressable style={styles.row} onPress={item.onPress} accessibilityRole="button">
          {item.icon && (
            <View style={styles.iconWrap}>
              <Ionicons name={item.icon} size={18} color={colors.primary} />
            </View>
          )}

          <View style={styles.rowText}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            {!!item.subtitle && (
              <Text style={styles.subtitle} numberOfLines={1}>
                {item.subtitle}
              </Text>
            )}
          </View>

          {!!item.tag && (
            <Text style={styles.tag} numberOfLines={1}>
              {item.tag}
            </Text>
          )}
          <Ionicons name="chevron-forward" size={16} color={colors.light} />
        </Pressable>
      )}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>{t('home.searchBar.noResultsTitle')}</Text>
          <Text style={styles.emptyText}>
            {t('home.searchBar.noResultsText', { query: results.query })}
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  // Espaço no fim para a barra de abas não cobrir o último resultado.
  content: { paddingHorizontal: spacing.s5, paddingBottom: 126 },

  notice: {
    fontSize: 12.5,
    color: colors.muted,
    fontFamily: 'DM Sans',
    marginBottom: spacing.s3,
  },
  sectionTitle: {
    fontSize: 13,
    color: colors.muted,
    fontFamily: 'DM Sans SemiBold',
    marginTop: spacing.s1,
    marginBottom: spacing.s2,
  },

  row: {
    minHeight: 64,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.s4,
    paddingVertical: spacing.s3,
    marginBottom: spacing.s2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1 },
  title: {
    fontSize: 15,
    color: colors.text,
    fontFamily: 'DM Sans SemiBold',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 12.5,
    color: colors.muted,
    fontFamily: 'DM Sans',
  },
  tag: {
    maxWidth: '35%',
    fontSize: 11.5,
    color: colors.primary,
    fontFamily: 'DM Sans Medium',
    backgroundColor: colors.primaryLight,
    borderRadius: radio.xs,
    paddingHorizontal: spacing.s2,
    paddingVertical: spacing.s1,
    overflow: 'hidden',
  },

  empty: {
    alignItems: 'center',
    paddingTop: spacing.s8,
    paddingHorizontal: spacing.s5,
    gap: spacing.s2,
  },
  emptyTitle: {
    fontSize: 16,
    color: colors.text,
    fontFamily: 'DM Sans Bold',
  },
  emptyText: {
    fontSize: 13,
    color: colors.muted,
    fontFamily: 'DM Sans',
    textAlign: 'center',
  },
});
