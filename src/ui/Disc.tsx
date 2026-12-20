import React, { useEffect } from 'react';
import { SANS } from '../lib/theme';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useLayout, useTheme } from './kit';

const TICKS = Array.from({ length: 60 }, (_, i) => {
  const a = (i / 60) * Math.PI * 2;
  return { x: 77 + Math.sin(a) * 68, y: 77 - Math.cos(a) * 68, r: i % 15 ? 0.8 : 1.6 };
});

/** the music disc. on the widget grid the widget handles touch, so onPress is left out there */
export function Disc({ playing, onPress, size = 154, title }: { playing: boolean; onPress?: () => void; size?: number; title?: string }) {
  const t = useTheme();
  const { s } = useLayout();
  const rot = useSharedValue(0);
  useEffect(() => {
    if (playing) {
      rot.value = withRepeat(withTiming(rot.value + 360, { duration: 9000, easing: Easing.linear }), -1, false);
    } else {
      cancelAnimation(rot);
    }
  }, [playing, rot]);
  const arm = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot.value}deg` }] }));
  const z = size * s;
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={playing ? 'pause' : 'play'}
      style={{ width: z, height: z, borderRadius: z / 2, backgroundColor: t.sf }}>
      <Svg width={z} height={z} viewBox="0 0 154 154" style={{ position: 'absolute' }}>
        {TICKS.map((k, i) => (
          <Circle key={i} cx={k.x} cy={k.y} r={k.r} fill={t.mut} />
        ))}
        <Circle cx={77} cy={77} r={21} fill={t.ink} />
        <Path fill={t.bg} d={playing ? 'M71 69h4v16h-4zM79 69h4v16h-4z' : 'M72 68l13 9-13 9z'} />
        {title ? (
          <SvgText x={77} y={119} fontSize={9} fontFamily={SANS} fill={t.lab} textAnchor="middle">
            {(title.length > 22 ? title.slice(0, 21) + '…' : title).toLowerCase()}
          </SvgText>
        ) : null}
      </Svg>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: z, height: z }, arm]}>
        <Svg width={z} height={z} viewBox="0 0 154 154">
          <Line x1={77} y1={77} x2={77} y2={12} stroke={t.mut} strokeWidth={1} />
          <Circle cx={77} cy={9} r={3.5} fill={t.acc} />
        </Svg>
      </Animated.View>
    </Pressable>
  );
}

/** the dock pill: 12 by 4 dots. orange = unread, moving ink dots = music */
export function PillDots({ unread, bars }: { unread: number; bars: number[] }) {
  const t = useTheme();
  const { s } = useLayout();
  return (
    <View pointerEvents="none">
      <Svg width={84 * s} height={28 * s} viewBox="0 0 84 28">
        {Array.from({ length: 48 }, (_, k) => {
          const col = k % 12;
          const row = (k / 12) | 0;
          const w = row === 0 && col < unread;
          const l = row > 0 && (bars[col] ?? 0) >= 4 - row;
          return <Circle key={k} cx={col * 7 + 3.5} cy={row * 7 + 3.5} r={1.9} fill={w ? t.acc : l ? t.ink : t.mut} opacity={w || l ? 1 : 0.5} />;
        })}
      </Svg>
    </View>
  );
}
