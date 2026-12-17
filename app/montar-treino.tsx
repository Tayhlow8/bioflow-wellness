import { useState } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { BottomBar } from '@/components/BottomBar';
import { Button } from '@/components/Button';
import { ExerciseRow } from '@/components/ExerciseRow';
import { FormSection } from '@/components/FormSection';
import { Header } from '@/components/Header';
import { HintBanner } from '@/components/HintBanner';
import { SummaryCard } from '@/components/SummaryCard';
import { SAMPLE_TEMPLATES, formatExerciseDetail } from '@/data/sampleTrainer';
import { EditExerciseSheet, type ExerciseValues } from '@/screens/EditExerciseSheet';
import { ExerciseMenuSheet, type ExerciseMenuAction } from '@/screens/ExerciseMenuSheet';
import { ensureWorkoutDraft, setDraftExercises, updateDraftExercise, useWorkoutDraft } from '@/state/workoutDraft';
import { useTheme } from '@/theme';

// Figma: "Treinador · Montar Treino (modelo)" (758:2036) + its ⋯ menu (857:2307); "Editar séries e reps"
// opens EditExerciseSheet (879:2832), which changes the exercise only in this workout.
// Opened by "Continuar" in Novo Treino, which starts the workout draft (src/state/workoutDraft.ts).
// Opened directly (URL, gallery), the draft is created from the `nome` / `modelo` params.
// "Adicionar exercício" opens the library; what is chosen there comes back through the draft.
// "Editar treino" in Detalhe do Treino also opens it, with the workout loaded as the draft.

const EMPTY_MESSAGE = 'Nenhum exercício ainda. Toque em "Adicionar exercício" para buscar na sua biblioteca.';
const EMPTY_ERROR = 'Adicione pelo menos um exercício.';

function countLabel(count: number) {
  return `${count} ${count === 1 ? 'exercício' : 'exercícios'}`;
}

export default function BuildWorkoutScreen() {
  const { colors, spacing } = useTheme();
  const { nome, modelo } = useLocalSearchParams<{ nome?: string; modelo?: string }>();
  const [initialDraft] = useState(() =>
    ensureWorkoutDraft(
      nome?.trim() || 'Novo treino',
      SAMPLE_TEMPLATES.some((t) => t.id === modelo) ? (modelo ?? null) : null,
    ),
  );
  const draft = useWorkoutDraft() ?? initialDraft;
  const exercises = draft.exercises;
  const template = SAMPLE_TEMPLATES.find((t) => t.id === draft.templateId);
  const [menuOpen, setMenuOpen] = useState(false);
  // Kept after closing so the sheet keeps its title while it slides away.
  const [menuIndex, setMenuIndex] = useState(0);
  const [editOpen, setEditOpen] = useState(false);
  const [tipVisible, setTipVisible] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const count = exercises.length;
  const workoutName = draft.name;
  // Editing an existing workout (Detalhe do Treino → "Editar treino"): just the count.
  const detail = draft.workoutId
    ? countLabel(count)
    : template
      ? `Modelo ${template.title} · ${countLabel(count)}`
      : `Treino em branco · ${countLabel(count)}`;
  const menuExercise = exercises[menuIndex];

  const openMenu = (index: number) => {
    setMenuIndex(index);
    setMenuOpen(true);
  };

  const move = (from: number, to: number) => {
    const item = exercises[from];
    if (!item || to < 0 || to >= exercises.length) return;
    const next = [...exercises];
    next.splice(from, 1);
    next.splice(to, 0, item);
    setDraftExercises(next);
    AccessibilityInfo.announceForAccessibility(`${item.title} movido para a posição ${to + 1}.`);
  };

  const handleMenuAction = (action: ExerciseMenuAction) => {
    const item = exercises[menuIndex];
    if (!item) return;
    switch (action) {
      case 'edit':
        setEditOpen(true);
        break;
      case 'moveUp':
        move(menuIndex, menuIndex - 1);
        break;
      case 'moveDown':
        move(menuIndex, menuIndex + 1);
        break;
      case 'remove':
        setDraftExercises(exercises.filter((_, i) => i !== menuIndex));
        AccessibilityInfo.announceForAccessibility(`${item.title} removido do treino.`);
        break;
    }
  };

  const saveEdit = (values: ExerciseValues) => {
    const item = exercises[menuIndex];
    if (!item) return;
    updateDraftExercise(item.id, values);
    AccessibilityInfo.announceForAccessibility(
      `${item.title}: ${formatExerciseDetail({ ...item, ...values })}.`,
    );
  };

  const handleContinue = () => {
    setSubmitted(true);
    if (count === 0) {
      AccessibilityInfo.announceForAccessibility(EMPTY_ERROR);
      return;
    }
    router.push('/enviar-treino');
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
      <Header title="Montar treino" onBack={() => router.back()} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={{
          paddingTop: spacing[12],
          paddingHorizontal: spacing[16],
          paddingBottom: spacing[16],
          gap: spacing[16],
        }}
      >
        <SummaryCard title={workoutName} detail={detail} testID="build-summary" />

        <FormSection
          label="EXERCÍCIOS"
          trailing={String(count)}
          error={submitted && count === 0 ? EMPTY_ERROR : undefined}
          testID="build-exercises"
        >
          {count === 0 ? <HintBanner message={EMPTY_MESSAGE} /> : null}
          {exercises.map((exercise, index) => (
            <ExerciseRow
              key={exercise.id}
              title={exercise.title}
              detail={formatExerciseDetail(exercise)}
              hasVideo={exercise.hasVideo}
              onMenuPress={() => openMenu(index)}
              testID={`exercise-${exercise.id}`}
            />
          ))}
          <Button
            label="Adicionar exercício"
            icon="plus"
            variant="secondary"
            fullWidth
            onPress={() => router.push('/adicionar-exercicios')}
            testID="build-add-exercise"
          />
        </FormSection>

        {tipVisible && count > 0 ? (
          <HintBanner
            message="Toque em ⋯ para editar, mover ou remover um exercício."
            onDismiss={() => setTipVisible(false)}
          />
        ) : null}
      </ScrollView>

      <BottomBar>
        <Button label="Continuar" fullWidth onPress={handleContinue} testID="build-continue" />
      </BottomBar>

      <ExerciseMenuSheet
        visible={menuOpen}
        title={menuExercise?.title ?? ''}
        isFirst={menuIndex === 0}
        isLast={menuIndex === count - 1}
        onClose={() => setMenuOpen(false)}
        onAction={handleMenuAction}
      />
      <EditExerciseSheet
        visible={editOpen}
        exercise={menuExercise}
        onClose={() => setEditOpen(false)}
        onSave={saveEdit}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
