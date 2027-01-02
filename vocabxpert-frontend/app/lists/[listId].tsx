import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { radio } from '../../src/theme/radio';

import {
  deleteList,
  fetchVocabListDetail,
  renameList,
  type VocabListDetail,
  type VocabListItem,
} from '../../src/screens/lists/services/vocabListDetailService';
import {
  cacheInitialStudyExercise,
  createStudySession,
} from '../../src/screens/study/services/studyService';
import { deleteVocab, setVocabLearned } from '../../src/screens/vocab/services/vocabDetailService';
import ListNameModal from '../../src/screens/lists/ListNameModal';
import ActionMenu, { type ActionMenuItem } from '../../src/components/common/ActionMenu';
import ConfirmDeleteModal from '../../src/components/common/ConfirmDeleteModal';
import { useTranslation } from 'react-i18next';
import { getListName } from '@/src/i18n/listName';

const STUDY_SESSION_SIZE = 10;

type OpenModal = 'listMenu' | 'renameList' | 'deleteList' | 'vocabMenu' | 'deleteVocab' | null;

/** As aprendidas ficam no fim da lista, atrás de um título que abre e fecha. */
type Row = VocabListItem | { id: 'learned-header' };

export default function VocabListDetailScreen() {
  const { t } = useTranslation(); // Inicialize o hook de tradução
  const router = useRouter();
  const { listId } = useLocalSearchParams<{ listId: string }>();

  const [data, setData] = useState<VocabListDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [showLearned, setShowLearned] = useState(false);

  const [openModal, setOpenModal] = useState<OpenModal>(null);
  const [selectedVocab, setSelectedVocab] = useState<VocabListItem | null>(null);
  const closeModal = useCallback(() => setOpenModal(null), []);

  const load = useCallback(
    async (isRefresh = false) => {
      if (!listId) return;

      try {
        setError(null);
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        const res = await fetchVocabListDetail(String(listId));
        setData(res);
      } catch (e: any) {
        console.error('Erro ao carregar lista:', e?.response?.data || e?.message || e);

        const apiError = e?.response?.data?.error;
        if (apiError === 'LIST_NOT_FOUND') {
          setError(t('vocabListDetail.errors.notFound')); // Traduzido
        } else {
          setError(t('vocabListDetail.errors.loadFailed')); // Traduzido
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [listId, t] // Adicione 't' como dependência
  );

  useFocusEffect(
    useCallback(() => {
      load(false);
    }, [load])
  );

  const [startingStudy, setStartingStudy] = useState(false);
  const onStudyList = useCallback(async () => {
    if (!listId) return;

    try {
      setStartingStudy(true);

      const session = await createStudySession({
        listId: String(listId),
        exerciseType: 'RANDOM',
        scope: 'ALL',
        limit: STUDY_SESSION_SIZE,
        direction: 'WORD_TO_TRANSLATION',
      });

      if (!session.firstExercise) {
        Alert.alert(t('studyList.emptyTitle'), t('studyList.emptyMessage'));
        return;
      }

      await cacheInitialStudyExercise(session.sessionId, session.firstExercise);

      router.push({
        pathname: '/study/exercise',
        params: { sessionId: session.sessionId, listId: String(listId) },
      });
    } catch (e: any) {
      console.error('Erro ao estudar lista:', e?.response?.data || e?.message || e);
      Alert.alert(
        t('studyConfig.startSession.genericErrorTitle'),
        t('studyConfig.startSession.genericErrorMessage')
      );
    } finally {
      setStartingStudy(false);
    }
  }, [listId, router, t]);

  const filteredItems = useMemo(() => {
    const items = data?.items ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return items;

    return items.filter(
      (item) =>
        item.word.toLowerCase().includes(q) || item.translation?.toLowerCase().includes(q) // Adicionado '?' para safe navigation
    );
  }, [data?.items, query]);

  const studyingItems = filteredItems.filter((item) => !item.learnedAt);
  const learnedItems = filteredItems.filter((item) => item.learnedAt);
  // Na busca, as aprendidas aparecem sem precisar abrir a seção.
  const learnedOpen = showLearned || !!query.trim();
  const rows: Row[] = [...studyingItems];
  if (learnedItems.length > 0) {
    rows.push({ id: 'learned-header' }, ...(learnedOpen ? learnedItems : []));
  }

  const toggleLearned = useCallback(
    async (item: VocabListItem) => {
      const save = (learnedAt: string | null) =>
        setData(
          (prev) =>
            prev && {
              ...prev,
              items: prev.items.map((other) =>
                other.id === item.id ? { ...other, learnedAt } : other
              ),
            }
        );

      // Muda na hora e volta atrás se o servidor recusar.
      save(item.learnedAt ? null : new Date().toISOString());
      try {
        await setVocabLearned(item.id, !item.learnedAt);
      } catch (e: any) {
        console.error('Erro ao marcar como aprendida:', e?.response?.data || e?.message || e);
        save(item.learnedAt ?? null);
        Alert.alert(t('common.error'), t('learnedVocab.failed'));
      }
    },
    [t]
  );

  const renderVocab = useCallback(
    (item: VocabListItem) => (
      <Pressable
        style={styles.row}
        onPress={() => {
          router.push({
            pathname: '/vocab/[vocabId]',
            params: { vocabId: item.id },
          });
        }}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.word} numberOfLines={3}>
            {item.word}
          </Text>
          {/* Correção para 'item.translation' is possibly 'null'. */}
          {!!item.translation && (
            <Text style={styles.translation} numberOfLines={3}>
              {item.translation}
            </Text>
          )}
        </View>

        <Pressable
          style={styles.learnedBtn}
          onPress={() => toggleLearned(item)}
          accessibilityRole="button"
          accessibilityLabel={`${t(item.learnedAt ? 'learnedVocab.unmark' : 'learnedVocab.mark')}: ${item.word}`}
        >
          <Ionicons
            name={item.learnedAt ? 'checkmark-circle' : 'checkmark-circle-outline'}
            size={24}
            color={item.learnedAt ? colors.success : colors.light}
          />
        </Pressable>

        <Pressable
          style={styles.rowMenuBtn}
          onPress={() => {
            setSelectedVocab(item);
            setOpenModal('vocabMenu');
          }}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t('manageList.vocabOptions', { word: item.word })}
        >
          <Ionicons name="ellipsis-vertical" size={18} color={colors.muted} />
        </Pressable>
      </Pressable>
    ),
    [router, t, toggleLearned]
  );

  const renderItem = ({ item }: { item: Row }) =>
    'word' in item ? (
      renderVocab(item)
    ) : (
      <Pressable
        style={styles.learnedHeader}
        onPress={() => setShowLearned((open) => !open)}
        disabled={!!query.trim()}
        accessibilityRole="button"
        accessibilityState={{ expanded: learnedOpen }}
      >
        <Text style={styles.learnedHeaderText}>
          {t('learnedVocab.section', { count: learnedItems.length })}
        </Text>
        <Ionicons
          name={learnedOpen ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.muted}
        />
      </Pressable>
    );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.primaryBtnText}>{t('common.loading')}</Text>
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error ?? t('vocabListDetail.errors.noData')}</Text>

        <Pressable style={styles.primaryBtn} onPress={() => load(false)}>
          <Text style={styles.primaryBtnText}>{t('common.tryAgain')}</Text>
        </Pressable>

        <Pressable style={styles.secondaryBtn} onPress={() => router.back()}>
          <Text style={styles.secondaryBtnText}>{t('common.back')}</Text>
        </Pressable>
      </View>
    );
  }

  const listActions: ActionMenuItem[] = [
    {
      label: t('manageList.rename'),
      icon: 'create-outline',
      onPress: () => setOpenModal('renameList'),
    },
  ];
  // A lista padrão do idioma não pode ser apagada.
  if (!data.isDefault) {
    listActions.push({
      label: t('manageList.delete'),
      icon: 'trash-outline',
      destructive: true,
      onPress: () => setOpenModal('deleteList'),
    });
  }

  const vocabActions: ActionMenuItem[] = [
    {
      label: t('editVocab.title'),
      icon: 'create-outline',
      onPress: () => {
        closeModal();
        if (selectedVocab) {
          router.push({
            pathname: '/vocab/edit/[vocabId]',
            params: { vocabId: selectedVocab.id },
          });
        }
      },
    },
    {
      label: t('editVocab.delete'),
      icon: 'trash-outline',
      destructive: true,
      onPress: () => setOpenModal('deleteVocab'),
    },
  ];

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.iconBtn} onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {getListName(data)}
          </Text>
          <Text style={styles.headerSubtitle}>
            {t('vocabListDetail.subtitle', { count: data.items.length })}
          </Text>
        </View>

        <Pressable
          style={styles.iconBtn}
          onPress={() => setOpenModal('listMenu')}
          accessibilityRole="button"
          accessibilityLabel={t('manageList.options')}
        >
          <Ionicons name="ellipsis-horizontal" size={20} color={colors.text} />
        </Pressable>

        {/* Botão + já manda listId pra /vocab/create */}
        <Pressable
          style={[styles.iconBtn, styles.addBtn]}
          onPress={() => {
            router.push({
              pathname: '/vocab/create',
              params: { listId: data.id },
            });
          }}
          hitSlop={10}
        >
          <Ionicons name="add" size={20} color="#fff" />
        </Pressable>
      </View>

      {data.items.some((item) => !item.learnedAt) && (
        <Pressable
          style={[styles.primaryBtn, styles.studyBtn]}
          onPress={onStudyList}
          disabled={startingStudy}
          accessibilityRole="button"
          accessibilityLabel={t('studyList.button')}
        >
          {startingStudy ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Ionicons name="school-outline" size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>{t('studyList.button')}</Text>
            </>
          )}
        </Pressable>
      )}

      {/* Search */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={16} color={colors.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder={t('vocabListDetail.searchPlaceholder')} // Traduzido
          placeholderTextColor={colors.light}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          autoCapitalize="none"
        />
        {!!query && (
          <Pressable onPress={() => setQuery('')} hitSlop={10}>
            <Ionicons name="close-circle" size={18} color={colors.muted} />
          </Pressable>
        )}
      </View>

      {/* List */}
      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[styles.listContent, filteredItems.length === 0 && { flex: 1 }]}
        ItemSeparatorComponent={() => <View style={{ height: spacing.s2 }} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
        ListHeaderComponent={
          studyingItems.length === 0 && learnedItems.length > 0 && !query.trim() ? (
            <Text style={styles.allLearned}>{t('learnedVocab.allLearned')}</Text>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              {query.trim() ? t('vocabListDetail.empty.noResultsTitle') : t('vocabListDetail.empty.title')}
            </Text>
            <Text style={styles.emptyText}>
              {query.trim() ? t('vocabListDetail.empty.noResultsText') : t('vocabListDetail.empty.addFirstVocab')}
            </Text>

            {!query.trim() && (
              <Pressable
                style={styles.primaryBtn}
                onPress={() =>
                  router.push({
                    pathname: '/vocab/create',
                    params: { listId: data.id },
                  })
                }
              >
                <Text style={styles.primaryBtnText}>{t('vocabListDetail.empty.addVocabButton')}</Text>
              </Pressable>
            )}
          </View>
        }
      />

      <ActionMenu
        visible={openModal === 'listMenu'}
        title={getListName(data)}
        items={listActions}
        onClose={closeModal}
      />
      <ListNameModal
        visible={openModal === 'renameList'}
        title={t('manageList.rename')}
        confirmLabel={t('common.save')}
        errorMessage={t('manageList.renameFailed')}
        initialName={getListName(data)}
        onClose={closeModal}
        onSave={async (name) => {
          // Sem mudança, a lista padrão continua com o nome traduzível.
          if (name !== getListName(data)) {
            await renameList(data.id, name);
            setData({ ...data, name });
          }
          closeModal();
        }}
      />
      <ConfirmDeleteModal
        visible={openModal === 'deleteList'}
        title={t('manageList.deleteTitle', { name: data.name })}
        message={
          data.items.length
            ? t('manageList.deleteMessage', { count: data.items.length })
            : t('manageList.deleteEmptyMessage')
        }
        errorMessage={t('manageList.deleteFailed')}
        onClose={closeModal}
        onConfirm={async () => {
          await deleteList(data.id);
          closeModal();
          router.back();
        }}
      />

      <ActionMenu
        visible={openModal === 'vocabMenu'}
        title={selectedVocab?.word ?? ''}
        items={vocabActions}
        onClose={closeModal}
      />
      <ConfirmDeleteModal
        visible={openModal === 'deleteVocab'}
        title={t('editVocab.deleteTitle', { word: selectedVocab?.word ?? '' })}
        message={t('editVocab.deleteMessage')}
        errorMessage={t('editVocab.deleteFailed')}
        onClose={closeModal}
        onConfirm={async () => {
          if (!selectedVocab) return;
          await deleteVocab(selectedVocab.id);
          setData({ ...data, items: data.items.filter((item) => item.id !== selectedVocab.id) });
          closeModal();
        }}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },

  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.s5,
    gap: spacing.s3,
  },

  header: {
    paddingTop: spacing.s3,
    paddingHorizontal: spacing.s4,
    paddingBottom: spacing.s2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s2,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radio.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  learnedBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  learnedHeader: {
    minHeight: 44,
    marginTop: spacing.s2,
    paddingHorizontal: spacing.s1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  learnedHeaderText: {
    fontSize: 14,
    color: colors.muted,
    fontFamily: 'DM Sans SemiBold',
  },
  allLearned: {
    paddingVertical: spacing.s4,
    fontSize: 13,
    color: colors.muted,
    fontFamily: 'DM Sans',
    textAlign: 'center',
  },
  rowMenuBtn: {
    width: 32,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    backgroundColor: colors.primary,
    borderColor: 'transparent',
  },
  headerTitle: {
    fontSize: 16,
    color: colors.text,
    fontFamily: 'DM Sans Bold',
  },
  headerSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: colors.muted,
    fontFamily: 'DM Sans',
  },

  searchBox: {
    marginHorizontal: spacing.s4,
    marginTop: spacing.s2,
    marginBottom: spacing.s3,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.s3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s2,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontFamily: 'DM Sans',
    fontSize: 14,
  },

  listContent: {
    paddingHorizontal: spacing.s4,
    paddingBottom: spacing.s6,
  },

  row: {
    minHeight: 64,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.s4,
    paddingVertical: spacing.s3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
  },
  word: {
    fontSize: 15,
    color: colors.text,
    fontFamily: 'DM Sans SemiBold',
  },
  translation: {
    marginTop: 4,
    fontSize: 12.5,
    color: colors.muted,
    fontFamily: 'DM Sans',
  },

  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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

  primaryBtn: {
    marginTop: spacing.s2,
    height: 48,
    borderRadius: radio.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.s5,
  },
  primaryBtnText: {
    color: '#fff',
    fontFamily: 'DM Sans SemiBold',
    fontSize: 14,
  },

  studyBtn: {
    marginHorizontal: spacing.s4,
    flexDirection: 'row',
    gap: spacing.s2,
  },

  secondaryBtn: {
    height: 44,
    borderRadius: radio.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.s5,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryBtnText: {
    color: colors.text,
    fontFamily: 'DM Sans SemiBold',
    fontSize: 14,
  },

  errorText: {
    color: colors.text,
    fontFamily: 'DM Sans Medium',
    fontSize: 14,
    textAlign: 'center',
  },
});