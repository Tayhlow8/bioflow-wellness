import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { FormSection } from '@/components/FormSection';
import { HintBanner } from '@/components/HintBanner';
import { RootHeader } from '@/components/RootHeader';
import { SlotChip } from '@/components/SlotChip';
import { StudentCard } from '@/components/StudentCard';
import { TextInput } from '@/components/TextInput';
import { SAMPLE_STUDENTS, type StudentStatus } from '@/data/sampleTrainer';
import { normalizeText } from '@/data/text';
import { useTheme } from '@/theme';

// Figma: "Treinador · S5 Alunos" (535:622). Trainer tab "Alunos".
// "Convidar aluno" on top, search (name, accent-insensitive), filter Todos / Ativos / Pendentes and
// the student list. Data is sample data (src/data/sampleTrainer.ts) until the Supabase queries
// exist; loading and error states come with them. Invite and the student profile are not built yet.

type Filter = 'all' | StudentStatus;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'active', label: 'Ativos' },
  { key: 'pending', label: 'Pendentes' },
];

const EMPTY_MESSAGE: Record<Filter, string> = {
  all: 'Você ainda não tem alunos. Toque em "Convidar aluno" para enviar o primeiro convite.',
  active: 'Nenhum aluno ativo ainda. Quem aceita o convite aparece aqui.',
  pending: 'Nenhum convite pendente.',
};

// Destinations not built in code yet open the "em breve" placeholder.
function openComingSoon(title: string) {
  router.push({ pathname: '/em-breve', params: { titulo: title } });
}

export default function TrainerStudentsScreen() {
  const { colors, spacing } = useTheme();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const students = useMemo(() => {
    const q = normalizeText(query);
    return SAMPLE_STUDENTS.filter(
      (s) => (filter === 'all' || s.status === filter) && (!q || normalizeText(s.name).includes(q)),
    );
  }, [filter, query]);

  const emptyMessage = query.trim()
    ? `Nenhum aluno com "${query.trim()}". Confira a grafia ou convide um aluno novo.`
    : EMPTY_MESSAGE[filter];

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
      <RootHeader title="Alunos" onNotificationsPress={() => openComingSoon('Notificações')} />
      <View style={[styles.divider, { backgroundColor: colors.border.subtle }]} />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: spacing[16], paddingVertical: spacing[16], gap: spacing[16] }}
        >
          <Button
            label="Convidar aluno"
            icon="plus"
            size="large"
            fullWidth
            onPress={() => openComingSoon('Convidar aluno')}
            testID="students-invite"
          />

          <TextInput
            size="medium"
            leftIcon="search"
            placeholder="Buscar aluno"
            accessibilityLabel="Buscar aluno"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            autoCorrect={false}
            testID="students-search"
          />

          <View role="radiogroup" accessibilityLabel="Filtrar alunos" style={[styles.row, { gap: spacing[8] }]}>
            {FILTERS.map((f) => (
              <SlotChip key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
            ))}
          </View>

          <FormSection label="SEUS ALUNOS" trailing={String(students.length)} testID="students-list">
            {students.length === 0 ? <HintBanner message={emptyMessage} /> : null}
            {students.map((s) => (
              <StudentCard
                key={s.id}
                name={s.name}
                detail={s.status === 'pending' ? 'Convite enviado' : (s.workoutTitle ?? 'Sem treino atribuído')}
                status={s.status}
                weekProgress={s.weekProgress}
                onPress={() => openComingSoon('Perfil do aluno')}
                testID={`student-${s.id}`}
              />
            ))}
          </FormSection>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  divider: { height: 1 },
  row: { flexDirection: 'row' },
});
