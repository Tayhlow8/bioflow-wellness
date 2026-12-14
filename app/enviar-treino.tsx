import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { BottomBar } from '@/components/BottomBar';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { FormSection } from '@/components/FormSection';
import { Header } from '@/components/Header';
import { HintBanner } from '@/components/HintBanner';
import { ListGroup, ListRow } from '@/components/ListRow';
import { StudentCard } from '@/components/StudentCard';
import { SummaryCard } from '@/components/SummaryCard';
import { TextInput } from '@/components/TextInput';
import { SAMPLE_STUDENTS, estimateDurationMinutes } from '@/data/sampleTrainer';
import { normalizeText } from '@/data/text';
import { clearWorkoutDraft, useWorkoutDraft } from '@/state/workoutDraft';
import { getWorkout, sendWorkout } from '@/state/workouts';
import { useTheme } from '@/theme';

// Figma: "Treinador · Enviar Treino" (676:1299). Opened by "Continuar" in Montar Treino and by
// "Enviar treino" in Detalhe do Treino; both put the workout in the draft (src/state/workoutDraft.ts).
// Only active students are listed (pending ones haven't joined the app yet). An existing workout
// starts with its students already marked: they get the updated version. Sending publishes the
// workout (src/state/workouts.ts) and opens the confirmation. Scheduling and inviting are not built yet.

const ACTIVE_STUDENTS = SAMPLE_STUDENTS.filter((s) => s.status === 'active');

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function openComingSoon(title: string) {
  router.push({ pathname: '/em-breve', params: { titulo: title } });
}

export default function SendWorkoutScreen() {
  const { colors, spacing, typography } = useTheme();
  const draft = useWorkoutDraft();
  const existing = draft?.workoutId ? getWorkout(draft.workoutId) : undefined;
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>(() =>
    ACTIVE_STUDENTS.filter((s) => existing?.students.includes(s.name)).map((s) => s.id),
  );
  const [notify, setNotify] = useState(true);
  const [offline, setOffline] = useState(true);

  const results = useMemo(() => {
    const q = normalizeText(query);
    return q ? ACTIVE_STUDENTS.filter((s) => normalizeText(s.name).includes(q)) : ACTIVE_STUDENTS;
  }, [query]);

  if (!draft) {
    return (
      <SafeAreaView edges={['top', 'bottom']} style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
        <Header title="Enviar treino" onBack={() => router.back()} />
        <EmptyState title="Nenhum treino para enviar" message="Monte um treino primeiro e depois toque em Continuar." />
      </SafeAreaView>
    );
  }

  const count = draft.exercises.length;
  const minutes = existing?.durationMinutes ?? estimateDurationMinutes(draft.exercises);
  const detail = `${plural(count, 'exercício', 'exercícios')} · ~${minutes} min`;

  const toggle = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));

  const send = () => {
    const names = ACTIVE_STUDENTS.filter((s) => selected.includes(s.id)).map((s) => s.name);
    if (names.length === 0) return;
    const workout = sendWorkout(draft, names);
    clearWorkoutDraft();
    // Close the whole prescription flow, then show the confirmation on top of the tabs.
    router.dismissAll();
    router.push({
      pathname: '/treino-enviado',
      params: { id: workout.id, alunos: names.join(','), notificar: notify ? '1' : '0', offline: offline ? '1' : '0' },
    });
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
      <Header title="Enviar treino" onBack={() => router.back()} />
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
          <SummaryCard title={draft.name} detail={detail} testID="send-summary" />

          <FormSection label="OPÇÕES DE ENTREGA" testID="send-options">
            <ListGroup>
              <ListRow type="toggle" label="Notificar aluno agora" value={notify} onValueChange={setNotify} />
              <ListRow type="toggle" label="Disponível offline" value={offline} onValueChange={setOffline} />
            </ListGroup>
          </FormSection>

          <FormSection
            label="ENVIAR PARA"
            trailing={selected.length > 0 ? plural(selected.length, 'SELECIONADO', 'SELECIONADOS') : undefined}
            role="group"
            testID="send-students"
          >
            <TextInput
              size="medium"
              leftIcon="search"
              placeholder="Buscar aluno"
              accessibilityLabel="Buscar aluno"
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
              autoCorrect={false}
              testID="send-search"
            />
            {results.length === 0 ? (
              <HintBanner message={`Nenhum aluno ativo com "${query.trim()}". Confira a grafia ou convide um aluno novo.`} />
            ) : null}
            {results.map((s) => (
              <StudentCard
                key={s.id}
                name={s.name}
                detail={s.workoutTitle ?? 'Sem treino ativo'}
                selection={selected.includes(s.id) ? 'selected' : 'unselected'}
                onPress={() => toggle(s.id)}
                testID={`send-${s.id}`}
              />
            ))}
            <Button
              label="Convidar novo aluno"
              icon="plus"
              variant="secondary"
              fullWidth
              onPress={() => openComingSoon('Convidar aluno')}
              testID="send-invite"
            />
          </FormSection>

          <Text style={[typography.body.sm, styles.center, { color: colors.text.secondary }]}>
            Entrega direto no app do aluno — sem sair pro WhatsApp.
          </Text>
        </ScrollView>

        <BottomBar>
          <Button
            label={selected.length > 0 ? `Enviar para ${plural(selected.length, 'aluno', 'alunos')}` : 'Selecione alunos'}
            fullWidth
            disabled={selected.length === 0}
            onPress={send}
            testID="send-confirm"
          />
          <Button
            label="Agendar para depois"
            variant="ghost"
            fullWidth
            onPress={() => openComingSoon('Agendar envio')}
            testID="send-schedule"
          />
        </BottomBar>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { textAlign: 'center' },
});
