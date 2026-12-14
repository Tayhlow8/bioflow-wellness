import { useRef, useState } from 'react';
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { BottomBar } from '@/components/BottomBar';
import { Button } from '@/components/Button';
import { FormSection } from '@/components/FormSection';
import { Header } from '@/components/Header';
import { SlotChip } from '@/components/SlotChip';
import { TemplateCard } from '@/components/TemplateCard';
import { TextInput } from '@/components/TextInput';
import { SAMPLE_TEMPLATES } from '@/data/sampleTrainer';
import {
  LEVELS,
  MUSCLE_GROUPS,
  RESTRICTIONS,
  type Level,
  type MuscleGroup,
  type Restriction,
} from '@/data/workoutOptions';
import { startWorkoutDraft } from '@/state/workoutDraft';
import { useTheme } from '@/theme';

// Figma: "Treinador · Novo Treino (setup)" (750:1958). Opened from Criar novo › Nova prescrição de treino.
// Required to continue: a name and a template ("Criar do zero" counts). Errors appear only after
// "Continuar" is pressed, then clear as soon as the field is fixed.

const BLANK = 'blank';
const NAME_ERROR = 'Dê um nome ao treino.';
const TEMPLATE_ERROR = 'Escolha um modelo ou Criar do zero.';

function toggle<T>(list: readonly T[], item: T): T[] {
  return list.includes(item) ? list.filter((value) => value !== item) : [...list, item];
}

export default function NewWorkoutScreen() {
  const { colors, spacing } = useTheme();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [name, setName] = useState('');
  const [template, setTemplate] = useState<string | null>(null);
  const [focus, setFocus] = useState<MuscleGroup[]>([]);
  const [level, setLevel] = useState<Level | null>(null);
  const [restrictions, setRestrictions] = useState<Restriction[]>([]);
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const nameMissing = name.trim().length === 0;
  const templateMissing = template === null;

  const handleContinue = () => {
    setSubmitted(true);
    if (nameMissing || templateMissing) {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      AccessibilityInfo.announceForAccessibility(
        [nameMissing && NAME_ERROR, templateMissing && TEMPLATE_ERROR].filter(Boolean).join(' '),
      );
      return;
    }
    startWorkoutDraft(name.trim(), template === BLANK ? null : template, level);
    router.push({
      pathname: '/montar-treino',
      params: template === BLANK ? { nome: name.trim() } : { nome: name.trim(), modelo: template },
    });
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
      <Header title="Novo treino" onBack={() => router.back()} />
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
            label="NOME DO TREINO"
            placeholder="Ex.: Força Upper Body — Semana 1"
            value={name}
            onChangeText={setName}
            autoCapitalize="sentences"
            returnKeyType="done"
            error={submitted && nameMissing}
            hint={submitted && nameMissing ? NAME_ERROR : undefined}
            testID="new-workout-name"
          />

          <FormSection
            label="COMEÇAR DE UM MODELO"
            role="radiogroup"
            error={submitted && templateMissing ? TEMPLATE_ERROR : undefined}
            testID="new-workout-templates"
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: spacing[12] }}
            >
              {SAMPLE_TEMPLATES.map((t) => (
                <TemplateCard
                  key={t.id}
                  title={t.title}
                  detail={`${t.exercises} ${t.exercises === 1 ? 'exercício' : 'exercícios'}`}
                  selected={template === t.id}
                  onPress={() => setTemplate(t.id)}
                  testID={`template-${t.id}`}
                />
              ))}
              <TemplateCard
                kind="blank"
                title="Criar do zero"
                detail="Comece em branco"
                selected={template === BLANK}
                onPress={() => setTemplate(BLANK)}
                testID="template-blank"
              />
            </ScrollView>
          </FormSection>

          <FormSection label="FOCO (GRUPO MUSCULAR)" role="group" wrap>
            {MUSCLE_GROUPS.map((group) => (
              <SlotChip
                key={group}
                label={group}
                selectionMode="multiple"
                selected={focus.includes(group)}
                onPress={() => setFocus((current) => toggle(current, group))}
              />
            ))}
          </FormSection>

          <FormSection label="NÍVEL" role="radiogroup" wrap>
            {LEVELS.map((value) => (
              <SlotChip
                key={value}
                label={value}
                selected={level === value}
                // Optional field: tapping the chosen level again clears it.
                onPress={() => setLevel((current) => (current === value ? null : value))}
              />
            ))}
          </FormSection>

          <View style={{ gap: spacing[12] }}>
            <FormSection label="RESTRIÇÕES" role="group" wrap>
              {RESTRICTIONS.map((value) => (
                <SlotChip
                  key={value}
                  label={value}
                  selectionMode="multiple"
                  selected={restrictions.includes(value)}
                  onPress={() => setRestrictions((current) => toggle(current, value))}
                />
              ))}
            </FormSection>
            <TextInput
              label="OBSERVAÇÕES"
              placeholder="Ex.: lesão no ombro direito — evitar desenvolvimento"
              value={notes}
              onChangeText={setNotes}
              multiline
              testID="new-workout-notes"
            />
          </View>
        </ScrollView>

        <BottomBar>
          <Button label="Continuar" fullWidth onPress={handleContinue} testID="new-workout-continue" />
        </BottomBar>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
