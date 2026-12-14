import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { AssignedStudentsCard } from '@/components/AssignedStudentsCard';
import { Badge } from '@/components/Badge';
import { BottomBar } from '@/components/BottomBar';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ExerciseRow } from '@/components/ExerciseRow';
import { FormSection } from '@/components/FormSection';
import { Header } from '@/components/Header';
import { formatExerciseDetail, type WorkoutDetail } from '@/data/sampleTrainer';
import { editWorkoutDraft } from '@/state/workoutDraft';
import { useWorkout } from '@/state/workouts';
import { useTheme } from '@/theme';

// Figma: "Treinador · Detalhe do Treino" (735:1750). Opened by a WorkoutCard in Início (/treino/w1).
// Read-only: the exercises are changed in Montar Treino ("Editar treino" loads this workout as the draft).
// "Enviar treino" also loads it as the draft and opens Enviar Treino. Students and exercise video
// are not built in code yet (they open /em-breve).

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function openComingSoon(title: string) {
  router.push({ pathname: '/em-breve', params: { titulo: title } });
}

function studentsTexts(workout: WorkoutDetail) {
  if (workout.assignedCount === 0) {
    return {
      title: 'Nenhum aluno atribuído',
      detail: workout.status === 'draft' ? 'Rascunho: envie o treino para liberar' : 'Toque para escolher alunos',
    };
  }
  return {
    title: plural(workout.assignedCount, 'aluno atribuído', 'alunos atribuídos'),
    detail: 'Disponível offline',
  };
}

export default function WorkoutDetailScreen() {
  const { colors, spacing, typography } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const workout = useWorkout(id);

  if (!workout) {
    return (
      <SafeAreaView edges={['top', 'bottom']} style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
        <Header title="Detalhe do treino" onBack={() => router.back()} />
        <EmptyState
          title="Treino não encontrado"
          message="Ele pode ter sido apagado. Volte e escolha outro treino."
          testID="workout-not-found"
        />
      </SafeAreaView>
    );
  }

  const count = workout.exerciseList.length;
  const meta = `${plural(count, 'exercício', 'exercícios')} · ${workout.durationMinutes} min`;
  const students = studentsTexts(workout);

  const loadDraft = () =>
    editWorkoutDraft(workout.id, workout.title, workout.exerciseList, workout.level ?? null);

  const editWorkout = () => {
    loadDraft();
    router.push('/montar-treino');
  };

  const sendWorkout = () => {
    loadDraft();
    router.push('/enviar-treino');
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
      <Header title="Detalhe do treino" onBack={() => router.back()} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={{
          paddingTop: spacing[12],
          paddingHorizontal: spacing[16],
          paddingBottom: spacing[16],
          gap: spacing[16],
        }}
      >
        <View style={{ gap: spacing[8] }}>
          <Text role="heading" style={[typography.heading.lg, { color: colors.text.primary }]}>
            {workout.title}
          </Text>
          <View style={[styles.metaRow, { gap: spacing[8] }]}>
            {workout.level ? (
              <Badge label={workout.level} color="accent" variant="fill" size="small" testID="workout-level" />
            ) : null}
            <Text style={[typography.body.sm, { color: colors.text.secondary }]}>{meta}</Text>
          </View>
        </View>

        <AssignedStudentsCard
          title={students.title}
          detail={students.detail}
          students={workout.students}
          onPress={() => openComingSoon('Alunos do treino')}
          testID="workout-students"
        />

        <FormSection label="EXERCÍCIOS" trailing={String(count)} testID="workout-exercises">
          {workout.exerciseList.map((exercise) => (
            <ExerciseRow
              key={exercise.id}
              title={exercise.title}
              detail={formatExerciseDetail(exercise)}
              hasVideo={exercise.hasVideo}
              onPress={() => openComingSoon('Vídeo do exercício')}
              testID={`exercise-${exercise.id}`}
            />
          ))}
        </FormSection>
      </ScrollView>

      <BottomBar>
        <Button label="Enviar treino" fullWidth onPress={sendWorkout} testID="workout-send" />
        <Button label="Editar treino" variant="secondary" fullWidth onPress={editWorkout} testID="workout-edit" />
      </BottomBar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center' },
});
