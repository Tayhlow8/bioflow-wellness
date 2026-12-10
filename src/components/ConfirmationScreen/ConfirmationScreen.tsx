import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { BORDER_WIDTH } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › Confirmação (component set 709:2264, page Confirmation Screen).
// Figma "Tipo" (Treino / Dieta / Consulta) only changes the texts and CTAs, so they are props here.
// The Figma frame also draws the status bar and home indicator: in the app they come from the
// system, so this screen pads itself with the safe-area insets instead.

export type ConfirmationAction = { label: string; onPress: () => void };

export type ConfirmationScreenProps = {
  /** e.g. "Treino enviado!". */
  title: string;
  /** e.g. "“Força Upper Body” foi enviado para Ana e Bruno. …". */
  message: string;
  /** Status card title, e.g. "Entregue no app". */
  statusTitle: string;
  /** Status card detail, e.g. "2 alunos notificados · disponível offline". */
  statusDetail: string;
  /** Primary CTA, e.g. "Ver na Biblioteca". */
  primaryAction: ConfirmationAction;
  /** Secondary CTA (Button Ghost), e.g. "Acompanhar progresso". */
  secondaryAction?: ConfirmationAction;
  testID?: string;
  /** The screen fills its parent (flex 1). */
  style?: StyleProp<ViewStyle>;
};

// Geometry from Figma without a token.
const SUCCESS_SIZE = 72;
const SUCCESS_ICON = 32;
const STATUS_ICON = 20;

export function ConfirmationScreen({
  title,
  message,
  statusTitle,
  statusDetail,
  primaryAction,
  secondaryAction,
  testID,
  style,
}: ConfirmationScreenProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View testID={testID} style={[styles.root, { backgroundColor: colors.background.canvas }, style]}>
      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.content,
          {
            gap: spacing[16],
            paddingTop: insets.top + spacing[52],
            paddingHorizontal: spacing[24],
            paddingBottom: spacing[20],
          },
        ]}
      >
        <View style={[styles.success, { borderRadius: radius.full, backgroundColor: colors.accent.default }]}>
          <Icon name="check" size={SUCCESS_ICON} color={colors.text.onAccent} />
        </View>
        <Text role="heading" style={[styles.center, typography.heading.lg, { color: colors.text.primary }]}>
          {title}
        </Text>
        <Text style={[styles.center, typography.body.md, { color: colors.text.secondary }]}>{message}</Text>
        <View
          style={[
            styles.status,
            {
              gap: spacing[12],
              padding: spacing[16] - BORDER_WIDTH,
              borderRadius: radius[12],
              backgroundColor: colors.background.surface2,
              borderColor: colors.border.subtle,
            },
          ]}
        >
          <Icon name="check" size={STATUS_ICON} color={colors.accent.default} />
          <View style={[styles.statusTexts, { gap: spacing[4] }]}>
            <Text style={[typography.title.md, { color: colors.text.primary }]}>{statusTitle}</Text>
            <Text style={[typography.body.sm, { color: colors.text.secondary }]}>{statusDetail}</Text>
          </View>
        </View>
      </View>
      <View
        style={[
          styles.bottomBar,
          {
            gap: spacing[8],
            paddingTop: spacing[12],
            paddingHorizontal: spacing[20],
            paddingBottom: spacing[8] + insets.bottom,
            backgroundColor: colors.background.surface1,
            borderTopColor: colors.border.subtle,
          },
        ]}
      >
        <Button label={primaryAction.label} onPress={primaryAction.onPress} size="large" fullWidth />
        {secondaryAction ? (
          <Button
            label={secondaryAction.label}
            onPress={secondaryAction.onPress}
            variant="ghost"
            size="large"
            fullWidth
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
  },
  success: {
    width: SUCCESS_SIZE,
    height: SUCCESS_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    textAlign: 'center',
  },
  status: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: BORDER_WIDTH,
  },
  statusTexts: {
    flex: 1,
    minWidth: 0,
  },
  bottomBar: {
    alignItems: 'center',
    borderTopWidth: BORDER_WIDTH,
  },
});
