import React, { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { PICS, lit } from '../lib/aside';
import { useLayout } from './kit';

// a small picture in squares that moves: a face that blinks, a heart that beats.
// each frame is one flat picture; one number counts through the frames on the ui thread and each frame shows only on
// its own count. so a picture of forty squares is two to four views, and no square is ever moved by itself.

const CELL = 7;
const path = (frame: string[]) => lit(frame).map(([c, r]) => `M${c * CELL + 0.6} ${r * CELL + 0.6}h${CELL - 1.2}v${CELL - 1.2}h${-(CELL - 1.2)}z`).join('');

function Frame({ k, at, d, w, h, color }: { k: number; at: SharedValue<number>; d: string; w: number; h: number; color: string }) {
  const show = useAnimatedStyle(() => ({ opacity: Math.round(at.value) === k ? 1 : 0 }));
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, show]}>
      <Svg width={w} height={h} viewBox={`0 0 ${11 * CELL} ${7 * CELL}`}>
        <Path d={d} fill={color} />
      </Svg>
    </Animated.View>
  );
}

export const Pixels = React.memo(function Pixels({ pic, color, size = 1 }: { pic: keyof typeof PICS; color: string; size?: number }) {
  const { s, still } = useLayout();
  const p = PICS[pic];
  const paths = useMemo(() => p.frames.map(path), [p]);
  const at = useSharedValue(0);
  useEffect(() => {
    if (still || p.frames.length < 2) {
      return;
    }
    at.value = 0;
    // frame k is held for its time, then the count jumps to the next one. round and round
    at.value = withRepeat(withSequence(...p.frames.map((_, k) => withDelay(p.ms[k], withTiming((k + 1) % p.frames.length, { duration: 0 })))), -1);
    return () => cancelAnimation(at);
  }, [p, at, still]);
  const w = 11 * CELL * s * size;
  const h = 7 * CELL * s * size;
  return (
    <View style={{ width: w, height: h }}>
      {paths.map((d, k) => (
        <Frame key={k} k={k} at={at} d={d} w={w} h={h} color={color} />
      ))}
    </View>
  );
});
