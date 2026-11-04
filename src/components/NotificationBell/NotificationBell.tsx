import { Pressable, StyleSheet, type GestureResponderEvent, type StyleProp, type ViewStyle } from 'react-native';
import { Icon } from '@/components/Icon';
import { FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › Header › "Notification Bell" (component 461:1051).
// Shared entry to the notification center (trainer and client). 40×40 circle on surface-2,
// bell icon in accent. Figma has no Pressed state: pressed uses surface-3, the same step
// the DS uses for Secondary buttons.

export type NotificationBellProps = {
  onPress?: (event: GestureResponderEvent) => void;
  /** Defaults to "Notificações". */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const ICON_SIZE = 24;

export function NotificationBell({
  onPress,
  accessibilityLabel = 'Notificações',
  style,
}: NotificationBellProps) {
  const { colors, spacing, radius } = useTheme();
  const { focused, onFocus, onBlur } = useKeyboardFocus();

  return (
    <Pressable
      onPress={onPress}
      onFocus={onFocus}
      onBlur={onBlur}
      hitSlop={spacing[4]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.bell,
        {
          width: spacing[40],
          height: spacing[40],
          borderRadius: radius.full,
          backgroundColor: pressed ? colors.background.surface3 : colors.background.surface2,
        },
        style,
      ]}
    >
      <FocusRing visible={focused} controlBorderWidth={0} />
      <Icon name="bell" size={ICON_SIZE} color={colors.accent.default} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bell: {
    alignItems: 'center',
    justifyContent: 'center',
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});
