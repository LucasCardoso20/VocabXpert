import React, { useCallback, useMemo, useState } from 'react';
import {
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { radio } from '../../src/theme/radio';
import { fonts } from '../../src/theme/typography';
import Button from '../../src/components/ui/Button';
import ScreenHeader, { IconButton } from '../../src/components/ui/ScreenHeader';
import StatusView from '../../src/components/ui/StatusView';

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
  const insets = useSafeAreaInsets();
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
      (item) => item.word.toLowerCase().includes(q) || item.translation?.toLowerCase().includes(q) // Adicionado '?' para safe navigation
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

  // Ao voltar de outra tela, a lista continua visível enquanto recarrega.
  if (loading && !data) {
    return (
      <View style={styles.screen}>
        <ScreenHeader />
        <StatusView mood="think" message={t('common.loading')} />
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.screen}>
        <ScreenHeader />
        <StatusView mood="rest" message={error ?? t('vocabListDetail.errors.noData')}>
          <Button label={t('common.tryAgain')} onPress={() => load(false)} />
        </StatusView>
      </View>
    );
  }

  const addVocab = () => router.push({ pathname: '/vocab/create', params: { listId: data.id } });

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
      <ScreenHeader>
        <IconButton
          icon="ellipsis-horizontal"
          label={t('manageList.options')}
          onPress={() => setOpenModal('listMenu')}
        />
        <IconButton
          icon="add"
          label={t('vocabListDetail.empty.addVocabButton')}
          color="#FFFFFF"
          background={colors.primary}
          onPress={addVocab}
        />
      </ScreenHeader>

      <View style={styles.heading}>
        <Text style={styles.title} numberOfLines={2} accessibilityRole="header">
          {getListName(data)}
        </Text>
        <Text style={styles.subtitle}>
          {t('vocabListDetail.subtitle', { count: data.items.length })}
        </Text>
      </View>

      {/* Search */}
      {data.items.length > 0 ? (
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
      ) : null}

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
          <StatusView
            mood={query.trim() ? 'think' : 'wave'}
            title={t(
              query.trim() ? 'vocabListDetail.empty.noResultsTitle' : 'vocabListDetail.empty.title'
            )}
            message={t(
              query.trim()
                ? 'vocabListDetail.empty.noResultsText'
                : 'vocabListDetail.empty.addFirstVocab'
            )}
          >
            {query.trim() ? null : (
              <Button
                label={t('vocabListDetail.empty.addVocabButton')}
                icon="add"
                onPress={addVocab}
              />
            )}
          </StatusView>
        }
      />

      {data.items.some((item) => !item.learnedAt) ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.s3 }]}>
          <Button
            label={t('studyList.button')}
            icon="flash"
            onPress={onStudyList}
            loading={startingStudy}
          />
        </View>
      ) : null}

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

  heading: { paddingHorizontal: spacing.s5, paddingTop: spacing.s1 },
  title: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
    color: colors.text,
  },
  subtitle: { marginTop: spacing.s1, fontFamily: 'DM Sans', fontSize: 15, color: colors.muted },

  searchBox: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s2,
    marginHorizontal: spacing.s5,
    marginTop: spacing.s4,
    paddingHorizontal: spacing.s4,
    borderRadius: radio.full,
    backgroundColor: colors.surface,
  },
  searchInput: { flex: 1, fontFamily: 'DM Sans', fontSize: 15, color: colors.text },

  listContent: {
    paddingHorizontal: spacing.s5,
    paddingTop: spacing.s4,
    paddingBottom: spacing.s6,
  },
  row: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s1,
    paddingLeft: spacing.s5,
    paddingRight: spacing.s2,
    paddingVertical: spacing.s3,
    borderRadius: radio.md,
    backgroundColor: colors.surface,
  },
  word: { fontFamily: 'DM Sans Bold', fontSize: 17, color: colors.text },
  translation: { marginTop: 2, fontFamily: 'DM Sans', fontSize: 15, color: colors.muted },
  learnedBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  rowMenuBtn: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center' },

  learnedHeader: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.s2,
    paddingHorizontal: spacing.s1,
  },
  learnedHeaderText: { fontFamily: fonts.title, fontSize: 17, color: colors.text },
  allLearned: {
    paddingBottom: spacing.s4,
    fontFamily: 'DM Sans',
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
    textAlign: 'center',
  },

  footer: {
    paddingHorizontal: spacing.s5,
    paddingTop: spacing.s3,
    backgroundColor: colors.background,
  },
});
