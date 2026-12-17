import { useLocalSearchParams } from 'expo-router';
import { ExerciseFormScreen } from '@/screens/ExerciseFormScreen';

// Figma: "Treinador · Novo Exercício" (747:1869). The form lives in src/screens/ExerciseFormScreen.tsx.
// `nome`: name to start with (search of Adicionar exercícios). `origem=biblioteca`: opened by the Biblioteca tab.

export default function NewExerciseRoute() {
  const { nome, origem } = useLocalSearchParams<{ nome?: string; origem?: string }>();
  return <ExerciseFormScreen initialName={nome} fromLibrary={origem === 'biblioteca'} />;
}
