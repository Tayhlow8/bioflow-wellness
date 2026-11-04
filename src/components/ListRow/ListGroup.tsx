import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';

// The card List Rows sit in (Perfil screen in Figma: "PREFERÊNCIAS", "CONTA").
// Not a Figma component: surface-2, 1.5px border/subtle, radius 12, 1px divider between rows.

// Geometry from Figma without a token.
const CARD_BORDER_WIDTH = 1.5;
const DIVIDER_HEIGHT = 1;

export type ListGroupProps = {
  /** List Rows. Dividers are added between them. */
  children: ReactNode;
  /** Outer positioning only. */
  style?: StyleProp<ViewStyle>;
};

export function ListGroup({ children, style }: ListGroupProps) {
  const { colors, radius } = useTheme();
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View
      style={[
        styles.card,
        { borderRadius: radius[12], backgroundColor: colors.background.surface2 },
        style,
      ]}
    >
      {rows.map((row, index) => (
        <Fragment key={row.key ?? index}>
          {index > 0 ? (
            <View style={[styles.divider, { backgroundColor: colors.border.subtle }]} />
          ) : null}
          {row}
        </Fragment>
      ))}
      {/* Border drawn on top (Figma inside stroke), so a pressed row never covers it. */}
      <View
        style={[
          styles.border,
          { borderRadius: radius[12], borderColor: colors.border.subtle },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    overflow: 'hidden',
  },
  divider: {
    height: DIVIDER_HEIGHT,
  },
  border: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: CARD_BORDER_WIDTH,
    pointerEvents: 'none',
  },
});
