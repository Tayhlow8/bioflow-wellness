import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { AssignedStudentsCard } from '@/components/AssignedStudentsCard';
import { Avatar, type AvatarSize } from '@/components/Avatar';
import { Badge, type BadgeColor, type BadgeVariant } from '@/components/Badge';
import { BottomBar } from '@/components/BottomBar';
import { BottomSheet } from '@/components/BottomSheet';
import { FormSection } from '@/components/FormSection';
import { Button, type ButtonSize, type ButtonVariant } from '@/components/Button';
import { ConfirmationScreen } from '@/components/ConfirmationScreen';
import { EditBadge } from '@/components/EditBadge';
import { EmptyState } from '@/components/EmptyState';
import { ExerciseCard } from '@/components/ExerciseCard';
import { ExerciseRow } from '@/components/ExerciseRow';
import { ProfilePhoto } from '@/components/ProfilePhoto';
import { PillarCard } from '@/components/PillarCard';
import { ProgressBar } from '@/components/ProgressBar';
import { ListGroup, ListRow } from '@/components/ListRow';
import { Stepper } from '@/components/Stepper';
import { ToggleSwitch } from '@/components/ToggleSwitch';
import { WorkoutCard } from '@/components/WorkoutCard';
import { Header } from '@/components/Header';
import { HintBanner } from '@/components/HintBanner';
import { Icon, ICON_NAMES } from '@/components/Icon';
import { IconButton, type IconButtonSize } from '@/components/IconButton';
import { CLIENT_TABS, NavBar, TRAINER_TABS } from '@/components/NavBar';
import { NotificationBell } from '@/components/NotificationBell';
import { RootHeader } from '@/components/RootHeader';
import { SheetOption } from '@/components/SheetOption';
import { SlotChip } from '@/components/SlotChip';
import { StatCard } from '@/components/StatCard';
import { StudentCard } from '@/components/StudentCard';
import { SummaryCard } from '@/components/SummaryCard';
import { TemplateCard } from '@/components/TemplateCard';
import { TextInput, type TextInputSize } from '@/components/TextInput';
import { VideoUploadArea } from '@/components/VideoUploadArea';
import { startWorkoutDraft } from '@/state/workoutDraft';
import { useTheme } from '@/theme';

const VARIANTS: { value: ButtonVariant; title: string }[] = [
  { value: 'primary', title: 'Primary' },
  { value: 'secondary', title: 'Secondary' },
  { value: 'ghost', title: 'Ghost' },
];

const SIZES: { value: ButtonSize & IconButtonSize; title: string }[] = [
  { value: 'large', title: 'Large' },
  { value: 'medium', title: 'Medium' },
  { value: 'small', title: 'Small' },
];

const BUTTON_STATES: { key: string; title: string; disabled?: boolean; loading?: boolean }[] = [
  { key: 'default', title: 'Default' },
  { key: 'disabled', title: 'Disabled', disabled: true },
  { key: 'loading', title: 'Loading', loading: true },
];

const BADGE_VARIANTS: { value: BadgeVariant; title: string }[] = [
  { value: 'strong', title: 'Strong' },
  { value: 'fill', title: 'Fill' },
  { value: 'border', title: 'Border' },
];

const BADGE_COLORS: BadgeColor[] = ['neutral', 'accent', 'danger', 'success', 'warning'];

const INPUT_STATES: { key: string; title: string; value?: string; error?: boolean; disabled?: boolean }[] = [
  { key: 'default', title: 'Default' },
  { key: 'filled', title: 'Filled', value: 'Placeholder' },
  { key: 'error', title: 'Error', error: true },
  { key: 'disabled', title: 'Disabled', disabled: true },
];

