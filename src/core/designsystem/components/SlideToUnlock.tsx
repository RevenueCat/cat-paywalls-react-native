import { MaterialIcons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { fixedColors } from '../theme';

/** The same states as RevenueCat's slide-to-unlock component for Compose. */
export type SlideState = 'idle' | 'loading' | 'success' | 'error';

export type HintTexts = {
  idle: string;
  loading: string;
  /** Falls back to `loading`. */
  success?: string;
  /** Falls back to `loading`. */
  error?: string;
};

export function hintText(state: SlideState, texts: HintTexts): string {
  switch (state) {
    case 'idle':
      return texts.idle;
    case 'loading':
      return texts.loading;
    case 'success':
      return texts.success ?? texts.loading;
    case 'error':
      return texts.error ?? texts.loading;
  }
}

// RevenueCat slide-to-unlock defaults.
const TRACK_COLOR = '#111111';
const PROGRESS_COLOR = '#11D483';
const ERROR_COLOR = '#E53935';

const TRACK_HEIGHT = 60;
const KNOB_SIZE = 48;
const TRACK_PADDING = (TRACK_HEIGHT - KNOB_SIZE) / 2;
const COMPLETE_THRESHOLD = 0.9;
const SPRING = { damping: 18, stiffness: 220 };

type Props = {
  state: SlideState;
  hintTexts: HintTexts;
  onSlideCompleted: () => void;
};

/**
 * A slide-to-confirm control built on Reanimated and Gesture Handler: the drag and the knob run
 * on the UI thread. Only `idle` is draggable; the other states lock the knob at the end of the
 * track and show their indicator, and returning to `idle` springs it back.
 */
export function SlideToUnlock({ state, hintTexts, onSlideCompleted }: Props) {
  const trackWidth = useSharedValue(0);
  const offset = useSharedValue(0);
  const idle = state === 'idle';

  const pan = usePanGesture({
    testID: 'slide-to-unlock',
    enabled: idle,
    // Horizontal only, so a vertical scroll that starts on the track is not captured.
    activeOffsetX: [-8, 8],
    failOffsetY: [-12, 12],
    onUpdate: (event) => {
      'worklet';
      const max = Math.max(0, trackWidth.get() - KNOB_SIZE - TRACK_PADDING * 2);
      offset.set(Math.min(Math.max(event.translationX, 0), max));
    },
    onDeactivate: (event) => {
      'worklet';
      const max = Math.max(0, trackWidth.get() - KNOB_SIZE - TRACK_PADDING * 2);
      if (!event.canceled && max > 0 && offset.get() >= max * COMPLETE_THRESHOLD) {
        offset.set(withTiming(max, { duration: 120 }));
        scheduleOnRN(onSlideCompleted);
      } else {
        offset.set(withSpring(0, SPRING));
      }
    },
  });

  useEffect(() => {
    const max = Math.max(0, trackWidth.get() - KNOB_SIZE - TRACK_PADDING * 2);
    offset.set(idle ? withSpring(0, SPRING) : withTiming(max, { duration: 160 }));
  }, [idle, offset, trackWidth]);

  const trackStyle = useAnimatedStyle(() => {
    const max = Math.max(1, trackWidth.get() - KNOB_SIZE - TRACK_PADDING * 2);
    return {
      backgroundColor:
        state === 'error'
          ? ERROR_COLOR
          : interpolateColor(offset.get() / max, [0, 1], [TRACK_COLOR, PROGRESS_COLOR]),
    };
  });
  const knobStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));
  const labelStyle = useAnimatedStyle(() => {
    const max = Math.max(1, trackWidth.get() - KNOB_SIZE - TRACK_PADDING * 2);
    return {
      opacity: idle ? interpolate(offset.get(), [0, max * 0.6], [1, 0], Extrapolation.CLAMP) : 1,
    };
  });

  const label = hintText(state, hintTexts);

  return (
    <Animated.View
      style={[styles.track, trackStyle]}
      onLayout={(event) => {
        trackWidth.set(event.nativeEvent.layout.width);
      }}
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: state === 'loading', disabled: !idle }}
      accessibilityActions={[{ name: 'activate', label: hintTexts.idle }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'activate' && idle) onSlideCompleted();
      }}
    >
      <Animated.Text style={[styles.label, labelStyle]}>{label}</Animated.Text>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.knob, knobStyle]}>
          <KnobIndicator state={state} />
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

function KnobIndicator({ state }: { state: SlideState }) {
  if (state === 'loading') return <ActivityIndicator color={fixedColors.absoluteBlack} />;
  const icon = state === 'success' ? 'check' : state === 'error' ? 'close' : 'arrow-forward';
  return <MaterialIcons name={icon} size={24} color={fixedColors.absoluteBlack} />;
}

const styles = StyleSheet.create({
  track: {
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    justifyContent: 'center',
    padding: TRACK_PADDING,
  },
  label: {
    position: 'absolute',
    left: KNOB_SIZE + TRACK_PADDING,
    right: KNOB_SIZE + TRACK_PADDING,
    textAlign: 'center',
    color: fixedColors.absoluteWhite,
    fontSize: 16,
    fontWeight: '600',
  },
  knob: {
    width: KNOB_SIZE,
    height: KNOB_SIZE,
    borderRadius: KNOB_SIZE / 2,
    backgroundColor: fixedColors.absoluteWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
