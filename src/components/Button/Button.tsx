import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Image, type ImageProps } from 'expo-image';
import { Icon, type IconName } from '@/components/Icon';
import {
  BORDER_WIDTH,
  DISABLED_OPACITY,
  FocusRing,
  getSurfaceColors,
  surfaceStyles,
  useKeyboardFocus,
  type SurfaceVariant,
} from '@/components/shared';
import { useTheme, type Tokens } from '@/theme';

// Figma: BioFlow › Buttons › "Button" (component set 66:48).
// Figma "Style" → variant, "Size" → size, "State" → disabled / loading props,
// "❖ Icon Leading" + "🡠 Icon Leading" → icon.
// Pressed and Focus come from the Pressable at runtime, never from props.
// Hover is intentionally not implemented: mobile has no hover (see .cursor/rules/10-design-tokens.mdc).

export type ButtonVariant = SurfaceVariant;
export type ButtonSize = 'large' | 'medium' | 'small';

export type ButtonProps = {
  /** Button text in sentence case ("Iniciar treino"). Shown as written: no uppercase transform. */
  label: string;
  /** Optional icon before the label, in the label color (Figma "Icon Leading"). Write the label without "+": use icon="plus". */
  icon?: IconName;
  onPress?: (event: GestureResponderEvent) => void;
  /** Figma "Style". */
  variant?: ButtonVariant;
  /** Figma "Size". */
  size?: ButtonSize;
  /** Figma State=Disabled. */
  disabled?: boolean;
  /** Figma State=Loading: shows the spinner, keeps the width and blocks presses. */
  loading?: boolean;
  /** Full-width CTA: stretches up to the 4-column mobile grid (344). Default is hug. */
  fullWidth?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
  /** Outer positioning only (margins, alignSelf). Appearance comes from variant/size. */
  style?: StyleProp<ViewStyle>;
};

const SPINNER_DURATION_MS = 800;

type SpinnerSource = ImageProps['source'];

// Spinner SVGs exported from the Figma Loading variants (sizes are the SVG root sizes).
const SPINNER: Record<ButtonVariant, Record<ButtonSize, SpinnerSource>> = {
  primary: {
    large: require('./assets/spinner-primary-lg.svg'),
    medium: require('./assets/spinner-primary-md.svg'),
    small: require('./assets/spinner-primary-sm.svg'),
  },
  secondary: {
    large: require('./assets/spinner-secondary-lg.svg'),
    medium: require('./assets/spinner-secondary-md.svg'),
    small: require('./assets/spinner-secondary-sm.svg'),
  },
  ghost: {
    large: require('./assets/spinner-ghost-lg.svg'),
    medium: require('./assets/spinner-ghost-md.svg'),
    small: require('./assets/spinner-ghost-sm.svg'),
  },
};
const SPINNER_SIZE: Record<ButtonSize, number> = { large: 20, medium: 18, small: 14 };
const ICON_SIZE: Record<ButtonSize, number> = { large: 20, medium: 18, small: 16 };

function getSizeStyle(tokens: Tokens, size: ButtonSize) {
  const { spacing, typography } = tokens;
  switch (size) {
    case 'large':
      return { paddingH: spacing[28], paddingV: spacing[16], text: typography.button.lg, hitSlop: 0 };
    case 'medium':
      return { paddingH: spacing[24], paddingV: spacing[12], text: typography.button.md, hitSlop: spacing[4] };
    case 'small':
      return { paddingH: spacing[20], paddingV: spacing[8], text: typography.button.sm, hitSlop: spacing[8] };
  }
}

function getLabelColor(colors: Tokens['colors'], variant: ButtonVariant, disabled: boolean) {
  switch (variant) {
    case 'primary':
      return disabled ? colors.text.disabled : colors.text.onAccent;
    case 'secondary':
      return disabled ? colors.text.secondary : colors.text.primary;
    case 'ghost':
      return disabled ? colors.text.secondary : colors.accent.default;
  }
}

export function Button({
  label,
  icon,
  onPress,
  variant = 'primary',
  size = 'large',
  disabled = false,
  loading = false,
  fullWidth = false,
  accessibilityLabel,
  accessibilityHint,
  testID,
  style,
}: ButtonProps) {
  const tokens = useTheme();
  const { colors, radius, grid, spacing } = tokens;
  const { focused, onFocus, onBlur } = useKeyboardFocus();

  const sizeStyle = getSizeStyle(tokens, size);
  const inactive = disabled || loading;
  const labelColor = getLabelColor(colors, variant, disabled);
  const fullWidthMax =
    grid.mobile.columns * grid.mobile.columnWidth + (grid.mobile.columns - 1) * grid.mobile.gutter;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      onFocus={onFocus}
      onBlur={onBlur}
      hitSlop={sizeStyle.hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      testID={testID}
      style={({ pressed }) => {
        const c = getSurfaceColors(colors, variant, { pressed: pressed && !inactive, focused });
        return [
          surfaceStyles.base,
          {
            borderRadius: radius.full,
            paddingHorizontal: sizeStyle.paddingH - BORDER_WIDTH,
            paddingVertical: sizeStyle.paddingV - BORDER_WIDTH,
            gap: spacing[12],
            backgroundColor: c.background,
            borderColor: c.border,
            opacity: disabled ? DISABLED_OPACITY[variant] : 1,
          },
          // Full width up to the 4-column grid (344), centered when the container is wider.
          fullWidth ? { width: '100%', maxWidth: fullWidthMax, alignSelf: 'center' } : styles.hug,
          style,
        ];
      }}
    >
      <FocusRing visible={focused && !inactive} />
      {icon ? (
        <View style={loading && styles.hidden}>
          <Icon name={icon} size={ICON_SIZE[size]} color={labelColor} />
        </View>
      ) : null}
      <Text
        numberOfLines={1}
        style={[
          sizeStyle.text,
          { color: labelColor },
          loading && styles.hidden,
        ]}
      >
        {label}
      </Text>
      {loading ? (
        <View style={styles.spinnerSlot}>
          <Spinner source={SPINNER[variant][size]} size={SPINNER_SIZE[size]} />
        </View>
      ) : null}
    </Pressable>
  );
}

function Spinner({ source, size }: { source: SpinnerSource; size: number }) {
  const [rotation] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: SPINNER_DURATION_MS,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [rotation]);

  const rotate = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View style={{ width: size, height: size, transform: [{ rotate }] }}>
      <Image source={source} style={{ width: size, height: size }} contentFit="contain" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  hug: {
    alignSelf: 'flex-start',
  },
  hidden: {
    opacity: 0,
  },
  spinnerSlot: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
});
