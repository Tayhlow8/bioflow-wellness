import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon } from '@/components/Icon';
import { BORDER_WIDTH, FOCUS_RING_GAP, FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › TemplateCard (component set 852:2248, page Screens). "Começar de um modelo" in Novo Treino.
// Figma "Tipo" → kind ("Modelo" = template, "Criar do zero" = blank), "Estado" → selected,
// "Título" / "Detalhe" → title / detail.

export type TemplateCardKind = 'template' | 'blank';

export type TemplateCardProps = {
  title: string;
  /** Second line: "6 exercícios" for a template, "Comece em branco" for blank. */
  detail: string;
  /** "blank" = Criar do zero: canvas background, border/default and the plus icon. */
  kind?: TemplateCardKind;
  /** Single choice inside a radiogroup: selected shows the accent border. */
  selected?: boolean;
  onPress: () => void;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

// Geometry from Figma without a token.
const CARD_WIDTH = 150;
const ICON_BOX = 36;
const ICON_SIZE = 20;

export function TemplateCard({
  title,
  detail,
  kind = 'template',
  selected = false,
  onPress,
  testID,
  style,
}: TemplateCardProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const { focused, onFocus, onBlur } = useKeyboardFocus();
  const blank = kind === 'blank';
  const restBorder = blank ? colors.border.default : colors.border.subtle;
  const restBackground = blank ? colors.background.canvas : colors.background.surface2;

  return (
    <Pressable
      testID={testID}
      role="radio"
      aria-checked={selected}
      accessibilityLabel={`${title}. ${detail}`}
      onPress={onPress}
      onFocus={onFocus}
      onBlur={onBlur}
      style={({ pressed }) => [
        styles.root,
        {
          gap: spacing[8],
          padding: spacing[12] - BORDER_WIDTH,
          borderRadius: radius[12],
          // Code-only pressed state, like Pillar Card: surface-3 with an accent-subtle border.
          backgroundColor: pressed ? colors.background.surface3 : restBackground,
          borderColor: selected ? colors.accent.default : pressed ? colors.accent.subtle : restBorder,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.iconBox,
          {
            borderRadius: radius[8],
            backgroundColor: blank ? colors.background.surface2 : colors.accent.subtle,
          },
        ]}
      >
        <Icon name={blank ? 'plus' : 'dumbbell'} size={ICON_SIZE} color={colors.accent.default} />
      </View>
      <Text numberOfLines={1} style={[typography.title.md, { color: colors.text.primary }]}>
        {title}
      </Text>
      <Text numberOfLines={1} style={[typography.body.sm, { color: colors.text.secondary }]}>
        {detail}
      </Text>
      <FocusRing visible={focused} borderRadius={radius[12] + FOCUS_RING_GAP + 2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    width: CARD_WIDTH,
    borderWidth: BORDER_WIDTH,
  },
  iconBox: {
    width: ICON_BOX,
    height: ICON_BOX,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
