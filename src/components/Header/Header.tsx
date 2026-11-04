import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, type IconName } from '@/components/Icon';
import { FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › Header › "Header" (component 108:219).
// Task-flow header: back (chevron-left, accent) · centered title (Heading/sm) · optional action.
// "Show Back Icon" → onBack, "Show Action Icon" + "Action Icon" → action.
// Root screens (reached from the Nav Bar) use RootHeader instead — never both.

export type HeaderAction = {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
};

export type HeaderProps = {
  title: string;
  /** Shows the back button. */
  onBack?: () => void;
  /** Optional right-side action (e.g. more-horizontal for a menu). */
  action?: HeaderAction;
  style?: StyleProp<ViewStyle>;
};

const ICON_SIZE = 24;

function HeaderIconButton({
  icon,
  color,
  accessibilityLabel,
  onPress,
}: {
  icon: IconName;
  color: string;
  accessibilityLabel: string;
  onPress: () => void;
}) {
  const { spacing } = useTheme();
  const { focused, onFocus, onBlur } = useKeyboardFocus();
  return (
    <Pressable
      onPress={onPress}
      onFocus={onFocus}
      onBlur={onBlur}
      // 24 + 10 on each side = 44 minimum touch target.
      hitSlop={(spacing[44] - ICON_SIZE) / 2}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={styles.iconButton}
    >
      <FocusRing visible={focused} controlBorderWidth={0} />
      <Icon name={icon} size={ICON_SIZE} color={color} />
    </Pressable>
  );
}

export function Header({ title, onBack, action, style }: HeaderProps) {
  const { colors, spacing, typography } = useTheme();
  // Keep the title centered: when only one side has an icon, the other side keeps an empty 24px slot.
  const hasSlots = Boolean(onBack || action);

  return (
    <View
      style={[
        styles.header,
        { paddingHorizontal: spacing[16], paddingVertical: spacing[12], gap: spacing[12] },
        style,
      ]}
    >
      {onBack ? (
        <HeaderIconButton
          icon="chevron-left"
          color={colors.accent.default}
          accessibilityLabel="Voltar"
          onPress={onBack}
        />
      ) : hasSlots ? (
        <View style={styles.slot} />
      ) : null}

      <Text
        accessibilityRole="header"
        numberOfLines={1}
        style={[typography.heading.sm, styles.title, { color: colors.text.primary }]}
      >
        {title}
      </Text>

      {action ? (
        <HeaderIconButton
          icon={action.icon}
          color={colors.text.secondary}
          accessibilityLabel={action.accessibilityLabel}
          onPress={action.onPress}
        />
      ) : hasSlots ? (
        <View style={styles.slot} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
  slot: {
    width: ICON_SIZE,
    height: ICON_SIZE,
  },
  iconButton: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});
