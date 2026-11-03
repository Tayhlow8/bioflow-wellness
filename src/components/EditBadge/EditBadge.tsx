import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '@/theme';

// Figma: BioFlow › Avatars › "Edit Badge" (component 495:147).
// 14px circle on surface-2 with the pencil drawn in accent. Not pressable on its own:
// the photo it sits on receives the tap.

// Geometry and asset straight from Figma (the pencil is exported as-is, 8px, accent stroke).
const BADGE_SIZE = 14;
const PENCIL_SIZE = 8;
const pencil = require('./assets/edit.svg');

export type EditBadgeProps = {
  /** Outer positioning only (e.g. absolute placement over a photo). */
  style?: StyleProp<ViewStyle>;
};

export function EditBadge({ style }: EditBadgeProps) {
  const { colors, radius } = useTheme();
  return (
    <View
      style={[
        styles.badge,
        { borderRadius: radius.full, backgroundColor: colors.background.surface2 },
        style,
      ]}
    >
      <Image source={pencil} style={styles.pencil} contentFit="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pencil: {
    width: PENCIL_SIZE,
    height: PENCIL_SIZE,
  },
});
