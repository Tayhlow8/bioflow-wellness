import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon } from '@/components/Icon';
import { FOCUS_RING_GAP, FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › VideoUploadArea (component set 881:2889, page Screens). Used in Novo Exercício and
// Editar exercício. "Título" / "Detalhe" → title / detail. surface-2, radius 12, padding 24 / 16,
// icon 28 in accent, 8 to the texts, Title/md + Body/sm 2 apart, centered.
// Figma "Estado": Vazio = dashed border/default 1.5 + video icon · Com vídeo (`hasVideo`) = solid
// border/subtle 1 + check icon, "Vídeo gravado" / "Toque para regravar ou trocar.".
// The tap opens the video options (record / gallery). React Native has no dash length setting,
// so the dashes follow the platform default instead of Figma's 6 / 4.
// Pressed (code-only): surface-3 with an accent dashed border. Keyboard focus: the focus ring.

export type VideoUploadAreaProps = {
  /** Figma "Estado=Com vídeo": the exercise already has a video. */
  hasVideo?: boolean;
  title?: string;
  detail?: string;
  onPress: () => void;
  testID?: string;
  /** Outer positioning only. The area fills the width of its parent. */
  style?: StyleProp<ViewStyle>;
};

// Geometry from Figma without a token.
const DASHED_BORDER_WIDTH = 1.5;
const SOLID_BORDER_WIDTH = 1;
const ICON_SIZE = 28;

export function VideoUploadArea({
  hasVideo = false,
  title = hasVideo ? 'Vídeo gravado' : 'Adicionar vídeo',
  detail = hasVideo ? 'Toque para regravar ou trocar.' : 'Grave ou escolha da galeria. Dá para fazer depois.',
  onPress,
  testID,
  style,
}: VideoUploadAreaProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const { focused, onFocus, onBlur } = useKeyboardFocus();
  const [pressing, setPressing] = useState(false);
  const borderWidth = hasVideo ? SOLID_BORDER_WIDTH : DASHED_BORDER_WIDTH;
  const idleBorder = hasVideo ? colors.border.subtle : colors.border.default;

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
          paddingVertical: spacing[24] - borderWidth,
          paddingHorizontal: spacing[16] - borderWidth,
          borderRadius: radius[12],
          borderWidth,
          borderStyle: hasVideo ? 'solid' : 'dashed',
          backgroundColor: pressing ? colors.background.surface3 : colors.background.surface2,
          borderColor: pressing ? colors.accent.default : idleBorder,
        },
        style,
      ]}
    >
      <Icon name={hasVideo ? 'check' : 'video'} size={ICON_SIZE} color={colors.accent.default} />
      <View style={[styles.texts, { gap: spacing[2] }]}>
        <Text style={[typography.title.md, styles.center, { color: colors.text.primary }]}>{title}</Text>
        <Text style={[typography.body.sm, styles.center, { color: colors.text.secondary }]}>{detail}</Text>
      </View>
      <FocusRing
        visible={focused}
        controlBorderWidth={borderWidth}
        borderRadius={radius[12] + borderWidth + FOCUS_RING_GAP + 2}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  texts: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  center: {
    textAlign: 'center',
  },
});
