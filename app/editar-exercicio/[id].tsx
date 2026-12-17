import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { EmptyState } from '@/components/EmptyState';
import { Header } from '@/components/Header';
import { ExerciseFormScreen } from '@/screens/ExerciseFormScreen';
import { useExerciseLibrary } from '@/state/exerciseLibrary';
import { useTheme } from '@/theme';

// Figma: "Treinador · Editar Exercício" (881:2890). Opened by "Editar exercício" in the ⋯ menu of the
// Biblioteca (/editar-exercicio/<id>). The form lives in src/screens/ExerciseFormScreen.tsx.

export default function EditExerciseRoute() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = useExerciseLibrary().find((e) => e.id === id);

  if (!exercise) {
    return (
      <SafeAreaView edges={['top', 'bottom']} style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
        <Header title="Editar exercício" onBack={() => router.back()} />
        <EmptyState title="Exercício não encontrado" message="Ele pode ter sido removido da biblioteca." />
      </SafeAreaView>
    );
  }

  // key: a different exercise starts a fresh form.
  return <ExerciseFormScreen key={exercise.id} exercise={exercise} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
