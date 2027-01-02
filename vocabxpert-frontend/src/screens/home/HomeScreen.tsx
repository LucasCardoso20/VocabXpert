// app/index.tsx (ou onde sua HomeScreen está definida)
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Text,
  Pressable,
  RefreshControl,
  Alert, // Importar Alert para exibir mensagens de erro
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as Speech from 'expo-speech'; // Importar expo-speech
import HomeSearchBar from './components/HomeSearchBar';
import HomeSearchResults from './components/HomeSearchResults';
import MyVocabsSection from './components/MyVocabsSection';
import VocabListsSection from './components/VocabListsSection';
import ListNameModal from '../lists/ListNameModal';
import { createList } from '../vocab/services/createVocabService';
import { fetchHomeData } from './services/homeService';
import { searchHome } from './searchHome';
import { SearchableVocab, VocabCard, VocabList } from './types';
import { useProfile } from '@/src/contexts/ProfileContext';
import { syncWordReminders } from '@/src/services/reminders/wordReminders';
import { colors } from '@/src/theme/colors';
import { spacing } from '@/src/theme/spacing';


export default function HomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { activeLanguage, isLoadingProfile } = useProfile(); // Obter activeLanguage do contexto

  const [vocabs, setVocabs] = useState<VocabCard[]>([]);
  const [allLearned, setAllLearned] = useState(false);
  const [lists, setLists] = useState<VocabList[]>([]);
  const [searchableVocabs, setSearchableVocabs] = useState<SearchableVocab[]>([]);
  const [searchIncomplete, setSearchIncomplete] = useState(false);
  const [query, setQuery] = useState('');
  const [createListOpen, setCreateListOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speakingWordId, setSpeakingWordId] = useState<string | null>(null); // Estado para controlar qual palavra está sendo falada

  // Idioma dos dados que já estão na tela; undefined enquanto nada foi carregado.
  const loadedLanguageId = useRef<string | null | undefined>(undefined);
  const activeLanguageId = activeLanguage?.id ?? null;

  const loadHome = useCallback(async (isRefresh = false) => {
    if (isLoadingProfile) {
      // Se o perfil ainda está carregando, não tenta carregar a home para evitar erros de activeLanguage
      return;
    }

    // Se os dados deste idioma já estão na tela, atualiza sem mostrar "carregando".
    const hasData = loadedLanguageId.current === activeLanguageId;

    if (isRefresh) {
      setRefreshing(true);
    } else if (!hasData) {
      setLoading(true);
    }

    try {
      const data = await fetchHomeData();
      setVocabs(data.vocabs);
      setAllLearned(data.allLearned);
      setLists(data.lists);
      setSearchableVocabs(data.searchableVocabs);
      setSearchIncomplete(data.searchIncomplete);
      setError(null);
      loadedLanguageId.current = activeLanguageId;
      void syncWordReminders();
    } catch (err) {
      console.error("Failed to load home data:", err);
      // Uma falha ao atualizar em segundo plano não apaga o que já está na tela.
      if (isRefresh || !hasData) {
        loadedLanguageId.current = undefined;
        setError(t('home.errors.loadFailed'));
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeLanguageId, isLoadingProfile, t]);

  // Carrega quando o perfil termina de carregar, quando o idioma ativo muda e sempre que
  // a tela volta a ter foco (ex: depois de adicionar, editar ou apagar uma palavra).
  // Sem idioma ativo também carrega; senão a tela ficaria em "carregando" para sempre.
  useFocusEffect(
    useCallback(() => {
      if (!isLoadingProfile) {
        loadHome();
      }
    }, [isLoadingProfile, loadHome])
  );

  const searchResults = useMemo(
    () => searchHome(query, searchableVocabs, lists),
    [query, searchableVocabs, lists]
  );

  const openVocab = (vocabId: string) => {
    router.push({ pathname: '/vocab/[vocabId]', params: { vocabId } });
  };

  const openList = (listId: string) => {
    router.push({ pathname: '/lists/[listId]', params: { listId } });
  };

  // Abre a lista recém-criada, onde dá para adicionar palavras. A home recarrega ao voltar.
  const handleCreateList = async (name: string) => {
    const created = await createList(name);
    setCreateListOpen(false);
    openList(created.id);
  };

  // Função para lidar com a reprodução de áudio
 const handleSpeak = useCallback(
  (vocab: VocabCard) => {
    const word = vocab.word.trim();

    if (!word) {
      Alert.alert(
        t('common.error'),
        t('vocab.myVocabs.alerts.noWordToSpeak')
      );
      return;
    }

    if (!activeLanguage?.language) {
      Alert.alert(
        t('common.error'),
        t('vocab.myVocabs.alerts.noLanguageSelected')
      );
      return;
    }

    Speech.stop();
    setSpeakingWordId(vocab.id);

    Speech.speak(word, {
      language: activeLanguage.language,
      rate: 0.95,
      pitch: 1,
      onDone: () => setSpeakingWordId(null),
      onStopped: () => setSpeakingWordId(null),
      onError: () => setSpeakingWordId(null),
    });
  },
  [activeLanguage, t]
);


  if (loading && !refreshing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>{t('home.loading')}</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable style={styles.retryBtn} onPress={() => loadHome(false)}>
          <Text style={styles.retryText}>{t('common.retry')}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Fica fora da rolagem para não perder o foco quando os resultados aparecem. */}
      <HomeSearchBar value={query} onChangeText={setQuery} />

      {searchResults ? (
        <HomeSearchResults
          results={searchResults}
          incomplete={searchIncomplete}
          refreshing={refreshing}
          onRefresh={() => loadHome(true)}
          onPressVocab={openVocab}
          onPressList={openList}
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => loadHome(true)} />
          }
        >
          <MyVocabsSection
            vocabs={vocabs}
            allLearned={allLearned}
            onAddVocab={() => {
              router.push('/vocab/create');
            }}
            onStartQuiz={() => {
              router.push('/study');
            }}
            onPressVocab={(vocab) => openVocab(vocab.id)}
            onPressSound={handleSpeak}
            speakingWordId={speakingWordId}
          />

          <VocabListsSection
            lists={lists}
            onPressList={(list) => openList(list.id)}
            onAddList={() => setCreateListOpen(true)}
          />

          <View style={styles.bottomSpacer} />
        </ScrollView>
      )}

      <ListNameModal
        visible={createListOpen}
        title={t('addVocab.modals.createListTitle')}
        confirmLabel={t('addVocab.modals.create')}
        errorMessage={t('addVocab.alerts.createListFailed')}
        onClose={() => setCreateListOpen(false)}
        onSave={handleCreateList}
      />

      {refreshing && (
        <View style={styles.refreshBadge}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.s4 },
  bottomSpacer: { height: 110 },

  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.s5,
  },
  errorText: {
    color: colors.text,
    fontFamily: 'DM Sans Medium',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: spacing.s3,
  },
  retryBtn: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: spacing.s4,
    paddingVertical: spacing.s2,
  },
  retryText: {
    color: '#fff',
    fontFamily: 'DM Sans SemiBold',
    fontSize: 13,
  },
  refreshBadge: {
    position: 'absolute',
    top: 12,
    right: 16,
  },
  loadingText: {
    marginTop: spacing.s3,
    color: colors.muted,
    fontFamily: 'DM Sans Medium',
    fontSize: 16,
  },
});