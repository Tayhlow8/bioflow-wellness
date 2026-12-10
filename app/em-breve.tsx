import { useLocalSearchParams } from 'expo-router';
import { PlaceholderScreen } from '@/screens/PlaceholderScreen';

// Stack placeholder for destinations not built yet, e.g. /em-breve?titulo=Detalhe do treino.
export default function ComingSoonScreen() {
  const { titulo } = useLocalSearchParams<{ titulo?: string }>();
  return <PlaceholderScreen title={titulo ?? 'Em breve'} />;
}
