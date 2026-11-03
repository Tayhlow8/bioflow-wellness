import {
  Pressable,
  type GestureResponderEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Icon, type IconName } from '@/components/Icon';
import {
  DISABLED_OPACITY,
  FocusRing,
  getSurfaceColors,
  surfaceStyles,
  useKeyboardFocus,
  type SurfaceVariant,
} from '@/components/shared';
import { useTheme, type Tokens } from '@/theme';

// Figma: BioFlow › Icon Button (component set 74:182).
// Figma "Style" → variant, "Size" → size, "Icon" (instance swap) → icon, State=Disabled → disabled.
// Pressed and Focus come from the Pressable at runtime. Hover is not implemented (mobile).

export type IconButtonVariant = SurfaceVariant;
export type IconButtonSize = 'large' | 'medium' | 'small';

export type IconButtonProps = {
  /** Icon from the DS icon set (Figma "Icon" swap). */
  icon: IconName;
  /** Required: an icon-only button needs a spoken label (e.g. "Adicionar"). */
  accessibilityLabel: string;
  onPress?: (event: GestureResponderEvent) => void;
  /** Figma "Style". */
  variant?: IconButtonVariant;
  /** Figma "Size": 56 / 44 / 36 circle. */
  size?: IconButtonSize;
  /** Figma State=Disabled. */
  disabled?: boolean;
  accessibilityHint?: string;
  testID?: string;
  /** Outer positioning only (margins, alignSelf). */
  style?: StyleProp<ViewStyle>;
};

// Icon slot sizes from Figma (icons are drawn on a 24px grid and scaled into the slot).
const ICON_SIZE: Record<IconButtonSize, number> = { large: 20, medium: 18, small: 14 };

function getBox(tokens: Tokens, size: IconButtonSize) {
  const { spacing } = tokens;
  switch (size) {
    case 'large':
      return { box: spacing[56], hitSlop: 0 };
    case 'medium':
      return { box: spacing[44], hitSlop: 0 };
    case 'small':
      // 36 + 4 on each side = 44 minimum touch target.
      return { box: spacing[36], hitSlop: spacing[4] };
  }
}

function getIconColor(colors: Tokens['colors'], variant: IconButtonVariant, disabled: boolean) {
  if (disabled) return colors.text.disabled;
  return variant === 'primary' ? colors.text.onAccent : colors.text.primary;
}

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = 'primary',
  size = 'large',
  disabled = false,
  accessibilityHint,
  testID,
  style,
}: IconButtonProps) {
  const tokens = useTheme();
  const { colors, radius } = tokens;
  const { focused, onFocus, onBlur } = useKeyboardFocus();
  const { box, hitSlop } = getBox(tokens, size);

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onFocus={onFocus}
      onBlur={onBlur}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      testID={testID}
      style={({ pressed }) => {
        const c = getSurfaceColors(colors, variant, { pressed: pressed && !disabled, focused });
        return [
          surfaceStyles.base,
          {
            width: box,
            height: box,
            borderRadius: radius.full,
            backgroundColor: c.background,
            borderColor: c.border,
            opacity: disabled ? DISABLED_OPACITY[variant] : 1,
          },
          style,
        ];
      }}
    >
      <FocusRing visible={focused && !disabled} />
      <Icon name={icon} size={ICON_SIZE[size]} color={getIconColor(colors, variant, disabled)} />
    </Pressable>
  );
}
