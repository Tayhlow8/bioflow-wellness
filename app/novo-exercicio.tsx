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
import { router, useLocalSearchParams } from 'expo-router';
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
import { MUSCLE_GROUPS, type MuscleGroup } from '@/data/workoutOptions';
import { addLibraryExercise, findLibraryExerciseByName, useExerciseLibrary } from '@/state/exerciseLibrary';
import { addDraftExercises } from '@/state/workoutDraft';
import { useTheme } from '@/theme';

// Figma: "Treinador · Novo Exercício" (747:1869) and its video menu
// "Treinador · Novo Exercício · menu do vídeo" (868:2568). Opened by "Criar exercício" in
// Adicionar exercícios (with `nome` = what was searched, when nothing was found) and by "Novo exercício"
// in the Biblioteca tab (`origem=biblioteca`: no workout in progress, so only "Salvar na biblioteca").
// Figma draws only the two-button footer; the one-button version follows Bottom Bar "Um".
// Required: a name not yet in the library. The video is optional: without it the exercise is
// saved as "Sem vídeo" (record later). Recording / picking the video is not built yet.

const NAME_ERROR = 'Dê um nome ao exercício.';
const duplicateError = (title: string) => `Já existe "${title}" na sua biblioteca.`;

const formatSets = (v: number) => `${v} ${v === 1 ? 'série' : 'séries'}`;
const formatReps = (v: number) => `${v} reps`;
const formatRest = (v: number) => (v === 0 ? 'Sem descanso' : `${v}s`);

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

export default function NewExerciseScreen() {
  const { colors, spacing } = useTheme();
  const { nome, origem } = useLocalSearchParams<{ nome?: string; origem?: string }>();
  const fromLibrary = origem === 'biblioteca';
  const scrollRef = useRef<ScrollViewInstance>(null);
  // Re-renders when the library changes, so the duplicate check stays current.
  useExerciseLibrary();
  const [name, setName] = useState(nome?.trim() ?? '');
  const [sets, setSets] = useState(4);
  const [reps, setReps] = useState(10);
  const [rest, setRest] = useState(60);
  const [group, setGroup] = useState<MuscleGroup | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [videoMenuOpen, setVideoMenuOpen] = useState(false);
  // The video option opens only after the sheet finished closing.
  const pendingVideo = useRef<VideoOption | null>(null);

  const title = name.trim();
  const duplicate = title ? findLibraryExerciseByName(title) : undefined;
  const nameError = !title ? NAME_ERROR : duplicate ? duplicateError(duplicate.title) : undefined;

  const save = (target: 'workout' | 'library') => {
    setSubmitted(true);
    if (nameError) {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      AccessibilityInfo.announceForAccessibility(nameError);
      return;
    }
    const exercise = addLibraryExercise({
      title,
      sets,
      reps,
      restSeconds: rest || undefined,
      hasVideo: false,
      muscleGroup: group ?? undefined,
    });
    if (target === 'workout') {
      addDraftExercises([exercise]);
      AccessibilityInfo.announceForAccessibility(`${exercise.title} criado e adicionado ao treino.`);
      // Back to Montar Treino, closing Adicionar exercícios too.
      router.dismissTo('/montar-treino');
    } else {
      AccessibilityInfo.announceForAccessibility(`${exercise.title} salvo na biblioteca.`);
      if (router.canGoBack()) router.back();
      else router.replace(fromLibrary ? '/biblioteca' : '/adicionar-exercicios');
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
      <Header title="Novo exercício" onBack={() => router.back()} />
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
            <Stepper label="Séries" value={sets} onValueChange={setSets} min={1} max={10} format={formatSets} />
          </FormSection>
          <FormSection label="REPS" testID="new-exercise-reps">
            <Stepper label="Repetições" value={reps} onValueChange={setReps} min={1} max={50} format={formatReps} />
          </FormSection>
          <FormSection label="DESCANSO" testID="new-exercise-rest">
            <Stepper
              label="Descanso"
              value={rest}
              onValueChange={setRest}
              step={15}
              min={0}
              max={300}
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
            <VideoUploadArea onPress={() => setVideoMenuOpen(true)} testID="new-exercise-video" />
          </FormSection>
        </ScrollView>

        <BottomBar>
          {fromLibrary ? (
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
