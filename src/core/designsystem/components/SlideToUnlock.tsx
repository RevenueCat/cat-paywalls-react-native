import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, PanResponder, StyleSheet, View } from 'react-native';

import { fixedColors } from '../theme';

const TRACK_HEIGHT = 60;
const KNOB_SIZE = 48;
const TRACK_PADDING = (TRACK_HEIGHT - KNOB_SIZE) / 2;
const COMPLETE_THRESHOLD = 0.9;

type Props = {
  label: string;
  loadingLabel: string;
  loading: boolean;
  onComplete: () => void;
};

/**
 * A slide-to-confirm control in the spirit of RevenueCat's slide-to-unlock Compose library.
 * The knob snaps back whenever `loading` returns to false, so a failed purchase can be retried.
 */
export function SlideToUnlock({ label, loadingLabel, loading, onComplete }: Props) {
  const [trackWidth, setTrackWidth] = useState(0);
  const [offset] = useState(() => new Animated.Value(0));
  const maxOffset = Math.max(0, trackWidth - KNOB_SIZE - TRACK_PADDING * 2);

  // The PanResponder is created once; its callbacks read the latest props through this ref.
  const latest = useRef({ maxOffset, loading, onComplete });
  useLayoutEffect(() => {
    latest.current = { maxOffset, loading, onComplete };
  });

  // The initializer only builds closures; they read `latest` when a gesture fires, never during
  // render, which the compiler cannot see through.
  // eslint-disable-next-line react-hooks/refs
  const [panResponder] = useState(() => {
    const snapBack = () =>
      Animated.spring(offset, { toValue: 0, useNativeDriver: true, bounciness: 6 }).start();
    return PanResponder.create({
      onStartShouldSetPanResponder: () => !latest.current.loading,
      onMoveShouldSetPanResponder: () => !latest.current.loading,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, gesture) => {
        offset.setValue(Math.min(Math.max(gesture.dx, 0), latest.current.maxOffset));
      },
      onPanResponderRelease: (_, gesture) => {
        const { maxOffset: max, onComplete: complete } = latest.current;
        if (max > 0 && gesture.dx >= max * COMPLETE_THRESHOLD) {
          Animated.timing(offset, { toValue: max, duration: 120, useNativeDriver: true }).start();
          complete();
        } else {
          snapBack();
        }
      },
      onPanResponderTerminate: snapBack,
    });
  });

  useEffect(() => {
    if (!loading) {
      Animated.spring(offset, { toValue: 0, useNativeDriver: true, bounciness: 6 }).start();
    }
  }, [loading, offset]);

  const labelOpacity = offset.interpolate({
    inputRange: [0, Math.max(1, maxOffset)],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <View
      style={styles.track}
      onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
      accessible
      accessibilityRole="button"
      accessibilityLabel={loading ? loadingLabel : label}
      accessibilityState={{ busy: loading }}
      onAccessibilityTap={() => {
        if (!loading) onComplete();
      }}
    >
      <Animated.Text style={[styles.label, { opacity: loading ? 1 : labelOpacity }]}>
        {loading ? loadingLabel : label}
      </Animated.Text>
      <Animated.View
        style={[styles.knob, { transform: [{ translateX: offset }] }]}
        {...panResponder.panHandlers}
      >
        {loading ? (
          <ActivityIndicator color={fixedColors.absoluteBlack} />
        ) : (
          <MaterialIcons name="arrow-forward" size={24} color={fixedColors.absoluteBlack} />
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    backgroundColor: '#111111',
    justifyContent: 'center',
    padding: TRACK_PADDING,
  },
  label: {
    position: 'absolute',
    left: 0,
    right: 0,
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