/** 2200 → "2.200" (pt-BR thousands separator, without relying on Intl). */
function formatThousands(value: number) {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

const AVATAR_SIZES: AvatarSize[] = ['xsmall', 'small', 'medium', 'large'];

// Sample photo for the gallery only (the app icon), so no real person's photo ships with the repo.
// Sample photo for Avatar / Profile Photo: the same image used in the Figma components.
const SAMPLE_PHOTO = require('../assets/images/sample-avatar.png');
// Sample exercise thumbnail: the same image used in the Figma Exercise Card.
const SAMPLE_EXERCISE = require('../assets/images/sample-exercise.png');

// Texts of the Figma "Confirmação" variants (Tipo = Treino / Dieta / Consulta).
const CONFIRMATIONS = {
  Treino: {
    title: 'Treino enviado!',
    message: '“Força Upper Body” foi enviado para Ana e Bruno. Eles já podem treinar — inclusive offline.',
    statusTitle: 'Entregue no app',
    statusDetail: '2 alunos notificados · disponível offline',
    primary: 'Ver treino',
    secondary: 'Acompanhar progresso',
  },
  Dieta: {
    title: 'Dieta enviada!',
    message: '“Dieta Cutting” foi enviada para Marina. Ela já pode acompanhar — inclusive offline.',
    statusTitle: 'Entregue no app',
    statusDetail: 'Marina notificada · disponível offline',
    primary: 'Ver na Biblioteca',
    secondary: 'Acompanhar progresso',
  },
  Consulta: {
    title: 'Consulta agendada!',
    message: 'A consulta com Marina foi agendada. Ela receberá um lembrete automático antes do horário.',
    statusTitle: 'Adicionada à agenda',
    statusDetail: 'Marina notificada · lembrete 1h antes',
    primary: 'Ver na agenda',
    secondary: 'Voltar ao início',
  },
} as const;

const ICON_BUTTON_STATES: { key: string; title: string; disabled?: boolean }[] = [
  { key: 'default', title: 'Default' },
  { key: 'disabled', title: 'Disabled', disabled: true },
];

export default function GalleryScreen() {
  const { colors, spacing, radius, typography, grid } = useTheme();
  const [lastPressed, setLastPressed] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('treino123');
  const [trainerTab, setTrainerTab] = useState<string>('inicio');
  const [clientTab, setClientTab] = useState<string>('home');
  const [notifications, setNotifications] = useState(true);
  const [wifiOnly, setWifiOnly] = useState(false);
  const [duration, setDuration] = useState(45);
  const [calories, setCalories] = useState(2200);
  const [sets, setSets] = useState(1);
  const [paused, setPaused] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [template, setTemplate] = useState<string | null>('full-body-a');
  const [templateError, setTemplateError] = useState(false);
  const [exercisesDone, setExercisesDone] = useState(5);
  const [hintVisible, setHintVisible] = useState(true);
  const [slot, setSlot] = useState('10:00');
  const [focusAreas, setFocusAreas] = useState<string[]>(['Peito', 'Ombros']);
  const [listFilter, setListFilter] = useState('Todos');
  const [confirmation, setConfirmation] = useState<keyof typeof CONFIRMATIONS>('Treino');

  // Figma widths come from the mobile grid: Large = 4 columns, Medium = 3, Small = 2 + one gutter.
  const span = (columns: number) =>
    columns * grid.mobile.columnWidth + (columns - 1) * grid.mobile.gutter;
  const inputWidth: Record<TextInputSize, number> = {
    large: span(4),
    medium: span(3),
    small: span(2) + grid.mobile.gutter,
  };

  const caption = [typography.label.md, { color: colors.text.secondary }];
  const sectionTitle = [typography.heading.md, { color: colors.text.primary }];
  const groupTitle = [typography.heading.sm, { color: colors.text.primary }];

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing[16],
          paddingVertical: spacing[24],
          gap: spacing[40],
        }}
      >
        <View style={{ gap: spacing[8] }}>
          <Text style={[typography.heading.lg, { color: colors.text.primary }]}>Gallery</Text>
          <Text style={[typography.body.md, { color: colors.text.secondary }]}>
            Toque num botão para ver o estado Pressed. No navegador, use Tab para ver o Focus.
          </Text>
          <Text style={[typography.body.sm, { color: colors.text.secondary }]}>
            {lastPressed ? `Último toque: ${lastPressed}` : 'Nenhum toque ainda.'}
          </Text>
          <Button label="Abrir tela Início (treinador)" variant="secondary" size="medium" onPress={() => router.push('/inicio')} />
          <Button label="Abrir tela Novo Treino" variant="secondary" size="medium" onPress={() => router.push('/novo-treino')} />
          <Button
            label="Abrir tela Montar Treino"
            variant="secondary"
            size="medium"
            onPress={() => {
              startWorkoutDraft('Força Upper Body — Semana 1', 'full-body-a');
              router.push({ pathname: '/montar-treino', params: { nome: 'Força Upper Body — Semana 1', modelo: 'full-body-a' } });
            }}
          />
          <Button
            label="Abrir tela Adicionar exercícios"
            variant="secondary"
            size="medium"
            onPress={() => {
              startWorkoutDraft('Força Upper Body — Semana 1', 'full-body-a');
              router.push('/adicionar-exercicios');
            }}
          />
          <Button
            label="Abrir tela Detalhe do Treino"
            variant="secondary"
            size="medium"
            onPress={() => router.push({ pathname: '/treino/[id]', params: { id: 'w1' } })}
          />
          <Button label="Abrir tela Novo Exercício" variant="secondary" size="medium" onPress={() => router.push('/novo-exercicio')} />
          <Button label="Abrir tela Alunos (S5)" variant="secondary" size="medium" onPress={() => router.push('/alunos')} />
          <Button label="Abrir tela Biblioteca" variant="secondary" size="medium" onPress={() => router.push('/biblioteca')} />
          <Button
            label="Abrir tela Enviar Treino"
            variant="secondary"
            size="medium"
            onPress={() => {
              startWorkoutDraft('Força Upper Body — Semana 1', 'full-body-a');
              router.push('/enviar-treino');
            }}
          />
        </View>

        {/* Button */}
        <View style={{ gap: spacing[24] }}>
          <Text style={sectionTitle}>Button</Text>
          {VARIANTS.map((variant) => (
            <View key={variant.value} style={{ gap: spacing[16] }}>
              <Text style={groupTitle}>{variant.title}</Text>
              {BUTTON_STATES.map((state) => (
                <View key={state.key} style={{ gap: spacing[8] }}>
                  <Text style={caption}>{state.title.toUpperCase()}</Text>
                  <View style={[styles.row, { gap: spacing[12] }]}>
                    {SIZES.map((size) => (
                      <Button
                        key={size.value}
                        label="Iniciar treino"
                        variant={variant.value}
                        size={size.value}
                        disabled={state.disabled}
                        loading={state.loading}
                        onPress={() => setLastPressed(`Button ${variant.title} · ${size.title}`)}
                      />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ))}
          <View style={{ gap: spacing[8] }}>
            <Text style={caption}>FULL WIDTH</Text>
            <Button
              label="Iniciar treino"
              fullWidth
              onPress={() => setLastPressed('Button Primary · Full width')}
            />
          </View>
          <View style={{ gap: spacing[8] }}>
            <Text style={caption}>COM ÍCONE (ICON LEADING)</Text>
            {VARIANTS.map((variant) => (
              <View key={variant.value} style={[styles.row, { gap: spacing[12] }]}>
                {SIZES.map((size) => (
                  <Button
                    key={size.value}
                    label="Criar novo"
                    icon="plus"
                    variant={variant.value}
                    size={size.value}
                    onPress={() => setLastPressed(`Button ${variant.title} · ${size.title} · com ícone`)}
                  />
                ))}
              </View>
            ))}
          </View>
        </View>

        {/* Icon Button */}
        <View style={{ gap: spacing[24] }}>
          <Text style={sectionTitle}>Icon Button</Text>
          {VARIANTS.map((variant) => (
            <View key={variant.value} style={{ gap: spacing[16] }}>
              <Text style={groupTitle}>{variant.title}</Text>
              {ICON_BUTTON_STATES.map((state) => (
                <View key={state.key} style={{ gap: spacing[8] }}>
                  <Text style={caption}>{state.title.toUpperCase()}</Text>
                  <View style={[styles.row, { gap: spacing[16] }]}>
                    {SIZES.map((size) => (
                      <IconButton
                        key={size.value}
                        icon="plus"
                        accessibilityLabel="Adicionar"
                        variant={variant.value}
                        size={size.value}
                        disabled={state.disabled}
                        onPress={() => setLastPressed(`Icon Button ${variant.title} · ${size.title}`)}
                      />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ))}
        </View>

        {/* Text Input */}
        <View style={{ gap: spacing[24] }}>
          <Text style={sectionTitle}>Text Input</Text>
          <Text style={[typography.body.sm, { color: colors.text.secondary }]}>
            Toque num campo para ver o Focus.
          </Text>
          {(['large', 'medium', 'small'] as const).map((size) => (
            <View key={size} style={{ gap: spacing[16] }}>
              <Text style={groupTitle}>{size.charAt(0).toUpperCase() + size.slice(1)}</Text>
              {INPUT_STATES.map((state) => (
                <View key={state.key} style={{ gap: spacing[8], width: inputWidth[size] }}>
                  <Text style={caption}>{state.title.toUpperCase()}</Text>
                  <TextInput
                    size={size}
                    label="Label"
                    optional
                    required
                    hint="Hint Text"
                    placeholder="Placeholder"
                    leftIcon="lock"
                    rightIcon="eye"
                    defaultValue={state.value}
                    error={state.error}
                    disabled={state.disabled}
                  />
                </View>
              ))}
            </View>
          ))}
          <View style={{ gap: spacing[16], width: inputWidth.large }}>
            <Text style={caption}>EXEMPLOS</Text>
            <TextInput
              label="E-mail"
              placeholder="seu@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            <TextInput
              label="Senha"
              required
              hint="Mínimo de 8 caracteres"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>
        </View>

        {/* Headers */}
        <View style={{ gap: spacing[24] }}>
          <Text style={sectionTitle}>Header</Text>
          {/* Full-bleed, like on a screen. */}
          <View style={{ gap: spacing[16], marginHorizontal: -spacing[16] }}>
            <Text style={[caption, { paddingHorizontal: spacing[16] }]}>COM VOLTAR</Text>
            <Header title="Treino de hoje" onBack={() => setLastPressed('Header · Voltar')} />
            <Text style={[caption, { paddingHorizontal: spacing[16] }]}>COM VOLTAR E AÇÃO</Text>
            <Header
              title="Detalhe do treino"
              onBack={() => setLastPressed('Header · Voltar')}
              action={{
                icon: 'more-horizontal',
                accessibilityLabel: 'Mais opções',
                onPress: () => setLastPressed('Header · Mais opções'),
              }}
            />
            <Text style={[caption, { paddingHorizontal: spacing[16] }]}>ROOT HEADER</Text>
            <RootHeader
              title="Meu Progresso"
              onNotificationsPress={() => setLastPressed('Root Header · Notificações')}
            />
          </View>
          <View style={{ gap: spacing[8] }}>
            <Text style={caption}>NOTIFICATION BELL</Text>
            <NotificationBell onPress={() => setLastPressed('Notification Bell')} />
          </View>
        </View>

        {/* Toggle Switch */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>Toggle Switch</Text>
          <Text style={[typography.body.sm, { color: colors.text.secondary }]}>
            Toque para ligar e desligar.
          </Text>
          <View style={[styles.row, { gap: spacing[24] }]}>
            <ToggleSwitch value={notifications} onValueChange={setNotifications} accessibilityLabel="Notificações" />
            <ToggleSwitch value={wifiOnly} onValueChange={setWifiOnly} accessibilityLabel="Baixar treinos no Wi-Fi" />
          </View>
          <Text style={caption}>DISABLED</Text>
          <View style={[styles.row, { gap: spacing[24] }]}>
            <ToggleSwitch value={false} onValueChange={() => {}} accessibilityLabel="Desligado indisponível" disabled />
            <ToggleSwitch value onValueChange={() => {}} accessibilityLabel="Ligado indisponível" disabled />
          </View>
        </View>

        {/* List Row */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>List Row</Text>
          <Text style={caption}>PREFERÊNCIAS</Text>
          <ListGroup>
            <ListRow type="toggle" label="Notificações" value={notifications} onValueChange={setNotifications} />
            <ListRow type="toggle" label="Baixar treinos no Wi-Fi" value={wifiOnly} onValueChange={setWifiOnly} />
            <ListRow type="value" label="Unidades" value="kg · cm" onPress={() => setLastPressed('List Row · Unidades')} />
          </ListGroup>
          <Text style={caption}>CONTA</Text>
          <ListGroup>
            <ListRow type="chevron" label="Alterar senha" onPress={() => setLastPressed('List Row · Alterar senha')} />
            <ListRow type="chevron" label="Termos e privacidade" onPress={() => setLastPressed('List Row · Termos e privacidade')} />
          </ListGroup>
          <Text style={caption}>AÇÃO · MENU ⋯ DO EXERCÍCIO</Text>
          <ListGroup>
            <ListRow type="action" label="Editar séries e reps" onPress={() => setLastPressed('List Row · Editar séries e reps')} />
            <ListRow type="action" label="Mover para cima" disabled onPress={() => setLastPressed('List Row · Mover para cima')} />
            <ListRow type="action" label="Mover para baixo" onPress={() => setLastPressed('List Row · Mover para baixo')} />
            <ListRow type="action" tone="danger" label="Remover do treino" onPress={() => setLastPressed('List Row · Remover do treino')} />
          </ListGroup>
        </View>

        {/* Stepper */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>Stepper</Text>
          <Stepper label="Duração" value={duration} onValueChange={setDuration} step={5} min={5} max={180} format={(v) => `${v} min`} />
          <Stepper label="Calorias" value={calories} onValueChange={setCalories} step={50} min={1000} max={5000} format={(v) => `${formatThousands(v)} kcal`} />
          <Text style={caption}>NO MÍNIMO (− DESABILITADO)</Text>
          <Stepper label="Séries" value={sets} onValueChange={setSets} min={1} max={10} format={(v) => `${v} ${v === 1 ? 'série' : 'séries'}`} />
        </View>

        {/* Exercise Card */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>Exercise Card</Text>
          <ExerciseCard state="completed" title="Bicicleta em casa + prancha" subtitle="3 séries · 60s" thumbnail={SAMPLE_EXERCISE} />
          <ExerciseCard state="upcoming" title="Bicicleta em casa + prancha" subtitle="3 séries · 60s" thumbnail={SAMPLE_EXERCISE} />
          <ExerciseCard
            state="active"
            title="Bicicleta em casa + prancha"
            subtitle="3 séries · 60s"
            thumbnail={SAMPLE_EXERCISE}
            timer="00:32"
            actionLabel={paused ? 'Retomar' : 'Pausar'}
            onActionPress={() => setPaused((p) => !p)}
          />
          <Text style={caption}>SEM MINIATURA</Text>
          <ExerciseCard state="upcoming" title="Agachamento com deslocamento" subtitle="3 séries · 12 repetições" />
        </View>

        {/* Pillar Card */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>Pillar Card</Text>
          <Text style={caption}>TOQUE PARA ABRIR</Text>
          <PillarCard
            title="Treinos"
            subtitle="Seu plano desta semana · 3 de 9 concluídos"
            thumbnail={SAMPLE_EXERCISE}
            onPress={() => setLastPressed('Pillar Card · Treinos')}
          />
          <Text style={caption}>HOVER</Text>
          <PillarCard state="hover" title="Treinos" subtitle="Seu plano desta semana · 3 de 9 concluídos" thumbnail={SAMPLE_EXERCISE} />
          <Text style={caption}>PRESSIONADO</Text>
          <PillarCard state="pressed" title="Treinos" subtitle="Seu plano desta semana · 3 de 9 concluídos" thumbnail={SAMPLE_EXERCISE} />
          <Text style={caption}>FOCO</Text>
          <PillarCard state="focus" title="Treinos" subtitle="Seu plano desta semana · 3 de 9 concluídos" thumbnail={SAMPLE_EXERCISE} />
          <Text style={caption}>DESABILITADO</Text>
          <PillarCard state="disabled" title="Treinos" subtitle="Seu plano desta semana · 3 de 9 concluídos" thumbnail={SAMPLE_EXERCISE} />
          <Text style={caption}>SEM BADGE E SEM CHEVRON</Text>
          <PillarCard title="Alimentação" subtitle="Metas da semana · 2 de 5" thumbnail={SAMPLE_EXERCISE} showStatusBadge={false} showChevron={false} />
        </View>

        {/* Progress Bar */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>Progress Bar</Text>
          <Text style={caption}>CONTÍNUA</Text>
          <ProgressBar label="Progresso do treino" value={0.6} />
          <Text style={caption}>SEGMENTADA</Text>
          <ProgressBar variant="segmented" label="Progresso do treino" completed={5} total={8} />
          <Text style={caption}>MUDE O VALOR</Text>
          <Stepper label="Exercícios concluídos" value={exercisesDone} onValueChange={setExercisesDone} min={0} max={8} />
          <ProgressBar label="Treino de hoje" value={exercisesDone / 8} />
          <ProgressBar variant="segmented" label="Treino de hoje" completed={exercisesDone} total={8} />
        </View>

        {/* Hint Banner */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>Hint Banner</Text>
          <Text style={caption}>INTENÇÕES</Text>
          {(['info', 'success', 'warning', 'danger', 'accent'] as const).map((intent) => (
            <HintBanner
              key={intent}
              intent={intent}
              message="Dica: preencha os campos obrigatórios para publicar o treino."
              onDismiss={() => setLastPressed(`Hint Banner · fechar (${intent})`)}
            />
          ))}
          <Text style={caption}>OFFLINE · ÍCONE TROCADO, SEM FECHAR</Text>
          <HintBanner intent="accent" icon="wifi-off" message="Você está offline · progresso salvo neste aparelho" />
          <Text style={caption}>TOQUE NO X PARA FECHAR</Text>
          {hintVisible ? (
            <HintBanner message="Adicione exercícios no próximo passo" onDismiss={() => setHintVisible(false)} />
          ) : (
            <Button label="Mostrar de novo" variant="ghost" size="small" onPress={() => setHintVisible(true)} style={{ alignSelf: 'flex-start' }} />
          )}
        </View>

        {/* WorkoutCard */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>WorkoutCard</Text>
          <Text style={caption}>PUBLICADO · TOQUE PARA ABRIR</Text>
          <WorkoutCard
            title="Força Upper Body — Semana 1"
            exercises={6}
            durationMinutes={45}
            assignedCount={12}
            onPress={() => setLastPressed('WorkoutCard · Força Upper Body')}
          />
          <Text style={caption}>RASCUNHO</Text>
          <WorkoutCard
            status="draft"
            title="Mobilidade Matinal"
            exercises={4}
            durationMinutes={15}
            assignedCount={0}
            onPress={() => setLastPressed('WorkoutCard · Mobilidade Matinal')}
          />
          <Text style={caption}>SINGULAR · TÍTULO LONGO</Text>
          <WorkoutCard
            title="Alongamento pós-treino para corredores de longa distância"
            exercises={1}
            durationMinutes={10}
            assignedCount={1}
            onPress={() => setLastPressed('WorkoutCard · Alongamento')}
          />
        </View>

        {/* SheetOption */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>SheetOption</Text>
          <Text style={caption}>BOTTOM SHEET · CRIAR NOVO</Text>
          <View style={{ gap: spacing[12] }}>
            <SheetOption
              icon="dumbbell"
              title="Nova prescrição de treino"
              subtitle="Monte e envie um treino para seus alunos"
              onPress={() => setLastPressed('SheetOption · Nova prescrição de treino')}
            />
            <SheetOption
              icon="utensils"
              title="Nova dieta"
              subtitle="Crie um plano alimentar personalizado"
              onPress={() => setLastPressed('SheetOption · Nova dieta')}
            />
            <SheetOption
              icon="calendar"
              title="Agendar consulta"
              subtitle="Marque um horário com um aluno"
              onPress={() => setLastPressed('SheetOption · Agendar consulta')}
            />
          </View>
        </View>

        {/* Bottom Sheet */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>Bottom Sheet</Text>
          <Text style={caption}>FECHA TOCANDO FORA, NO PUXADOR, ARRASTANDO PARA BAIXO OU COM ESC</Text>
          <Button
            label="Abrir menu Criar novo"
            variant="secondary"
            size="medium"
            onPress={() => setSheetOpen(true)}
            testID="gallery-open-sheet"
          />
          <BottomSheet
            visible={sheetOpen}
            onClose={() => setSheetOpen(false)}
            title="Criar novo"
            testID="gallery-sheet"
          >
            <SheetOption
              icon="dumbbell"
              title="Nova prescrição de treino"
              subtitle="Monte e envie um treino para seus alunos"
              onPress={() => {
                setLastPressed('Bottom Sheet · Nova prescrição de treino');
                setSheetOpen(false);
              }}
            />
            <SheetOption
              icon="utensils"
              title="Nova dieta"
              subtitle="Crie um plano alimentar personalizado"
              onPress={() => {
                setLastPressed('Bottom Sheet · Nova dieta');
                setSheetOpen(false);
              }}
            />
            <SheetOption
              icon="calendar"
              title="Agendar consulta"
              subtitle="Marque um horário com um aluno"
              onPress={() => {
                setLastPressed('Bottom Sheet · Agendar consulta');
                setSheetOpen(false);
              }}
            />
          </BottomSheet>
        </View>

        {/* TemplateCard + FormSection */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>TemplateCard · FormSection</Text>
          <FormSection
            label="COMEÇAR DE UM MODELO"
            role="radiogroup"
            error={templateError ? 'Escolha um modelo ou Criar do zero.' : undefined}
          >
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing[12] }}>
              {[
                { id: 'full-body-a', title: 'Full Body A', detail: '6 exercícios' },
                { id: 'push-pull-legs', title: 'Push Pull Legs', detail: '5 exercícios' },
                { id: 'hipertrofia', title: 'Hipertrofia', detail: '8 exercícios' },
              ].map((t) => (
                <TemplateCard
                  key={t.id}
                  title={t.title}
                  detail={t.detail}
                  selected={template === t.id}
                  onPress={() => {
                    setTemplate(t.id);
                    setLastPressed(`TemplateCard · ${t.title}`);
                  }}
                />
              ))}
              <TemplateCard
                kind="blank"
                title="Criar do zero"
                detail="Comece em branco"
                selected={template === 'blank'}
                onPress={() => {
                  setTemplate('blank');
                  setLastPressed('TemplateCard · Criar do zero');
                }}
              />
            </ScrollView>
          </FormSection>
          <Button
            label={templateError ? 'Esconder erro' : 'Mostrar erro da seção'}
            variant="ghost"
            size="small"
            onPress={() => setTemplateError((value) => !value)}
          />
        </View>

        {/* ExerciseRow · escolher na biblioteca + EmptyState */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>ExerciseRow · biblioteca</Text>
          <Text style={caption}>SELECIONAR · SELECIONADO · NO TREINO</Text>
          <View style={{ gap: spacing[12] }}>
            <ExerciseRow title="Cadeira Extensora" detail="3 séries · 15 reps" selection="unselected" onPress={() => setLastPressed('ExerciseRow · Cadeira Extensora')} />
            <ExerciseRow title="Leg Press" detail="4 séries · 12 reps" selection="selected" onPress={() => setLastPressed('ExerciseRow · Leg Press')} />
            <ExerciseRow title="Mesa Flexora" detail="3 séries · 12 reps" hasVideo={false} selection="unselected" onPress={() => setLastPressed('ExerciseRow · Mesa Flexora')} />
            <ExerciseRow title="Crucifixo" detail="3 séries · 12 reps" selection="inWorkout" />
          </View>
          <Text style={caption}>EMPTY STATE</Text>
          <EmptyState
            title="Sua biblioteca está vazia"
            message="Grave seu primeiro exercício uma vez e reutilize em qualquer treino — os alunos assistem até offline."
          />
        </View>

        {/* AssignedStudentsCard */}
        <View style={{ gap: spacing[12] }}>
          <Text style={sectionTitle}>AssignedStudentsCard</Text>
          <AssignedStudentsCard
            title="12 alunos atribuídos"
            detail="Disponível offline"
            students={['Ana Souza', 'Bruno Lima', 'Carla Dias']}
            onPress={() => setLastPressed('AssignedStudentsCard · 12 alunos')}
          />
          <AssignedStudentsCard
            title="1 aluno atribuído"
            detail="Disponível offline"
            students={['Marina Souza']}
            onPress={() => setLastPressed('AssignedStudentsCard · 1 aluno')}
          />
          <AssignedStudentsCard
            title="Nenhum aluno atribuído"
            detail="Rascunho: envie o treino para liberar"
            students={[]}
            onPress={() => setLastPressed('AssignedStudentsCard · nenhum aluno')}
          />
        </View>

        {/* VideoUploadArea */}
        <View style={{ gap: spacing[12] }}>
          <Text style={sectionTitle}>VideoUploadArea</Text>
          <VideoUploadArea onPress={() => setLastPressed('VideoUploadArea')} />
          <VideoUploadArea hasVideo onPress={() => setLastPressed('VideoUploadArea · com vídeo')} />
        </View>

        {/* StudentCard */}
        <View style={{ gap: spacing[12] }}>
          <Text style={sectionTitle}>StudentCard</Text>
          <StudentCard
            name="Ana Souza"
            detail="Força Upper Body — Semana 1"
            weekProgress={0.8}
            onPress={() => setLastPressed('StudentCard · Ana Souza')}
          />
          <StudentCard
            name="Carla Dias"
            detail="Convite enviado"
            status="pending"
            onPress={() => setLastPressed('StudentCard · Carla Dias')}
          />
          <StudentCard name="Marina Souza" detail="Full Body A" weekProgress={1} photo={SAMPLE_PHOTO} />
          <Text style={groupTitle}>Para escolher (Enviar Treino)</Text>
          <StudentCard name="Ana Souza" detail="Força Upper Body — Semana 1" selection="selected" onPress={() => setLastPressed('StudentCard · selecionado')} />
          <StudentCard name="Diego Rocha" detail="Full Body A" selection="unselected" onPress={() => setLastPressed('StudentCard · selecionar')} />
        </View>

        {/* SummaryCard */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>SummaryCard</Text>
          <SummaryCard title="Força Upper Body — Semana 1" detail="Modelo Full Body A · 6 exercícios" />
          <SummaryCard title="Mobilidade Matinal" detail="Treino em branco · 0 exercícios" />
        </View>

        {/* Bottom Bar */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>Bottom Bar</Text>
          <Text style={caption}>BOTÕES = UM</Text>
          <View style={{ marginHorizontal: -spacing[16] }}>
            <BottomBar>
              <Button label="Continuar" fullWidth onPress={() => setLastPressed('Bottom Bar · Continuar')} />
            </BottomBar>
          </View>
          <Text style={caption}>BOTÕES = DOIS</Text>
          <View style={{ marginHorizontal: -spacing[16] }}>
            <BottomBar>
              <Button label="Revisar e Publicar" fullWidth onPress={() => setLastPressed('Bottom Bar · Revisar e Publicar')} />
              <Button label="Salvar rascunho" variant="ghost" fullWidth onPress={() => setLastPressed('Bottom Bar · Salvar rascunho')} />
            </BottomBar>
          </View>
        </View>

        {/* ExerciseRow */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>ExerciseRow</Text>
          <Text style={caption}>MONTAR TREINO · TOQUE NO ⋯</Text>
          <View style={{ gap: spacing[8] }}>
            <ExerciseRow
              title="Supino Reto"
              detail="4 séries · 10 reps · 60s desc."
              onMenuPress={() => setLastPressed('ExerciseRow · ⋯ Supino Reto')}
            />
            <ExerciseRow
              title="Agachamento búlgaro com halteres e pausa"
              detail="3 séries · 8 reps por perna · 90s desc."
              onMenuPress={() => setLastPressed('ExerciseRow · ⋯ Agachamento búlgaro')}
            />
            <ExerciseRow
              hasVideo={false}
              title="Prancha lateral"
              detail="3 séries · 30s"
              onMenuPress={() => setLastPressed('ExerciseRow · ⋯ Prancha lateral')}
            />
          </View>
          <Text style={caption}>LINHA TOCÁVEL, SEM MENU</Text>
          <ExerciseRow title="Remada Curvada" detail="4 séries · 10 reps" onPress={() => setLastPressed('ExerciseRow · Remada Curvada')} />
        </View>

        {/* SlotChip */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>SlotChip</Text>
          <Text style={caption}>HORÁRIO · UMA ESCOLHA</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[8] }}>
            {['08:00', '09:00', '10:00', '11:00', '14:00', '15:00'].map((t) => (
              <SlotChip key={t} label={t} selected={slot === t} onPress={() => setSlot(t)} />
            ))}
          </View>
          <Text style={caption}>FOCO · VÁRIAS ESCOLHAS</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[8] }}>
            {['Peito', 'Costas', 'Ombros', 'Braços', 'Pernas', 'Core'].map((m) => (
              <SlotChip
                key={m}
                label={m}
                selectionMode="multiple"
                selected={focusAreas.includes(m)}
                onPress={() => setFocusAreas((cur) => (cur.includes(m) ? cur.filter((x) => x !== m) : [...cur, m]))}
              />
            ))}
          </View>
          <Text style={caption}>FILTRO DE LISTA (S4)</Text>
          <View style={{ flexDirection: 'row', gap: spacing[8] }}>
            {['Todos', 'Publicados', 'Rascunhos'].map((f) => (
              <SlotChip key={f} label={f} selected={listFilter === f} onPress={() => setListFilter(f)} />
            ))}
          </View>
        </View>

        {/* ConfirmationScreen */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>Confirmação</Text>
          <View style={{ flexDirection: 'row', gap: spacing[8] }}>
            {(Object.keys(CONFIRMATIONS) as (keyof typeof CONFIRMATIONS)[]).map((k) => (
              <SlotChip key={k} label={k} selected={confirmation === k} onPress={() => setConfirmation(k)} />
            ))}
          </View>
          <View
            testID="confirmation-frame"
            style={{ height: 760, borderRadius: radius[24], overflow: 'hidden', borderWidth: 1, borderColor: colors.border.subtle }}
          >
            <ConfirmationScreen
              title={CONFIRMATIONS[confirmation].title}
              message={CONFIRMATIONS[confirmation].message}
              statusTitle={CONFIRMATIONS[confirmation].statusTitle}
              statusDetail={CONFIRMATIONS[confirmation].statusDetail}
              primaryAction={{ label: CONFIRMATIONS[confirmation].primary, onPress: () => setLastPressed(`Confirmação · ${CONFIRMATIONS[confirmation].primary}`) }}
              secondaryAction={{ label: CONFIRMATIONS[confirmation].secondary, onPress: () => setLastPressed(`Confirmação · ${CONFIRMATIONS[confirmation].secondary}`) }}
            />
          </View>
        </View>

        {/* StatCard */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>StatCard</Text>
          <View style={{ flexDirection: 'row', gap: spacing[8] }}>
            <StatCard value={12} label="Treinos" style={{ flex: 1 }} />
            <StatCard value={34} label="Alunos" style={{ flex: 1 }} />
            <StatCard value={8} label="Publicados" style={{ flex: 1 }} />
          </View>
        </View>

        {/* Nav Bar */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>Nav Bar</Text>
          <Text style={[typography.body.sm, { color: colors.text.secondary }]}>
            Toque nas abas para trocar a aba ativa.
          </Text>
          <Text style={caption}>TREINADOR</Text>
          <NavBar tabs={TRAINER_TABS} activeTab={trainerTab} onTabPress={setTrainerTab} />
          <Text style={caption}>CLIENTE</Text>
          <NavBar tabs={CLIENT_TABS} activeTab={clientTab} onTabPress={setClientTab} />
        </View>

        {/* Badge */}
        <View style={{ gap: spacing[24] }}>
          <Text style={sectionTitle}>Badge</Text>
          {BADGE_VARIANTS.map((variant) => (
            <View key={variant.value} style={{ gap: spacing[12] }}>
              <Text style={groupTitle}>{variant.title}</Text>
              {(['medium', 'small'] as const).map((size) => (
                <View key={size} style={{ gap: spacing[8] }}>
                  <Text style={caption}>{size.toUpperCase()}</Text>
                  <View style={[styles.row, { gap: spacing[8] }]}>
                    {BADGE_COLORS.map((color) => (
                      <Badge key={color} label="Badge" color={color} variant={variant.value} size={size} />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ))}
          <View style={{ gap: spacing[8] }}>
            <Text style={caption}>EXEMPLOS</Text>
            <View style={[styles.row, { gap: spacing[8] }]}>
              <Badge label="Em andamento" color="accent" variant="fill" size="small" />
              <Badge label="Em andamento" variant="border" size="small" />
              <Badge label="Concluído" color="success" variant="fill" leadingIcon="check" />
            </View>
          </View>
        </View>

        {/* Avatar + Edit Badge */}
        <View style={{ gap: spacing[24] }}>
          <Text style={sectionTitle}>Avatar</Text>
          {(['photo', 'initials'] as const).map((kind) => (
            <View key={kind} style={{ gap: spacing[8] }}>
              <Text style={caption}>{kind === 'photo' ? 'FOTO' : 'INICIAIS'}</Text>
              <View style={[styles.row, { gap: spacing[24] }]}>
                {AVATAR_SIZES.map((size) => (
                  <Avatar
                    key={size}
                    name="Marina Souza"
                    size={size}
                    photo={kind === 'photo' ? SAMPLE_PHOTO : undefined}
                  />
                ))}
              </View>
            </View>
          ))}
          <View style={{ gap: spacing[8] }}>
            <Text style={caption}>EDIT BADGE</Text>
            <View style={[styles.row, { gap: spacing[24] }]}>
              <EditBadge />
              <EditBadge size="large" />
              <View>
                <Avatar name="Marina Souza" size="large" />
                <EditBadge style={styles.editOnAvatar} />
              </View>
            </View>
          </View>
        </View>

        {/* Profile Photo */}
        <View style={{ gap: spacing[24] }}>
          <Text style={sectionTitle}>Profile Photo</Text>
          {(['photo', 'initials'] as const).map((kind) => (
            <View key={kind} style={{ gap: spacing[8] }}>
              <Text style={caption}>{kind === 'photo' ? 'FOTO' : 'INICIAIS'}</Text>
              <View style={[styles.row, { gap: spacing[24] }]}>
                {(['medium', 'large'] as const).map((size) => (
                  <ProfilePhoto
                    key={size}
                    name="Marina Souza"
                    size={size}
                    photo={kind === 'photo' ? SAMPLE_PHOTO : undefined}
                    onPress={() => setLastPressed(`Profile Photo · ${size} · ${kind === 'photo' ? 'Foto' : 'Iniciais'}`)}
                  />
                ))}
              </View>
            </View>
          ))}
          <View style={{ gap: spacing[8] }}>
            <Text style={caption}>SEM EDIÇÃO (SEM onPress)</Text>
            <ProfilePhoto name="Marina Souza" photo={SAMPLE_PHOTO} />
          </View>
        </View>

        {/* Icons */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>Ícones</Text>
          <View style={[styles.row, { gap: spacing[16] }]}>
            {ICON_NAMES.map((name) => (
              <View key={name} style={[styles.iconCell, { gap: spacing[8] }]}>
                <Icon name={name} />
                <Text style={[typography.body.sm, { color: colors.text.secondary }]}>{name}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  iconCell: {
    alignItems: 'center',
  },
  editOnAvatar: {
    position: 'absolute',
    right: 0,
    bottom: 0,
  },
});
