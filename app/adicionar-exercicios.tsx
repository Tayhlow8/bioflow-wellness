import { useMemo, useState } from 'react';
import { AccessibilityInfo, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { BottomBar } from '@/components/BottomBar';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ExerciseRow } from '@/components/ExerciseRow';
import { FormSection } from '@/components/FormSection';
import { Header } from '@/components/Header';
import { HintBanner } from '@/components/HintBanner';
import { TextInput } from '@/components/TextInput';
import { formatExerciseDetail, type WorkoutExercise } from '@/data/sampleTrainer';
import { normalizeText } from '@/data/text';
import { useExerciseLibrary } from '@/state/exerciseLibrary';
import { addDraftExercises, useWorkoutDraft } from '@/state/workoutDraft';
import { useTheme } from '@/theme';

// Figma: "Treinador · Adicionar exercícios" (860:2479) and its empty state "Treinador · Biblioteca (vazia)"
// (751:1998). Opened by "Adicionar exercício" in Montar Treino. The trainer marks several exercises
// and confirms in the Bottom Bar; they go to the end of the workout. Exercises already in the
// workout show "No treino" and can't be chosen. "Criar exercício" opens Novo Exercício, with the
// search text as the name when nothing was found.

function exercisesLabel(count: number) {
  return `${count} ${count === 1 ? 'exercício' : 'exercícios'}`;
}

export default function AddExercisesScreen() {
  const { colors, spacing } = useTheme();
  const draft = useWorkoutDraft();
  const library = useExerciseLibrary();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);

  const inWorkout = useMemo(() => new Set(draft?.exercises.map((e) => e.id) ?? []), [draft]);
  const results = useMemo(() => {
    const q = normalizeText(query);
    return q ? library.filter((e) => normalizeText(e.title).includes(q)) : library;
  }, [library, query]);
  const libraryEmpty = library.length === 0;

  const openNewExercise = () => {
    const name = results.length === 0 ? query.trim() : '';
    router.push(name ? { pathname: '/novo-exercicio', params: { nome: name } } : '/novo-exercicio');
  };

  const toggle = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));

  const confirm = () => {
    const items = selected
      .map((id) => library.find((e) => e.id === id))
      .filter((e): e is WorkoutExercise => e !== undefined);
    if (items.length === 0) return;
    addDraftExercises(items);
    AccessibilityInfo.announceForAccessibility(`${exercisesLabel(items.length)} adicionados ao treino.`);
    router.back();
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
      <Header title="Adicionar exercícios" onBack={() => router.back()} />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingTop: spacing[12],
            paddingHorizontal: spacing[16],
            paddingBottom: spacing[16],
            gap: spacing[16],
          }}
        >
          <TextInput
            size="medium"
            leftIcon="search"
            placeholder="Buscar exercício na biblioteca"
            accessibilityLabel="Buscar exercício na biblioteca"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            autoCorrect={false}
            testID="library-search"
          />

          {libraryEmpty ? (
            <EmptyState
              title="Sua biblioteca está vazia"
              message="Grave seu primeiro exercício uma vez e reutilize em qualquer treino — os alunos assistem até offline."
              testID="library-empty"
            />
          ) : (
            <FormSection label="SUA BIBLIOTECA" trailing={String(results.length)} role="group" testID="library-list">
              {results.length === 0 ? (
                <HintBanner
                  message={`Nenhum exercício com "${query.trim()}". Confira a grafia ou crie um exercício novo.`}
                />
              ) : null}
              {results.map((exercise) => {
                const already = inWorkout.has(exercise.id);
                return (
                  <ExerciseRow
                    key={exercise.id}
                    title={exercise.title}
                    detail={formatExerciseDetail(exercise)}
                    hasVideo={exercise.hasVideo}
                    selection={already ? 'inWorkout' : selected.includes(exercise.id) ? 'selected' : 'unselected'}
                    onPress={already ? undefined : () => toggle(exercise.id)}
                    testID={`library-${exercise.id}`}
                  />
                );
              })}
            </FormSection>
          )}
        </ScrollView>

        <BottomBar>
          {libraryEmpty ? (
            <Button label="Criar exercício" fullWidth onPress={openNewExercise} testID="library-create" />
          ) : (
            <>
              <Button
                label={selected.length > 0 ? `Adicionar ${exercisesLabel(selected.length)}` : 'Selecione exercícios'}
                fullWidth
                disabled={selected.length === 0}
                onPress={confirm}
                testID="library-confirm"
              />
              <Button
                label="Criar exercício"
                variant="ghost"
                fullWidth
                onPress={openNewExercise}
                testID="library-create"
              />
            </>
          )}
        </BottomBar>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
