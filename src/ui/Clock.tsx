import React, { useEffect, useMemo } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, Mask, Path, Rect, Text as SvgText } from 'react-native-svg';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { dotText } from '../lib/dots';
import type { Clock as ClockKind } from '../lib/store';
import { BLACK, SANS, SERIF } from '../lib/theme';
import { Ic, useLayout, useTheme } from './kit';

// the four clocks. each is in two tones: the hours bright, the minutes quieter. ported from design/instruments.html

/** dot-matrix digits in one line. the colon breathes */
function Dots({ hh, mm }: { hh: string; mm: string }) {
  const t = useTheme();
  const { s } = useLayout();
  const d = useMemo(() => dotText(`${hh}:${mm}`, 12, 3.6), [hh, mm]);
  const o = useSharedValue(1);
  useEffect(() => {
    o.value = withRepeat(withSequence(withTiming(0.25, { duration: 1000, easing: Easing.inOut(Easing.ease) }), withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })), -1);
    return () => cancelAnimation(o);
  }, [o]);
  const breathe = useAnimatedStyle(() => ({ opacity: o.value }));
  const size = { width: d.width * s, height: d.height * s };
  const box = `0 0 ${d.width} ${d.height}`;
  return (
    <View style={size}>
      <Svg {...size} viewBox={box} style={{ position: 'absolute' }}>
        <Path d={d.paths[0] + d.paths[1]} fill={t.ink} />
        <Path d={d.paths[3] + d.paths[4]} fill={t.lab} />
      </Svg>
      <Animated.View style={[{ position: 'absolute' }, breathe]}>
        <Svg {...size} viewBox={box}>
          <Path d={d.paths[2]} fill={t.ink} />
        </Svg>
      </Animated.View>
    </View>
  );
}

