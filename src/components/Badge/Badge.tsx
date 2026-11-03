import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, type IconName } from '@/components/Icon';
import { BORDER_WIDTH } from '@/components/shared';
import { useTheme, type Tokens } from '@/theme';

// Figma: BioFlow › Badges (component set 97:102). Informational only: it is not pressable.
// Figma "◇ Color" → color, "☰ Style" → variant (same name as in Button), "↕ Size" → size,
// "🡠/🡢 Icon" (off by default) → leadingIcon / trailingIcon.

export type BadgeColor = 'accent' | 'danger' | 'success' | 'warning' | 'neutral';
export type BadgeVariant = 'strong' | 'fill' | 'border';
export type BadgeSize = 'small' | 'medium';

export type BadgeProps = {
  label: string;
  /** Figma "Color" (by function). */
  color?: BadgeColor;
  /** Figma "Style": strong = solid fill, fill = subtle fill, border = outline. */
  variant?: BadgeVariant;
  /** Figma "Size": both are 28px tall; small has tighter sides and smaller text. */
  size?: BadgeSize;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
  testID?: string;
  /** Outer positioning only (margins, alignSelf). */
  style?: StyleProp<ViewStyle>;
};

// Icon slot size from Figma.
const ICON_SIZE = 20;

function getColors(c: Tokens['colors'], color: BadgeColor, variant: BadgeVariant) {
  const solid = {
    accent: c.accent.default,
    danger: c.feedback.danger,
    success: c.feedback.success,
    warning: c.feedback.warning,
    neutral: c.feedback.neutral,
  }[color];
  const subtle = {
    accent: c.accent.subtle,
    danger: c.feedback.dangerSubtle,
    success: c.feedback.successSubtle,
    warning: c.feedback.warningSubtle,
    neutral: c.background.surface2,
  }[color];
  const content = color === 'neutral' ? c.text.secondary : solid;

  switch (variant) {
    case 'strong':
      return { background: solid, border: 'transparent', content: c.text.onAccent };
    case 'fill':
      return { background: subtle, border: 'transparent', content };
    case 'border':
      return {
        background: c.background.surface1,
        border: color === 'neutral' ? c.border.default : solid,
        content,
      };
  }
}

export function Badge({
  label,
  color = 'neutral',
  variant = 'strong',
  size = 'medium',
  leadingIcon,
  trailingIcon,
  testID,
  style,
}: BadgeProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const c = getColors(colors, color, variant);
  const sidePadding = size === 'small' ? spacing[2] : spacing[8];

  return (
    <View
      testID={testID}
      style={[
        styles.badge,
        {
          // Every style gets a 1px border (transparent when not "border") so all share one box.
          paddingHorizontal: sidePadding - BORDER_WIDTH,
          paddingVertical: spacing[4] - BORDER_WIDTH,
          borderRadius: radius[6],
          backgroundColor: c.background,
          borderColor: c.border,
        },
        style,
      ]}
    >
      {leadingIcon ? <Icon name={leadingIcon} size={ICON_SIZE} color={c.content} /> : null}
      <View style={[styles.textSlot, { height: spacing[20], paddingHorizontal: spacing[4] }]}>
        <Text
          numberOfLines={1}
          style={[size === 'small' ? typography.label.sm : typography.label.md, { color: c.content }]}
        >
          {label}
        </Text>
      </View>
      {trailingIcon ? <Icon name={trailingIcon} size={ICON_SIZE} color={c.content} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: BORDER_WIDTH,
  },
  textSlot: {
    justifyContent: 'center',
  },
});
