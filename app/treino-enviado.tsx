import { router, useLocalSearchParams } from 'expo-router';
import { ConfirmationScreen } from '@/components/ConfirmationScreen';
import { useWorkout } from '@/state/workouts';

// Figma: "Treinador · Treino Enviado" (714:1656, Confirmação Tipo=Treino). Opened by Enviar Treino
// after the workout was sent, on top of the tabs (the prescription flow is already closed).
// "Ver treino" opens the Detalhe do Treino of the workout just sent; "Acompanhar progresso" is not built yet.

const firstName = (name: string) => name.split(' ')[0] ?? name;

function joinNames(names: string[]): string {
  const first = names.map(firstName);
  if (first.length <= 2) return first.join(' e ');
  return `${first.slice(0, 2).join(', ')} e mais ${first.length - 2}`;
}

export default function WorkoutSentScreen() {
  const { id, alunos, notificar, offline } = useLocalSearchParams<{
    id?: string;
    alunos?: string;
    notificar?: string;
    offline?: string;
  }>();
  const workout = useWorkout(id);
  const names = (alunos ?? '').split(',').filter(Boolean);
  const n = names.length;
  const isOffline = offline !== '0';
  const title = workout?.title ?? 'Treino';
  const who = n === 1 ? `${firstName(names[0])} já pode treinar` : 'Eles já podem treinar';

  const leave = (then: () => void) => {
    if (router.canGoBack()) router.back();
    then();
  };

  return (
    <ConfirmationScreen
      title="Treino enviado!"
      message={`“${title}” foi enviado para ${joinNames(names)}. ${who}${isOffline ? ' — inclusive offline' : ''}.`}
      statusTitle="Entregue no app"
      statusDetail={[
        notificar === '0'
          ? `${n} ${n === 1 ? 'aluno' : 'alunos'} sem notificação`
          : `${n} ${n === 1 ? 'aluno notificado' : 'alunos notificados'}`,
        isOffline ? 'disponível offline' : 'só online',
      ].join(' · ')}
      primaryAction={{
        label: 'Ver treino',
        onPress: () => leave(() => router.push({ pathname: '/treino/[id]', params: { id: id ?? '' } })),
      }}
      secondaryAction={{
        label: 'Acompanhar progresso',
        onPress: () => router.push({ pathname: '/em-breve', params: { titulo: 'Acompanhar progresso' } }),
      }}
      testID="workout-sent"
    />
  );
}