/** four heavy digits, two on two, each cut out of the one before it */
function Cut({ hh, mm }: { hh: string; mm: string }) {
  const t = useTheme();
  const { s } = useLayout();
  const fs = 118;
  const W = Math.round(fs * 1.14);
  const H = Math.round(fs * 1.45);
  const g = [hh[0], hh[1], mm[0], mm[1]];
  const pos = [[0.32, 0.375], [0.82, 0.375], [0.32, 1.075], [0.82, 1.075]].map(([x, y]) => [x * fs, y * fs]);
  // a digit is drawn from its baseline: the middle of a heavy digit sits about a third of its size above it
  const txt = (n: number, fill: string, extra?: object) => (
    <SvgText key={n} x={pos[n][0]} y={pos[n][1] + fs * 0.36} fontSize={fs} fontFamily={BLACK} fontWeight="900" textAnchor="middle" fill={fill} {...extra}>
      {g[n]}
    </SvgText>
  );
  const cutters = (n: number) => [1, 2, 3].filter(j => j > n).map(j => txt(j, '#000', { stroke: '#000', strokeWidth: fs * 0.09, strokeLinejoin: 'round' }));
  return (
    <Svg width={W * s} height={H * s} viewBox={`0 0 ${W} ${H}`}>
      <Defs>
        {[0, 1, 2].map(n => (
          <Mask key={n} id={`cut${n}`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
            <Rect width={W} height={H} fill="#fff" />
            {cutters(n)}
          </Mask>
        ))}
      </Defs>
      <G mask="url(#cut0)">{txt(0, t.lab)}</G>
      <G mask="url(#cut1)">{txt(1, t.ink)}</G>
      <G mask="url(#cut2)">{txt(2, t.ink)}</G>
      {txt(3, t.lab)}
    </Svg>
  );
}

/** a face with hands, after braun's clocks: sixty dots, the hours larger, the second hand in the accent */
function Hands({ h, m }: { h: number; m: number }) {
  const t = useTheme();
  const { s } = useLayout();
  const D = 150;
  const c = D / 2;
  const R = c - 4;
  const pt = (a: number, r: number): [number, number] => [c + r * Math.sin((a * Math.PI) / 180), c - r * Math.cos((a * Math.PI) / 180)];
  const [hx, hy] = pt(((h % 12) + m / 60) * 30, R * 0.5);
  const [mx, my] = pt(m * 6, R * 0.8);
  // the second hand turns once a minute, starting where the real seconds are
  const rot = useSharedValue(new Date().getSeconds() * 6);
  useEffect(() => {
    rot.value = withRepeat(withTiming(rot.value + 360, { duration: 60000, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(rot);
  }, [rot]);
  const sweep = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot.value}deg` }] }));
  const z = D * s;
  return (
    <View style={{ width: z, height: z }}>
      <Svg width={z} height={z} viewBox={`0 0 ${D} ${D}`} style={{ position: 'absolute' }}>
        {Array.from({ length: 60 }, (_, i) => {
          const [x, y] = pt(i * 6, R);
          return <Circle key={i} cx={x} cy={y} r={i % 5 ? 1.3 : 2.6} fill={t.ink} opacity={i % 5 ? 0.3 : 0.8} />;
        })}
        <Line x1={c} y1={c} x2={mx} y2={my} stroke={t.lab} strokeWidth={3} strokeLinecap="round" />
        <Line x1={c} y1={c} x2={hx} y2={hy} stroke={t.ink} strokeWidth={5} strokeLinecap="round" />
      </Svg>
      <Animated.View style={[{ position: 'absolute', width: z, height: z }, sweep]}>
        <Svg width={z} height={z} viewBox={`0 0 ${D} ${D}`}>
          <Line x1={c} y1={c + 14} x2={c} y2={c - R + 7} stroke={t.acc} strokeWidth={1.5} strokeLinecap="round" />
        </Svg>
      </Animated.View>
      <Svg width={z} height={z} viewBox={`0 0 ${D} ${D}`} style={{ position: 'absolute' }}>
        <Circle cx={c} cy={c} r={5.5} fill={t.ink} />
        <Circle cx={c} cy={c} r={2} fill={t.acc} />
      </Svg>
    </View>
  );
}

/** four flaps with a seam, after the solari flip clock */
function Flaps({ hh, mm }: { hh: string; mm: string }) {
  const t = useTheme();
  const { s } = useLayout();
  return (
    <View style={{ flexDirection: 'row', gap: 6 * s }}>
      {[...hh + mm].map((d, i) => (
        <View key={i} style={{ width: 62 * s, height: 86 * s, borderRadius: 12 * s, backgroundColor: t.sf, alignItems: 'center', justifyContent: 'center', marginLeft: i === 2 ? 8 * s : 0 }}>
          <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 66 * s, lineHeight: 74 * s, letterSpacing: -2 * s, color: i > 1 ? t.lab : t.ink, includeFontPadding: false, fontVariant: ['tabular-nums'] }}>{d}</Text>
          <View style={{ position: 'absolute', left: 0, right: 0, top: 43 * s - 0.75, height: 1.5, backgroundColor: t.bg }} />
        </View>
      ))}
    </View>
  );
}

export type Mark = 'alarm' | 'timer' | 'torch' | 'charging';

/**
 * the top of the home: the clock, one serif line under or beside it, and small marks that show only while true
 * (an alarm is set, a timer runs, the torch is on, the phone charges). the clock is the one hero of the screen
 */
export function Hero({ kind, now, line, marks, tall }: { kind: ClockKind; now: Date; line: string; marks: Mark[]; tall: boolean }) {
  const t = useTheme();
  const { s } = useLayout();
  const two = (n: number) => String(n).padStart(2, '0');
  const hh = two(now.getHours());
  const mm = two(now.getMinutes());
  const beside = kind === 'cut' || kind === 'hands'; // these two stand beside the line, not above it
  const clock = kind === 'cut' ? <Cut hh={hh} mm={mm} /> : kind === 'hands' ? <Hands h={now.getHours()} m={now.getMinutes()} /> : kind === 'flap' ? <Flaps hh={hh} mm={mm} /> : <Dots hh={hh} mm={mm} />;
  const size = (beside ? (tall ? 22 : 27) : tall ? 28 : 31) * s;
  const text = (
    <View style={beside ? { flex: 1, minWidth: 0 } : undefined}>
      <Text numberOfLines={beside || tall ? 2 : 1} adjustsFontSizeToFit={!beside && !tall} style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: size, lineHeight: size * 1.1, color: t.lab, includeFontPadding: false }}>
        {line}
      </Text>
      <View style={{ flexDirection: 'row', gap: 9 * s, height: 15 * s, marginTop: 8 * s }}>
        {marks.map(m => (
          <Ic key={m} name={m === 'charging' ? 'bolt' : m} size={15 * s} color={t.lab} />
        ))}
      </View>
    </View>
  );
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={`${hh}:${mm}, ${line}`} style={beside ? { flexDirection: 'row', alignItems: 'center', gap: 18 * s } : { gap: 14 * s }}>
      {clock}
      {text}
    </View>
  );
}
