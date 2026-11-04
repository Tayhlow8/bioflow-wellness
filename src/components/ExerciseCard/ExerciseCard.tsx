import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image, type ImageProps } from 'expo-image';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { BORDER_WIDTH } from '@/components/shared';
import { dropShadowStyle, useTheme } from '@/theme';

// Figma: BioFlow › Exercise Card (component set 142:487).
// Figma "State" → state. "Title" / "Subtitle" / "Timer" → title / subtitle / timer.
// Completed: check with the Glow/accent effect. Upcoming: empty circle.
// Active: accent border, surface-3 and the timer row with a Ghost Small button.

export type ExerciseCardState = 'completed' | 'upcoming' | 'active';

type ExerciseCardBase = {
  title: string;
  /** e.g. "3 séries · 60s". */
  subtitle: string;
  /** Exercise thumbnail. Without it the box stays empty (surface-3). */
  thumbnail?: ImageProps['source'];
  /** Outer positioning only. The card fills the width of its parent. */
  style?: StyleProp<ViewStyle>;
};

export type ExerciseCardProps = ExerciseCardBase &
  (
    | { state: 'completed' | 'upcoming' }
    | {
        state: 'active';
        /** e.g. "00:32". */
        timer: string;
        /** Timer button label, e.g. "Pausar" / "Retomar" (shown uppercase). */
        actionLabel: string;
        onActionPress: () => void;
      }
  );

// Geometry from Figma without a token.
const THUMB_SIZE = 52;
const THUMB_BORDER_WIDTH = 1.5;
const ACTIVE_BORDER_WIDTH = 2;
const CHECK_SIZE = 24;
const INDICATOR_SIZE = 12;
const INDICATOR_BORDER_WIDTH = 1.5;

const STATE_LABEL: Record<ExerciseCardState, string> = {
  completed: 'concluído',
  upcoming: 'a fazer',
  active: 'em andamento',
};

export function ExerciseCard(props: ExerciseCardProps) {
  const { title, subtitle, thumbnail, state, style } = props;
  const { colors, spacing, radius, typography, effects } = useTheme();
  const active = state === 'active';
  const borderWidth = active ? ACTIVE_BORDER_WIDTH : BORDER_WIDTH;

  return (
    <View
      style={[
        styles.card,
        {
          padding: spacing[12] - borderWidth,
          gap: spacing[12],
          borderWidth,
          borderRadius: radius[12],
          borderColor: active ? colors.accent.default : colors.border.subtle,
          backgroundColor: active ? colors.background.surface3 : colors.background.surface2,
        },
        style,
      ]}
    >
      <View
        accessible
        accessibilityLabel={`${title}, ${subtitle}, ${STATE_LABEL[state]}`}
        style={[styles.mainRow, { gap: spacing[12] }]}
      >
        <View
          style={[
            styles.thumb,
            { borderRadius: radius[8], backgroundColor: colors.background.surface3 },
          ]}
        >
          {thumbnail ? <Image source={thumbnail} style={styles.fill} contentFit="cover" /> : null}
          <View
            style={[
              styles.fill,
              styles.thumbBorder,
              { borderRadius: radius[8], borderColor: colors.border.default },
            ]}
          />
        </View>
        <View style={[styles.textColumn, { gap: spacing[4] }]}>
          <Text numberOfLines={2} style={[typography.title.md, { color: colors.text.primary }]}>
            {title}
          </Text>
          <Text numberOfLines={1} style={[typography.body.sm, { color: colors.text.secondary }]}>
            {subtitle}
          </Text>
        </View>
        {state === 'completed' ? (
          <View style={dropShadowStyle(effects.glow.accent)}>
            <Icon name="check" size={CHECK_SIZE} color={colors.accent.default} />
          </View>
        ) : null}
        {state === 'upcoming' ? (
          <View
            style={[
              styles.indicator,
              {
                borderRadius: radius.full,
                backgroundColor: colors.background.surface2,
                borderColor: colors.border.default,
              },
            ]}
          />
        ) : null}
      </View>
      {props.state === 'active' ? (
        <View
          style={[
            styles.timerRow,
            {
              paddingHorizontal: spacing[12] - BORDER_WIDTH,
              paddingVertical: spacing[4] - BORDER_WIDTH,
              borderRadius: radius[8],
              backgroundColor: colors.background.surface1,
              borderColor: colors.border.default,
            },
          ]}
        >
          <Text
            accessibilityLabel={`Tempo ${props.timer}`}
            style={[typography.body.sm, { color: colors.text.primary }]}
          >
            {props.timer}
          </Text>
          <Button
            label={props.actionLabel}
            variant="ghost"
            size="small"
            onPress={props.onActionPress}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  thumbBorder: {
    borderWidth: THUMB_BORDER_WIDTH,
    pointerEvents: 'none',
  },
  textColumn: {
    flex: 1,
  },
  indicator: {
    width: INDICATOR_SIZE,
    height: INDICATOR_SIZE,
    borderWidth: INDICATOR_BORDER_WIDTH,
  },
  timerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: BORDER_WIDTH,
  },
});
