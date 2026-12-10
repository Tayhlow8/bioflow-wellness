import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, type AvatarSize } from '@/components/Avatar';
import { Badge, type BadgeColor, type BadgeVariant } from '@/components/Badge';
import { Button, type ButtonSize, type ButtonVariant } from '@/components/Button';
import { EditBadge } from '@/components/EditBadge';
import { ExerciseCard } from '@/components/ExerciseCard';
import { ProfilePhoto } from '@/components/ProfilePhoto';
import { PillarCard } from '@/components/PillarCard';
import { ProgressBar } from '@/components/ProgressBar';
import { ListGroup, ListRow } from '@/components/ListRow';
import { Stepper } from '@/components/Stepper';
import { ToggleSwitch } from '@/components/ToggleSwitch';
import { Header } from '@/components/Header';
import { Icon, ICON_NAMES } from '@/components/Icon';
import { IconButton, type IconButtonSize } from '@/components/IconButton';
import { CLIENT_TABS, NavBar, TRAINER_TABS } from '@/components/NavBar';
import { NotificationBell } from '@/components/NotificationBell';
import { RootHeader } from '@/components/RootHeader';
import { TextInput, type TextInputSize } from '@/components/TextInput';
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

const ICON_BUTTON_STATES: { key: string; title: string; disabled?: boolean }[] = [
  { key: 'default', title: 'Default' },
  { key: 'disabled', title: 'Disabled', disabled: true },
];

export default function GalleryScreen() {
  const { colors, spacing, typography, grid } = useTheme();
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
  const [exercisesDone, setExercisesDone] = useState(5);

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
