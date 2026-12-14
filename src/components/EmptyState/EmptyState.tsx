import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, type IconName } from '@/components/Icon';
import { useTheme } from '@/theme';

// Figma: the empty block of "Treinador · Biblioteca (vazia)" (751:2030, a frame, not a component).
// 76px circle in accent/subtle with a 34px accent icon, title Heading/sm, message Body/sm,
// centered, 12 apart, padding 48 / 24.

export type EmptyStateProps = {
  title: string;
  message?: string;
  icon?: IconName;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

// Geometry from Figma without a token.
const CIRCLE_SIZE = 76;
const ICON_SIZE = 34;

export function EmptyState({ title, message, icon = 'dumbbell', testID, style }: EmptyStateProps) {
  const { colors, spacing, radius, typography } = useTheme();

  return (
    <View
      testID={testID}
      style={[styles.root, { gap: spacing[12], paddingVertical: spacing[48], paddingHorizontal: spacing[24] }, style]}
    >
      <View style={[styles.circle, { borderRadius: radius.full, backgroundColor: colors.accent.subtle }]}>
        <Icon name={icon} size={ICON_SIZE} color={colors.accent.default} />
      </View>
      <Text role="heading" style={[typography.heading.sm, styles.center, { color: colors.text.primary }]}>
        {title}
      </Text>
      {message ? (
        <Text style={[typography.body.sm, styles.center, { color: colors.text.secondary }]}>{message}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    textAlign: 'center',
  },
});
