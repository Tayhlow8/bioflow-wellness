import { useRef, useState } from 'react';
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { BottomBar } from '@/components/BottomBar';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { FormSection } from '@/components/FormSection';
import { Header } from '@/components/Header';
import { SheetOption } from '@/components/SheetOption';
import { SlotChip } from '@/components/SlotChip';
import { Stepper } from '@/components/Stepper';
import { TextInput } from '@/components/TextInput';
import { VideoUploadArea } from '@/components/VideoUploadArea';
import type { WorkoutExercise } from '@/data/sampleTrainer';
import {
  DEFAULT_REST_SECONDS,
  EXERCISE_LIMITS,
  MUSCLE_GROUPS,
  formatReps,
  formatRest,
  formatSets,
  type MuscleGroup,
} from '@/data/workoutOptions';
import {
  addLibraryExercise,
  findLibraryExerciseByName,
  updateLibraryExercise,
  useExerciseLibrary,
} from '@/state/exerciseLibrary';
import { addDraftExercises } from '@/state/workoutDraft';
import { useTheme } from '@/theme';

// The exercise form, shared by two routes:
// - Novo Exercício (app/novo-exercicio.tsx) — Figma "Treinador · Novo Exercício" (747:1869). Opened by
//   "Criar exercício" in Adicionar exercícios (with the searched name) and by "Novo exercício" in the
//   Biblioteca tab (`fromLibrary`: no workout in progress, so only "Salvar na biblioteca"; Figma draws
//   only the two-button footer, the one-button version follows Bottom Bar "Um").
// - Editar exercício (app/editar-exercicio/[id].tsx) — Figma "Treinador · Editar Exercício" (881:2890).
//   Opened by the ⋯ menu of the Biblioteca. Changes only the library: workouts already built keep theirs.
// Video menu: "Treinador · Novo Exercício · menu do vídeo" (868:2568).
// Required: a name not used by another exercise of the library. The video is optional: without it the
// exercise is saved as "Sem vídeo" (record later). Recording / picking the video is not built yet.

const NAME_ERROR = 'Dê um nome ao exercício.';
const duplicateError = (title: string) => `Já existe "${title}" na sua biblioteca.`;

type VideoOption = { title: string; subtitle: string; icon: 'video' | 'image'; destination: string; testID: string };

const VIDEO_OPTIONS: VideoOption[] = [
  {
    title: 'Gravar vídeo',
    subtitle: 'Use a câmera do celular',
    icon: 'video',
    destination: 'Gravar vídeo',
    testID: 'video-record',
  },
  {
    title: 'Escolher da galeria',
    subtitle: 'Envie um vídeo que já está no celular',
    icon: 'image',
    destination: 'Escolher vídeo',
    testID: 'video-gallery',
  },
];

export type ExerciseFormScreenProps = {
  /** Editing this library exercise; without it the form creates a new one. */
  exercise?: WorkoutExercise;
  /** New exercise: name to start with (what was searched in Adicionar exercícios). */
  initialName?: string;
  /** New exercise opened by the Biblioteca tab: only "Salvar na biblioteca". */
  fromLibrary?: boolean;
};

