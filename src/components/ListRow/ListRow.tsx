import { Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon } from '@/components/Icon';
import { DISABLED_OPACITY, useKeyboardFocus } from '@/components/shared';
import { ToggleSwitchTrack } from '@/components/ToggleSwitch';
import { useTheme } from '@/theme';

// Figma: BioFlow › List Row (component set 470:35).
// Figma "Tipo" → type: toggle / chevron / value / action ("Ação"; "Ação destrutiva" = tone danger).
// The whole row is the control: toggle rows switch on tap (the switch shows the press), the others
// get the Figma "State=Pressed" background (surface-3). Action rows are menu items: text only.
// Goes inside a ListGroup.

type ListRowBase = {
  label: string;
  disabled?: boolean;
  testID?: string;
  /** Outer positioning only. */
  style?: StyleProp<ViewStyle>;
};

export type ListRowProps = ListRowBase &
  (
    | { type: 'toggle'; value: boolean; onValueChange: (value: boolean) => void }
    | { type: 'chevron'; onPress: () => void }
    | { type: 'value'; value: string; onPress: () => void }
    | {
        type: 'action';
        onPress: () => void;
        /** 'danger' = Figma "Ação destrutiva" (feedback/danger text), e.g. Remover. */
        tone?: 'default' | 'danger';
      }
  );

// Geometry from Figma without a token.
const CHEVRON_SIZE = 20;
/** Keyboard focus ring drawn inside the row: the card clips anything outside it. */
const INSET_RING_WIDTH = 2;

export function ListRow(props: ListRowProps) {
  const { label, disabled = false, testID, style } = props;
  const danger = props.type === 'action' && props.tone === 'danger';
  const { colors, spacing, radius, typography } = useTheme();
  const { focused, onFocus, onBlur } = useKeyboardFocus();

  const onPress =
    props.type === 'toggle' ? () => props.onValueChange(!props.value) : props.onPress;

  const a11y =
    props.type === 'toggle'
      ? ({ role: 'switch', 'aria-checked': props.value } as const)
      : ({ role: 'button' } as const);

  return (
    <Pressable
      onPress={onPress}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={(event) => {
        // Web: react-native-web only maps Space to press on buttons; the switch row needs it too.
        if (Platform.OS === 'web' && props.type === 'toggle' && event.nativeEvent.key === ' ' && !disabled) {
          event.preventDefault();
          onPress();
        }
      }}
      disabled={disabled}
      {...a11y}
      aria-disabled={disabled}
      accessibilityLabel={props.type === 'value' ? `${label}, ${props.value}` : label}
      testID={testID}
      style={[styles.root, { opacity: disabled ? DISABLED_OPACITY.secondary : 1 }, style]}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.row,
            {
              height: spacing[48],
              paddingHorizontal: spacing[16],
              gap: spacing[16],
              backgroundColor:
                pressed && props.type !== 'toggle' ? colors.background.surface3 : 'transparent',
            },
          ]}
        >
          <Text
            numberOfLines={1}
            style={[typography.body.md, styles.label, { color: danger ? colors.feedback.danger : colors.text.primary }]}
          >
            {label}
          </Text>
          {props.type === 'action' ? null : props.type === 'toggle' ? (
            <ToggleSwitchTrack value={props.value} pressed={pressed} disabled={false} />
          ) : (
            <View style={[styles.trailing, { gap: spacing[4] }]}>
              {props.type === 'value' ? (
                <Text numberOfLines={1} style={[typography.body.sm, { color: colors.text.secondary }]}>
                  {props.value}
                </Text>
              ) : null}
              <Icon name="chevron-right" size={CHEVRON_SIZE} color={colors.text.secondary} />
            </View>
          )}
          {focused ? (
            <View
              style={[
                styles.insetRing,
                { borderRadius: radius[8], borderColor: colors.accent.default },
              ]}
            />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    flexShrink: 1,
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  insetRing: {
    position: 'absolute',
    top: INSET_RING_WIDTH,
    right: INSET_RING_WIDTH,
    bottom: INSET_RING_WIDTH,
    left: INSET_RING_WIDTH,
    borderWidth: INSET_RING_WIDTH,
    pointerEvents: 'none',
  },
});
