import { useMemo, useState } from 'react';
import { AccessibilityInfo, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ExerciseRow } from '@/components/ExerciseRow';
import { FormSection } from '@/components/FormSection';
import { HintBanner } from '@/components/HintBanner';
import { RootHeader } from '@/components/RootHeader';
import { SlotChip } from '@/components/SlotChip';
import { TextInput } from '@/components/TextInput';
import { formatExerciseDetail, type WorkoutExercise } from '@/data/sampleTrainer';
import { normalizeText } from '@/data/text';
import { LibraryExerciseMenuSheet, type LibraryExerciseAction } from '@/screens/LibraryExerciseMenuSheet';
import { removeLibraryExercise, useExerciseLibrary } from '@/state/exerciseLibrary';
import { useTheme } from '@/theme';

// Figma: "Treinador · Biblioteca" (877:2791) and its menu (877:3174). Trainer tab "Biblioteca":
// the exercises the trainer recorded (workouts live in Início). "Novo exercício" on top, search,
// filter Todos / Com vídeo / Sem vídeo, and the ⋯ menu of each exercise (edit, record video, remove).
// The library is src/state/exerciseLibrary.ts. "Editar exercício" opens /editar-exercicio/<id>;
// recording is not built yet (/em-breve).

type Filter = 'all' | 'video' | 'noVideo';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'video', label: 'Com vídeo' },
  { key: 'noVideo', label: 'Sem vídeo' },
];

const EMPTY_MESSAGE: Record<Exclude<Filter, 'all'>, string> = {
  video: 'Nenhum exercício com vídeo ainda.',
  noVideo: 'Todos os exercícios já têm vídeo.',
};

function openComingSoon(title: string) {
  router.push({ pathname: '/em-breve', params: { titulo: title } });
}

function openNewExercise() {
  router.push({ pathname: '/novo-exercicio', params: { origem: 'biblioteca' } });
}

export default function TrainerLibraryScreen() {
  const { colors, spacing } = useTheme();
  const library = useExerciseLibrary();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [menuFor, setMenuFor] = useState<WorkoutExercise | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const exercises = useMemo(() => {
    const q = normalizeText(query);
    return library.filter(
      (e) =>
        (filter === 'all' || (filter === 'video') === e.hasVideo) && (!q || normalizeText(e.title).includes(q)),
    );
  }, [library, filter, query]);

  const openMenu = (exercise: WorkoutExercise) => {
    setMenuFor(exercise);
    setMenuOpen(true);
  };

  const runAction = (action: LibraryExerciseAction) => {
    if (!menuFor) return;
    if (action === 'edit') router.push({ pathname: '/editar-exercicio/[id]', params: { id: menuFor.id } });
    else if (action === 'video') openComingSoon(menuFor.hasVideo ? 'Regravar vídeo' : 'Gravar vídeo');
    else {
      removeLibraryExercise(menuFor.id);
      AccessibilityInfo.announceForAccessibility(`${menuFor.title} removido da biblioteca.`);
    }
  };

  const emptyMessage = query.trim()
    ? `Nenhum exercício com "${query.trim()}". Confira a grafia ou crie um exercício novo.`
    : filter !== 'all'
      ? EMPTY_MESSAGE[filter]
      : '';

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
      <RootHeader title="Biblioteca" onNotificationsPress={() => openComingSoon('Notificações')} />
      <View style={[styles.divider, { backgroundColor: colors.border.subtle }]} />
      {library.length === 0 ? (
        <View style={styles.screen}>
          <EmptyState
            icon="dumbbell"
            title="Sua biblioteca está vazia"
            message="Grave seu primeiro exercício uma vez e reutilize em qualquer treino — os alunos assistem até offline."
            testID="library-empty"
          />
          <View style={{ paddingHorizontal: spacing[16] }}>
            <Button label="Novo exercício" icon="plus" size="large" fullWidth onPress={openNewExercise} />
          </View>
        </View>
      ) : (
        <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: spacing[16], paddingVertical: spacing[16], gap: spacing[16] }}
          >
            <Button
              label="Novo exercício"
              icon="plus"
              size="large"
              fullWidth
              onPress={openNewExercise}
              testID="library-new"
            />

            <TextInput
              size="medium"
              leftIcon="search"
              placeholder="Buscar exercício"
              accessibilityLabel="Buscar exercício"
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
              autoCorrect={false}
              testID="library-tab-search"
            />

            <View role="radiogroup" accessibilityLabel="Filtrar exercícios" style={[styles.row, { gap: spacing[8] }]}>
              {FILTERS.map((f) => (
                <SlotChip key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
              ))}
            </View>

            <FormSection label="SUA BIBLIOTECA" trailing={String(exercises.length)} testID="library-tab-list">
              {exercises.length === 0 ? <HintBanner message={emptyMessage} /> : null}
              {exercises.map((e) => (
                <ExerciseRow
                  key={e.id}
                  title={e.title}
                  detail={formatExerciseDetail(e)}
                  hasVideo={e.hasVideo}
                  onMenuPress={() => openMenu(e)}
                  testID={`library-tab-${e.id}`}
                />
              ))}
            </FormSection>
          </ScrollView>
        </KeyboardAvoidingView>
      )}

      <LibraryExerciseMenuSheet
        visible={menuOpen}
        title={menuFor?.title ?? ''}
        hasVideo={menuFor?.hasVideo ?? false}
        onClose={() => setMenuOpen(false)}
        onAction={runAction}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  divider: { height: 1 },
  row: { flexDirection: 'row' },
});
