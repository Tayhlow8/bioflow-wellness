import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '@/theme';

// Figma: BioFlow › Avatars › "Edit Badge" (component set 810:7).
// Figma "Size" → size. Small (14px, pencil 8) sits on the Avatar; Large (28px, pencil 14)
// sits on the Profile Photo, with a 2px canvas-colored ring that separates it from the photo.
// Not pressable on its own: the photo it sits on receives the tap.

export type EditBadgeSize = 'small' | 'large';

// Geometry and asset straight from Figma (the pencil is the 8px export, scaled for Large).
const SIZES = {
  small: { badge: 14, pencil: 8, ring: 0 },
  large: { badge: 28, pencil: 14, ring: 2 },
} as const;
const pencil = require('./assets/edit.svg');

export type EditBadgeProps = {
  /** Figma "Size". */
  size?: EditBadgeSize;
  /** Outer positioning only (e.g. absolute placement over a photo). */
  style?: StyleProp<ViewStyle>;
};

export function EditBadge({ size = 'small', style }: EditBadgeProps) {
  const { colors, radius } = useTheme();
  const geometry = SIZES[size];
  return (
    <View
      style={[
        styles.badge,
        {
          width: geometry.badge,
          height: geometry.badge,
          borderRadius: radius.full,
          backgroundColor: colors.background.surface2,
          borderWidth: geometry.ring,
          borderColor: colors.background.canvas,
        },
        style,
      ]}
    >
      <Image
        source={pencil}
        style={{ width: geometry.pencil, height: geometry.pencil }}
        contentFit="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
