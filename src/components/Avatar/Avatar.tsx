import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image, type ImageProps } from 'expo-image';
import { BORDER_WIDTH } from '@/components/shared';
import { useTheme, type Tokens } from '@/theme';

// Figma: BioFlow › Avatars › "Avatar" (component set 490:1125).
// Figma "Size" → size (16 / 24 / 32 / 40); "Tipo" comes from the data:
// with a photo it is "Foto", without one it shows the initials ("Iniciais").

export type AvatarSize = 'xsmall' | 'small' | 'medium' | 'large';

export type AvatarProps = {
  /** Person's name: source of the initials and of the accessible label. */
  name: string;
  /** Profile photo. Without it the avatar shows the initials. */
  photo?: ImageProps['source'];
  /** Figma "Size". */
  size?: AvatarSize;
  /** Outer positioning only. */
  style?: StyleProp<ViewStyle>;
};

function getSize(tokens: Tokens, size: AvatarSize) {
  const { spacing, typography } = tokens;
  switch (size) {
    case 'xsmall':
      return { box: spacing[16], text: typography.label.sm };
    case 'small':
      return { box: spacing[24], text: typography.label.xs };
    case 'medium':
      return { box: spacing[32], text: typography.label.sm };
    case 'large':
      return { box: spacing[40], text: typography.label.md };
  }
}

/** "Marina Souza" → "MS"; "Marina" → "M". */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const first = words[0].charAt(0);
  const last = words.length > 1 ? words[words.length - 1].charAt(0) : '';
  return (first + last).toUpperCase();
}

export function Avatar({ name, photo, size = 'xsmall', style }: AvatarProps) {
  const tokens = useTheme();
  const { colors, radius } = tokens;
  const { box, text } = getSize(tokens, size);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={name}
      style={[
        styles.avatar,
        {
          width: box,
          height: box,
          borderRadius: radius.full,
          backgroundColor: photo ? colors.background.surface1 : colors.background.surface2,
          // Clip the photo to the circle; initials may touch the edge (XSmall), as in Figma.
          overflow: photo ? 'hidden' : 'visible',
        },
        style,
      ]}
    >
      {photo ? (
        <Image source={photo} style={styles.fill} contentFit="cover" />
      ) : (
        // Initials never scale with the system font size: they must fit the circle.
        <Text allowFontScaling={false} style={[text, { color: colors.text.primary }]}>
          {getInitials(name)}
        </Text>
      )}
      {/* 1px border/subtle drawn on top, like the Figma stroke over the photo. */}
      <View style={[styles.fill, styles.ring, { borderRadius: radius.full, borderColor: colors.border.subtle }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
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
});
