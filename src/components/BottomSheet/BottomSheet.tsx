import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FocusRing, useKeyboardFocus, useReduceMotion } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: "Criar novo (sheet)" (713:1607) › "Sheet" (713:1626) over "Overlay" (713:1625).
// Sheet: surface-1, top corners radius-24, padding 12 / 20, gap 12, handle 40×4 + title Heading/sm.
// Bottom padding in Figma is 34 = the iPhone home-indicator area: here it is the safe-area inset,
// never less than spacing-24.

export type BottomSheetProps = {
  visible: boolean;
  /**
   * The person asked to close: tap outside, tap or drag the handle down, Android back,
   * Esc on web or the VoiceOver escape gesture. Set `visible` to false here.
   */
  onClose: () => void;
  /** Runs after the closing animation ends. Navigate from here after a choice in the sheet. */
  onDismissed?: () => void;
  /** Sheet title (Heading/sm). Also the accessible name of the dialog. */
  title: string;
  /** Content below the title, spaced by 12 (e.g. SheetOption rows). Keep it short: the sheet does not scroll. */
  children: ReactNode;
  testID?: string;
};

// Motion and gesture tuning (no token for these).
const OPEN_MS = 260;
const CLOSE_MS = 200;
const DRAG_START_PX = 6;
const DRAG_CLOSE_RATIO = 0.3;
const DRAG_CLOSE_VELOCITY = 1; // px per ms
// Handle geometry from Figma.
const HANDLE_WIDTH = 40;
const HANDLE_HEIGHT = 4;
const HANDLE_TOUCH_HEIGHT = 44;

const useNativeDriver = Platform.OS !== 'web';
// On web the Modal itself is the labelled dialog (react-native-web renders role="dialog" + aria-modal).
// On iOS/Android the sheet keeps screen-reader focus inside it.
const SHEET_A11Y = Platform.OS === 'web' ? {} : ({ 'aria-modal': true } as const);

export function BottomSheet({ visible, onClose, onDismissed, title, children, testID }: BottomSheetProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const handleFocus = useKeyboardFocus();

  const [mounted, setMounted] = useState(visible);
  const [sheetHeight, setSheetHeight] = useState(0);
  const [progress] = useState(() => new Animated.Value(0));
  const [drag] = useState(() => new Animated.Value(0));

  // Latest callbacks and size for the gesture handlers, which are created once.
  const onCloseRef = useRef(onClose);
  const onDismissedRef = useRef(onDismissed);
  const heightRef = useRef(0);
  const shownRef = useRef(false);
  useEffect(() => {
    onCloseRef.current = onClose;
    onDismissedRef.current = onDismissed;
  });

  useEffect(() => {
    if (visible) {
      shownRef.current = true;
      setMounted(true);
      Animated.timing(progress, {
        toValue: 1,
        duration: reduceMotion ? 0 : OPEN_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver,
      }).start();
      return;
    }
    if (!shownRef.current) return;
    Animated.timing(progress, {
      toValue: 0,
      duration: reduceMotion ? 0 : CLOSE_MS,
      easing: Easing.in(Easing.cubic),
      useNativeDriver,
    }).start(({ finished }) => {
      if (!finished) return;
      shownRef.current = false;
      drag.setValue(0);
      setMounted(false);
      onDismissedRef.current?.();
    });
  }, [visible, reduceMotion, progress, drag]);

  // Drag down anywhere on the sheet. Taps still reach the options; a vertical drag takes over.
  const [panResponder] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => g.dy > DRAG_START_PX && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => drag.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => {
        const shouldClose = g.dy > heightRef.current * DRAG_CLOSE_RATIO || g.vy > DRAG_CLOSE_VELOCITY;
        Animated.spring(drag, { toValue: 0, bounciness: 0, useNativeDriver }).start();
        if (shouldClose) onCloseRef.current();
      },
      onPanResponderTerminate: () => {
        Animated.spring(drag, { toValue: 0, bounciness: 0, useNativeDriver }).start();
      },
    }),
  );

  const translateY = Animated.add(
    progress.interpolate({ inputRange: [0, 1], outputRange: [sheetHeight || windowHeight, 0] }),
    drag,
  );

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
      aria-label={title}
    >
      <View style={styles.root} testID={testID}>
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.background.overlay, opacity: progress }]}
        >
          {/* Tap outside closes. Not focusable: the handle is the accessible close control. */}
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessible={false}
            focusable={false}
            tabIndex={-1}
            testID={testID ? `${testID}-backdrop` : undefined}
          />
        </Animated.View>
        <Animated.View
          {...SHEET_A11Y}
          onAccessibilityEscape={onClose}
          testID={testID ? `${testID}-panel` : undefined}
          onLayout={(event) => {
            heightRef.current = event.nativeEvent.layout.height;
            setSheetHeight(event.nativeEvent.layout.height);
          }}
          {...panResponder.panHandlers}
          style={[
            styles.sheet,
            {
              gap: spacing[12],
              paddingTop: spacing[12],
              paddingHorizontal: spacing[20],
              paddingBottom: Math.max(insets.bottom, spacing[24]),
              maxHeight: windowHeight - insets.top - spacing[24],
              borderTopLeftRadius: radius[24],
              borderTopRightRadius: radius[24],
              backgroundColor: colors.background.surface1,
              transform: [{ translateY }],
            },
          ]}
        >
          <Pressable
            role="button"
            aria-label="Fechar"
            onPress={onClose}
            onFocus={handleFocus.onFocus}
            onBlur={handleFocus.onBlur}
            hitSlop={{
              top: (HANDLE_TOUCH_HEIGHT - HANDLE_HEIGHT - spacing[2] - spacing[8]) / 2,
              bottom: (HANDLE_TOUCH_HEIGHT - HANDLE_HEIGHT - spacing[2] - spacing[8]) / 2,
            }}
            testID={testID ? `${testID}-handle` : undefined}
            style={[styles.handleArea, { paddingTop: spacing[2], paddingBottom: spacing[8], paddingHorizontal: spacing[24] }]}
          >
            <View style={[styles.handle, { borderRadius: radius.full, backgroundColor: colors.border.default }]} />
            <FocusRing visible={handleFocus.focused} controlBorderWidth={0} />
          </Pressable>
          <Text role="heading" style={[typography.heading.sm, { color: colors.text.primary }]}>
            {title}
          </Text>
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    alignSelf: 'stretch',
    // Web: a drag that starts on text would select it and cancel the gesture.
    userSelect: 'none',
  },
  handleArea: {
    alignSelf: 'center',
  },
  handle: {
    width: HANDLE_WIDTH,
    height: HANDLE_HEIGHT,
  },
});
