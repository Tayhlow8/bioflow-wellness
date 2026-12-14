import { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';

// Figma: BioFlow › Progress Bar (component set 304:2).
// Figma "◇ Type" → variant: Contínua = 'continuous', Segmentada = 'segmented'.
// "Label" → label. The value text ("60%" / "5/8") is derived, or set with valueLabel.
// Segments split the full width (gap 8), same as the continuous track.

type ProgressBarBase = {
  /** e.g. "Progresso do treino". */
  label: string;
  /** Overrides the value text on the right. Default: "60%" or "5/8". */
  valueLabel?: string;
  /**
   * Inside a surface-2 card (StudentCard): the empty track uses surface-3 so it stays visible.
   * Figma: the track override on the Progress Bar of StudentCard (872:2560).
   */
  onCard?: boolean;
  testID?: string;
  /** Outer positioning only. The bar fills the width of its parent. */
  style?: StyleProp<ViewStyle>;
};

export type ProgressBarProps = ProgressBarBase &
  (
    | {
        variant?: 'continuous';
        /** Progress from 0 to 1. */
        value: number;
      }
    | {
        variant: 'segmented';
        /** Finished steps, from 0 to total. */
        completed: number;
        /** Number of segments. */
        total: number;
      }
  );

export type ProgressBarVariant = NonNullable<ProgressBarProps['variant']>;

// Geometry from Figma without a token.
const BAR_HEIGHT = 8;
const FILL_DURATION = 200;

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

export function ProgressBar(props: ProgressBarProps) {
  const { label, valueLabel, onCard = false, testID, style } = props;
  const { colors, spacing, radius, typography } = useTheme();
  const trackColor = onCard ? colors.background.surface3 : colors.background.surface2;

  const segmented = props.variant === 'segmented';
  const total = segmented ? Math.max(1, Math.round(props.total)) : 100;
  const now = segmented
    ? clamp(Math.round(props.completed), 0, total)
    : Math.round(clamp(props.value, 0, 1) * 100);
  const text = valueLabel ?? (segmented ? `${now}/${total}` : `${now}%`);

  return (
    <View
      testID={testID}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={now}
      aria-valuetext={text}
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: total, now, text }}
      style={[styles.root, { gap: spacing[12] }, style]}
    >
      <View style={[styles.header, { gap: spacing[8] }]}>
        <Text numberOfLines={1} style={[styles.label, typography.body.md, { color: colors.text.secondary }]}>
          {label}
        </Text>
        <Text style={[typography.title.md, { color: colors.text.primary }]}>{text}</Text>
      </View>
      {segmented ? (
        <View style={[styles.segments, { gap: spacing[8] }]}>
          {Array.from({ length: total }, (_, i) => (
            <View
              key={i}
              style={[
                styles.segment,
                {
                  borderRadius: radius.full,
                  backgroundColor: i < now ? colors.accent.default : trackColor,
                },
              ]}
            />
          ))}
        </View>
      ) : (
        <ContinuousTrack fraction={now / 100} trackColor={trackColor} />
      )}
    </View>
  );
}

function ContinuousTrack({ fraction, trackColor }: { fraction: number; trackColor: string }) {
  const { colors, radius } = useTheme();
  const progress = useRef(new Animated.Value(fraction)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: fraction,
      duration: FILL_DURATION,
      useNativeDriver: false, // width can't run on the native driver
    }).start();
  }, [fraction, progress]);

  return (
    <View style={[styles.track, { borderRadius: radius.full, backgroundColor: trackColor }]}>
      <Animated.View
        style={[
          styles.fill,
          {
            borderRadius: radius.full,
            backgroundColor: colors.accent.default,
            width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    flexShrink: 1,
  },
  track: {
    height: BAR_HEIGHT,
    overflow: 'hidden',
  },
  fill: {
    height: BAR_HEIGHT,
    ...Platform.select({ web: { willChange: 'width' }, default: {} }),
  },
  segments: {
    flexDirection: 'row',
    height: BAR_HEIGHT,
  },
  segment: {
    flex: 1,
    height: BAR_HEIGHT,
  },
});