export function ExerciseFormScreen({ exercise, initialName, fromLibrary = false }: ExerciseFormScreenProps) {
  const { colors, spacing } = useTheme();
  const editing = exercise !== undefined;
  const scrollRef = useRef<ScrollViewInstance>(null);
  // Re-renders when the library changes, so the duplicate check stays current.
  useExerciseLibrary();
  const [name, setName] = useState(exercise?.title ?? initialName?.trim() ?? '');
  const [sets, setSets] = useState(exercise?.sets ?? 4);
  const [reps, setReps] = useState(exercise?.reps ?? 10);
  const [rest, setRest] = useState(exercise?.restSeconds ?? DEFAULT_REST_SECONDS);
  const [group, setGroup] = useState<MuscleGroup | null>(exercise?.muscleGroup ?? null);
  const [submitted, setSubmitted] = useState(false);
  const [videoMenuOpen, setVideoMenuOpen] = useState(false);
  // The video option opens only after the sheet finished closing.
  const pendingVideo = useRef<VideoOption | null>(null);

  const title = name.trim();
  // An exercise may keep its own name when edited.
  const duplicate = title ? findLibraryExerciseByName(title, exercise?.id) : undefined;
  const nameError = !title ? NAME_ERROR : duplicate ? duplicateError(duplicate.title) : undefined;

  const goBack = (fallback: '/biblioteca' | '/adicionar-exercicios') => {
    if (router.canGoBack()) router.back();
    else router.replace(fallback);
  };

  const save = (target: 'workout' | 'library') => {
    setSubmitted(true);
    if (nameError) {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      AccessibilityInfo.announceForAccessibility(nameError);
      return;
    }
    if (exercise) {
      updateLibraryExercise(exercise.id, {
        title,
        sets,
        reps,
        restSeconds: rest || undefined,
        muscleGroup: group ?? undefined,
      });
      AccessibilityInfo.announceForAccessibility(`${title}: alterações salvas.`);
      goBack('/biblioteca');
      return;
    }
    const created = addLibraryExercise({
      title,
      sets,
      reps,
      restSeconds: rest || undefined,
      hasVideo: false,
      muscleGroup: group ?? undefined,
    });
    if (target === 'workout') {
      addDraftExercises([created]);
      AccessibilityInfo.announceForAccessibility(`${created.title} criado e adicionado ao treino.`);
      // Back to Montar Treino, closing Adicionar exercícios too.
      router.dismissTo('/montar-treino');
    } else {
      AccessibilityInfo.announceForAccessibility(`${created.title} salvo na biblioteca.`);
      goBack(fromLibrary ? '/biblioteca' : '/adicionar-exercicios');
    }
  };

  const chooseVideo = (option: VideoOption) => {
    pendingVideo.current = option;
    setVideoMenuOpen(false);
  };

  const openPendingVideo = () => {
    const option = pendingVideo.current;
    pendingVideo.current = null;
    if (option) router.push({ pathname: '/em-breve', params: { titulo: option.destination } });
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
      <Header title={editing ? 'Editar exercício' : 'Novo exercício'} onBack={() => router.back()} />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingTop: spacing[12],
            paddingHorizontal: spacing[16],
            paddingBottom: spacing[16],
            gap: spacing[20],
          }}
        >
          <TextInput
            label="NOME DO EXERCÍCIO"
            placeholder="Ex.: Supino reto"
            value={name}
            onChangeText={setName}
            autoCapitalize="sentences"
            returnKeyType="done"
            error={submitted && nameError !== undefined}
            hint={submitted ? nameError : undefined}
            testID="new-exercise-name"
          />

          <FormSection label="SÉRIES" testID="new-exercise-sets">
            <Stepper label="Séries" value={sets} onValueChange={setSets} {...EXERCISE_LIMITS.sets} format={formatSets} />
          </FormSection>
          <FormSection label="REPS" testID="new-exercise-reps">
            <Stepper label="Repetições" value={reps} onValueChange={setReps} {...EXERCISE_LIMITS.reps} format={formatReps} />
          </FormSection>
          <FormSection label="DESCANSO" testID="new-exercise-rest">
            <Stepper
              label="Descanso"
              value={rest}
              onValueChange={setRest}
              {...EXERCISE_LIMITS.rest}
              format={formatRest}
            />
          </FormSection>

          <FormSection label="GRUPO MUSCULAR (OPCIONAL)" role="radiogroup" wrap testID="new-exercise-group">
            {MUSCLE_GROUPS.map((value) => (
              <SlotChip
                key={value}
                label={value}
                selected={group === value}
                // Optional: tapping the chosen group again clears it.
                onPress={() => setGroup((current) => (current === value ? null : value))}
              />
            ))}
          </FormSection>

          <FormSection label="VÍDEO DO EXERCÍCIO">
            <VideoUploadArea
              hasVideo={exercise?.hasVideo ?? false}
              onPress={() => setVideoMenuOpen(true)}
              testID="new-exercise-video"
            />
          </FormSection>
        </ScrollView>

        <BottomBar>
          {editing ? (
            <Button label="Salvar alterações" fullWidth onPress={() => save('library')} testID="new-exercise-save" />
          ) : fromLibrary ? (
            <Button label="Salvar na biblioteca" fullWidth onPress={() => save('library')} testID="new-exercise-save" />
          ) : (
            <>
              <Button label="Adicionar ao treino" fullWidth onPress={() => save('workout')} testID="new-exercise-add" />
              <Button
                label="Salvar só na biblioteca"
                variant="ghost"
                fullWidth
                onPress={() => save('library')}
                testID="new-exercise-save"
              />
            </>
          )}
        </BottomBar>
      </KeyboardAvoidingView>

      <BottomSheet
        visible={videoMenuOpen}
        onClose={() => setVideoMenuOpen(false)}
        onDismissed={openPendingVideo}
        title="Vídeo do exercício"
        testID="video-sheet"
      >
        {VIDEO_OPTIONS.map((option) => (
          <SheetOption
            key={option.testID}
            icon={option.icon}
            title={option.title}
            subtitle={option.subtitle}
            onPress={() => chooseVideo(option)}
            testID={option.testID}
          />
        ))}
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
