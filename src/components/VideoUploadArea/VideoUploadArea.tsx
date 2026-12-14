import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon } from '@/components/Icon';
import { FOCUS_RING_GAP, FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › VideoUploadArea (component 868:2475, page Screens). Used in Novo Exercício.
// "Título" / "Detalhe" → title / detail. surface-2, dashed border/default 1.5, radius 12,
// padding 24 / 16, video icon 28 in accent, 8 to the texts, Title/md + Body/sm 2 apart, centered.
// The tap opens the video options (record / gallery). React Native has no dash length setting,
// so the dashes follow the platform default instead of Figma's 6 / 4.
// Pressed (code-only): surface-3 with an accent dashed border. Keyboard focus: the focus ring.

export type VideoUploadAreaProps = {
  title?: string;
  detail?: string;
  onPress: () => void;
  testID?: string;
  /** Outer positioning only. The area fills the width of its parent. */
  style?: StyleProp<ViewStyle>;
};

// Geometry from Figma without a token.
const DASHED_BORDER_WIDTH = 1.5;
const ICON_SIZE = 28;

export function VideoUploadArea({
  title = 'Adicionar vídeo',
  detail = 'Grave ou escolha da galeria. Dá para fazer depois.',
  onPress,
  testID,
  style,
}: VideoUploadAreaProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const { focused, onFocus, onBlur } = useKeyboardFocus();
  const [pressing, setPressing] = useState(false);

  return (
    <Pressable
      testID={testID}
      role="button"
      accessibilityLabel={`${title}. ${detail}`}
      accessibilityHint="Abre as opções de vídeo"
      onPress={onPress}
      onPressIn={() => setPressing(true)}
      onPressOut={() => setPressing(false)}
      onFocus={onFocus}
      onBlur={onBlur}
      style={[
        styles.root,
        {
          gap: spacing[8],
          paddingVertical: spacing[24] - DASHED_BORDER_WIDTH,
          paddingHorizontal: spacing[16] - DASHED_BORDER_WIDTH,
          borderRadius: radius[12],
          backgroundColor: pressing ? colors.background.surface3 : colors.background.surface2,
          borderColor: pressing ? colors.accent.default : colors.border.default,
        },
        style,
      ]}
    >
      <Icon name="video" size={ICON_SIZE} color={colors.accent.default} />
      <View style={[styles.texts, { gap: spacing[2] }]}>
        <Text style={[typography.title.md, styles.center, { color: colors.text.primary }]}>{title}</Text>
        <Text style={[typography.body.sm, styles.center, { color: colors.text.secondary }]}>{detail}</Text>
      </View>
      <FocusRing
        visible={focused}
        controlBorderWidth={DASHED_BORDER_WIDTH}
        borderRadius={radius[12] + DASHED_BORDER_WIDTH + FOCUS_RING_GAP + 2}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    alignItems: 'center',
    borderWidth: DASHED_BORDER_WIDTH,
    borderStyle: 'dashed',
  },
  texts: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  center: {
    textAlign: 'center',
  },
});
