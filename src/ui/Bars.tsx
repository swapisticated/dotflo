import React, { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useLayout } from './kit';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { dot } from '../lib/dots';

// dots that move all the time (music bars, rain) must not be drawn by javascript: a timer that redraws them
// several times a second kept the js thread busy and made touch lag. here every column is drawn once, and
// only how much of it shows is moved, on the ui thread.

/** one column of dots, lit from the bottom up to a height that changes in whole dots */
export function Bar({ rows, max, pitch, r, color, on, seed }: { rows: number; max: number; pitch: number; r: number; color: string; on: boolean; seed: number }) {
  const h = useSharedValue(0);
  const { still } = useLayout();
  useEffect(() => {
    if (!on || still) {
      cancelAnimation(h);
      h.value = 0;
      return;
    }
    const steps = Array.from({ length: 8 }, (_, i) => withDelay(170 + ((seed * 37 + i * 53) % 5) * 55, withTiming(1 + ((seed * 7 + i * i * 3 + i) % max), { duration: 0 })));
    h.value = withRepeat(withSequence(...steps), -1);
    return () => cancelAnimation(h);
  }, [on, max, seed, h, still]);
  const clip = useAnimatedStyle(() => ({ height: Math.round(h.value) * pitch }));
  const d = useMemo(() => Array.from({ length: rows }, (_, j) => dot(pitch / 2, j * pitch + pitch / 2, r)).join(''), [rows, pitch, r]);
  return (
    <View style={{ width: pitch, height: rows * pitch, justifyContent: 'flex-end' }}>
      <Animated.View style={[{ overflow: 'hidden', justifyContent: 'flex-end' }, clip]}>
        <Svg width={pitch} height={rows * pitch}>
          <Path d={d} fill={color} />
        </Svg>
      </Animated.View>
    </View>
  );
}

/** a layer that moves in whole steps and starts again: a cloud that drifts, rain that falls */
export function Stepper({ dx = 0, dy = 0, steps, ms, on, style, children }: { dx?: number; dy?: number; steps: number; ms: number; on: boolean; style?: object; children: React.ReactNode }) {
  const n = useSharedValue(0);
  const { still: stillN } = useLayout();
  useEffect(() => {
    if (!on || stillN) {
      cancelAnimation(n);
      n.value = 0;
      return;
    }
    const seq = Array.from({ length: steps }, (_, i) => withDelay(ms, withTiming((i + 1) % steps, { duration: 0 })));
    n.value = withRepeat(withSequence(...seq), -1);
    return () => cancelAnimation(n);
  }, [on, steps, ms, n, stillN]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: Math.round(n.value) * dx }, { translateY: Math.round(n.value) * dy }] }));
  return <Animated.View style={[style, move]}>{children}</Animated.View>;
}
