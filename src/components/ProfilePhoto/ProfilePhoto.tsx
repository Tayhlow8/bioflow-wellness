import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image, type ImageProps } from 'expo-image';
import { getInitials } from '@/components/Avatar';
import { EditBadge } from '@/components/EditBadge';
import { BORDER_WIDTH, FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme, type Tokens } from '@/theme';

// Figma: BioFlow › Avatars › "Profile Photo" (component set 810:30).
// Figma "Size" → size (96 / 120); "Tipo" comes from the data, like Avatar:
// with a photo it is "Foto", without one it shows the initials ("Iniciais").
// With onPress the whole photo is the button (change photo) and the Edit Badge (Large) shows.

export type ProfilePhotoSize = 'medium' | 'large';

export type ProfilePhotoProps = {
  /** Person's name: source of the initials and of the accessible label. */
  name: string;
  /** Profile photo. Without it the circle shows the initials. */
  photo?: ImageProps['source'];
  /** Figma "Size": medium (96, Perfil) or large (120, Onboarding · Foto). */
  size?: ProfilePhotoSize;
  /** Makes the photo a button and shows the Edit Badge. */
  onPress?: () => void;
  /** Label of the button. Defaults to "Alterar foto" ("Adicionar foto" without a photo). */
  accessibilityLabel?: string;
  /** Outer positioning only. */
  style?: StyleProp<ViewStyle>;
};

// Geometry from Figma without a token.
const BOX = { medium: 96, large: 120 } as const;
// Edit Badge (28px) centered on the circle at 45°, bottom-right, inside the photo's box.
const BADGE_OFFSET = { medium: 68, large: 88 } as const;

function getInitialsStyle({ typography }: Tokens, size: ProfilePhotoSize) {
  return size === 'medium' ? typography.heading.xl : typography.display.lg;
}

export function ProfilePhoto({
  name,
  photo,
  size = 'medium',
  onPress,
  accessibilityLabel,
  style,
}: ProfilePhotoProps) {
  const tokens = useTheme();
  const { colors, radius } = tokens;
  const { focused, onFocus, onBlur } = useKeyboardFocus();
  const box = BOX[size];

  const circle = (
    <View
      style={[
        styles.circle,
        {
          width: box,
          height: box,
          borderRadius: radius.full,
          backgroundColor: photo ? colors.background.surface1 : colors.background.surface2,
        },
      ]}
    >
      {photo ? (
        <Image source={photo} style={styles.fill} contentFit="cover" />
      ) : (
        // Initials never scale with the system font size: they must fit the circle.
        <Text allowFontScaling={false} style={[getInitialsStyle(tokens, size), { color: colors.text.primary }]}>
          {getInitials(name)}
        </Text>
      )}
      {/* 1px border/subtle drawn on top, like the Figma stroke over the photo. */}
      <View style={[styles.fill, styles.ring, { borderRadius: radius.full, borderColor: colors.border.subtle }]} />
    </View>
  );

  if (!onPress) {
    return (
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={name}
        style={[{ width: box, height: box }, style]}
      >
        {circle}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      onFocus={onFocus}
      onBlur={onBlur}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (photo ? 'Alterar foto' : 'Adicionar foto')}
      style={[styles.pressable, { width: box, height: box }, style]}
    >
      <FocusRing visible={focused} controlBorderWidth={0} borderRadius={radius.full} />
      {circle}
      <EditBadge
        size="large"
        style={[styles.badge, { left: BADGE_OFFSET[size], top: BADGE_OFFSET[size] }]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  ring: {
    borderWidth: BORDER_WIDTH,
    pointerEvents: 'none',
  },
  pressable: {
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  badge: {
    position: 'absolute',
  },
});
