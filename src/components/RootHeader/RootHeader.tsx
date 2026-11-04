import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { NotificationBell } from '@/components/NotificationBell';
import { useTheme } from '@/theme';

// Figma: BioFlow › Header › "Root Header" (component 467:1076).
// Top bar of root screens reached from the Nav Bar (Home, Progresso, Perfil):
// no back button, left-aligned title (Heading/sm) and the shared Notification Bell.

export type RootHeaderProps = {
  title: string;
  onNotificationsPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

export function RootHeader({ title, onNotificationsPress, style }: RootHeaderProps) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View
      style={[
        styles.header,
        { paddingHorizontal: spacing[16], paddingVertical: spacing[12], gap: spacing[12] },
        style,
      ]}
    >
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        style={[typography.heading.sm, styles.title, { color: colors.text.primary }]}
      >
        {title}
      </Text>
      <NotificationBell onPress={onNotificationsPress} />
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
  },
});
