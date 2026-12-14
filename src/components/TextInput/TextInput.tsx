import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput as RNTextInput,
  View,
  type StyleProp,
  type TextInputProps as RNTextInputProps,
  type ViewStyle,
} from 'react-native';
import { Icon, type IconName } from '@/components/Icon';
import { FOCUS_RING_GAP, FocusRing } from '@/components/shared';
import { useTheme, type Tokens } from '@/theme';

// Figma: BioFlow › Text Input (component set 97:1143).
// Figma "↕ Size" → size; "◇ State" comes from runtime: Focus (focused), Filled (has value),
// Error (error prop), Disabled (disabled prop). Hover is not implemented (mobile).
// "◇ Label" / "Show Hint" → label / hint; "Icon Left/Right" → leftIcon / rightIcon.
// The eye icon of the password example becomes a real show/hide toggle (secureTextEntry).
// Not implemented yet: the ⓘ info icon of the label (no "info" icon in the Icon Set and no tooltip
// pattern) and the Figma drop shadows (the DS has no shadows).

export type TextInputSize = 'large' | 'medium' | 'small';

export type TextInputProps = Omit<RNTextInputProps, 'style' | 'editable' | 'placeholderTextColor'> & {
  label?: string;
  /** Shows the red "*" after the label. */
  required?: boolean;
  /** Shows "(opcional)" after the label. */
  optional?: boolean;
  /** Helper text under the field. With `error`, it is shown as the error message. */
  hint?: string;
  error?: boolean;
  disabled?: boolean;
  size?: TextInputSize;
  leftIcon?: IconName;
  rightIcon?: IconName;
  /** Outer positioning only. The field fills the width of its parent. */
  style?: StyleProp<ViewStyle>;
};

// Geometry from Figma without a token.
const INPUT_BORDER_WIDTH = 1.5;
const ICON_SIZE = 24;

function getSize(tokens: Tokens, size: TextInputSize) {
  const { spacing, typography } = tokens;
  switch (size) {
    case 'large':
      return { padding: spacing[16], text: typography.body.md };
    case 'medium':
      return { padding: spacing[12], text: typography.body.md };
    case 'small':
      return { padding: spacing[8], text: typography.body.sm };
  }
}

export function TextInput({
  label,
  required = false,
  optional = false,
  hint,
  error = false,
  disabled = false,
  size = 'large',
  leftIcon,
  rightIcon,
  secureTextEntry,
  style,
  onFocus,
  onBlur,
  accessibilityLabel,
  ...inputProps
}: TextInputProps) {
  const tokens = useTheme();
  const { colors, spacing, radius, typography } = tokens;
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const s = getSize(tokens, size);
  // Multiline (e.g. "Observações"): two lines tall like Figma, text starts at the top.
  const multiline = inputProps.multiline === true;

  const borderColor = disabled
    ? colors.border.subtle
    : error
      ? colors.feedback.danger
      : focused
        ? colors.accent.default
        : colors.border.default;
  const textColor = disabled ? colors.text.disabled : error ? colors.feedback.danger : colors.text.primary;
  const placeholderColor = disabled
    ? colors.text.disabled
    : error
      ? colors.feedback.danger
      : colors.text.secondary;
  const labelColor = disabled ? colors.text.disabled : colors.text.primary;
  const optionalColor = disabled ? colors.text.disabled : error ? colors.feedback.danger : colors.text.secondary;
  const hintColor = disabled ? colors.text.disabled : error ? colors.feedback.danger : colors.text.secondary;
  const iconColor = colors.accent.default; // Figma keeps the icons in accent in every state.

  return (
    <View style={[styles.field, { gap: spacing[8] }, style]}>
      {label ? (
        <View style={[styles.labelRow, { gap: spacing[4] }]}>
          <Text style={[typography.label.sm, { color: labelColor }]}>{label}</Text>
          {optional ? <Text style={[typography.label.sm, { color: optionalColor }]}>(opcional)</Text> : null}
          {required ? <Text style={[typography.label.sm, { color: colors.feedback.danger }]}>*</Text> : null}
        </View>
      ) : null}

      <View
        style={[
          styles.input,
          {
            gap: spacing[8],
            padding: s.padding - INPUT_BORDER_WIDTH,
            borderRadius: radius[6],
            borderColor,
            alignItems: multiline ? 'flex-start' : 'center',
            backgroundColor: disabled ? colors.background.surface2 : colors.background.surface1,
          },
        ]}
      >
        <FocusRing
          visible={focused && !disabled}
          controlBorderWidth={INPUT_BORDER_WIDTH}
          borderRadius={radius[6] + FOCUS_RING_GAP}
        />
        {leftIcon ? <Icon name={leftIcon} size={ICON_SIZE} color={iconColor} /> : null}
        <RNTextInput
          {...inputProps}
          editable={!disabled}
          secureTextEntry={secureTextEntry && !revealed}
          placeholderTextColor={placeholderColor}
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityHint={hint}
          accessibilityState={{ disabled }}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.text,
            { fontFamily: s.text.fontFamily, fontSize: s.text.fontSize, minHeight: ICON_SIZE, color: textColor },
            multiline && { lineHeight: s.text.lineHeight, minHeight: s.text.lineHeight * 2, textAlignVertical: 'top' },
          ]}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setRevealed((value) => !value)}
            disabled={disabled}
            hitSlop={spacing[12]}
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Ocultar senha' : 'Mostrar senha'}
          >
            <Icon name="eye" size={ICON_SIZE} color={iconColor} />
          </Pressable>
        ) : rightIcon ? (
          <Icon name={rightIcon} size={ICON_SIZE} color={iconColor} />
        ) : null}
      </View>

      {hint ? <Text style={[typography.body.sm, { color: hintColor }]}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    alignSelf: 'stretch',
    alignItems: 'flex-start',
  },
  // Hugs the label (13). Figma's 20px row only applies when the ⓘ icon is shown, which code does not have yet.
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: INPUT_BORDER_WIDTH,
  },
  text: {
    flex: 1,
    // Let the text shrink in narrow fields instead of pushing the icons out.
    minWidth: 0,
    paddingVertical: 0,
    paddingHorizontal: 0,
    // The focus ring replaces the browser's default outline on web.
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});
