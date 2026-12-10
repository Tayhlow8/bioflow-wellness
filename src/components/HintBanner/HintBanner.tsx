import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, type IconName } from '@/components/Icon';
import { BORDER_WIDTH, FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme, type Tokens } from '@/theme';

// Figma: BioFlow › Hint Banner (component set 293:17).
// Figma "◇ Intent" → intent. "Message" → message. "Dismissible" → the X shows when onDismiss is set.
// Leading icon is a swappable instance in Figma → icon prop, with a default per intent.

export type HintBannerIntent = 'info' | 'accent' | 'success' | 'warning' | 'danger';

export type HintBannerProps = {
  message: string;
  /** Figma "Intent". Info = neutral, Accent = lime (e.g. offline mode). */
  intent?: HintBannerIntent;
  /** Overrides the leading icon, e.g. "wifi-off" for the offline notice. */
  icon?: IconName;
  /** Shows the close button (Figma "Dismissible"). */
  onDismiss?: () => void;
  /** Screen reader label of the close button. */
  dismissLabel?: string;
  testID?: string;
  /** Outer positioning only. The banner fills the width of its parent. */
  style?: StyleProp<ViewStyle>;
};

const DEFAULT_ICON: Record<HintBannerIntent, IconName> = {
  info: 'info',
  accent: 'info',
  success: 'check',
  warning: 'alert-triangle',
  danger: 'alert-circle',
};

// Geometry from Figma without a token.
const ICON_SIZE = 20;
const DISMISS_SIZE = 24;
// Grows the 24px close button to a 44px touch target.
const DISMISS_HIT_SLOP = (44 - DISMISS_SIZE) / 2;
// Code-only: Figma has no pressed state for the close button.
const DISMISS_PRESSED_OPACITY = 0.6;

function getColors(c: Tokens['colors'], intent: HintBannerIntent) {
  switch (intent) {
    case 'info':
      return { background: c.background.surface2, border: c.border.subtle, icon: c.feedback.neutral };
    case 'accent':
      return { background: c.accent.subtle, border: c.accent.default, icon: c.accent.default };
    case 'success':
      return { background: c.feedback.successSubtle, border: c.feedback.success, icon: c.feedback.success };
    case 'warning':
      return { background: c.feedback.warningSubtle, border: c.feedback.warning, icon: c.feedback.warning };
    case 'danger':
      return { background: c.feedback.dangerSubtle, border: c.feedback.danger, icon: c.feedback.danger };
  }
}

export function HintBanner({
  message,
  intent = 'info',
  icon,
  onDismiss,
  dismissLabel = 'Fechar aviso',
  testID,
  style,
}: HintBannerProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const { focused, onFocus, onBlur } = useKeyboardFocus();
  const c = getColors(colors, intent);
  const urgent = intent === 'warning' || intent === 'danger';

  return (
    <View
      testID={testID}
      role={urgent ? 'alert' : 'status'}
      accessibilityLiveRegion={urgent ? 'assertive' : 'polite'}
      style={[
        styles.root,
        {
          gap: spacing[12],
          paddingHorizontal: spacing[16] - BORDER_WIDTH,
          paddingVertical: spacing[12] - BORDER_WIDTH,
          borderRadius: radius[12],
          backgroundColor: c.background,
          borderColor: c.border,
        },
        style,
      ]}
    >
      <Icon name={icon ?? DEFAULT_ICON[intent]} size={ICON_SIZE} color={c.icon} />
      <Text style={[styles.message, typography.body.sm, { color: colors.text.primary }]}>{message}</Text>
      {onDismiss ? (
        <Pressable
          role="button"
          accessibilityLabel={dismissLabel}
          onPress={onDismiss}
          onFocus={onFocus}
          onBlur={onBlur}
          hitSlop={DISMISS_HIT_SLOP}
          style={({ pressed }) => [styles.dismiss, { opacity: pressed ? DISMISS_PRESSED_OPACITY : 1 }]}
        >
          <Icon name="close" size={ICON_SIZE} color={colors.text.secondary} />
          <FocusRing visible={focused} controlBorderWidth={0} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: BORDER_WIDTH,
  },
  message: {
    flex: 1,
  },
  dismiss: {
    width: DISMISS_SIZE,
    height: DISMISS_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
