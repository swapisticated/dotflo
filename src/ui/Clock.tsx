import React, { useEffect, useMemo } from 'react';
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { dotText } from '../lib/dots';
import type { Clock as ClockKind } from '../lib/store';
import { SANS } from '../lib/theme';
import { Ic, useLayout, useTheme } from './kit';

// the clocks. each is in two tones: the hours bright, the minutes quieter

/** dot-matrix digits in one line. the colon breathes */
function Dots({ hh, mm }: { hh: string; mm: string }) {
  const t = useTheme();
  const { s, still } = useLayout();
  // half the width of the screen, with air between the dots: small dots on a wide pitch read as a display, fat ones as blocks
  // over a wallpaper the dots are fat, nearly touching, and throw a soft shadow, as nothing's dot text does on a photo:
  // thin dots with air between them (right on a plain page) are lost in a busy picture
  const d = useMemo(() => dotText(`${hh}:${mm}`, 7.6, t.pic ? 3.1 : 1.9), [hh, mm, t.pic]);
  const o = useSharedValue(1);
  useEffect(() => {
    if (still) {
      return;
    }
    // the colon breathes in eight steps over two seconds, not on every frame. a smooth fade that never ends made the
    // phone draw the home again sixty times a second for as long as it was in front: measured on the owner's phone,
    // it alone took a third of the ui thread and four tenths of the drawing thread, and with the phone short of
    // memory the launcher stopped answering (docs/research/ui-thread.md). a step changes the picture four times a
    // second, and between two steps nothing is drawn
    const levels = [0.8, 0.55, 0.35, 0.25, 0.35, 0.55, 0.8, 1];
    o.value = withRepeat(withSequence(...levels.map(v => withDelay(250, withTiming(v, { duration: 0 })))), -1);
    return () => cancelAnimation(o);
  }, [o, still]);
  const breathe = useAnimatedStyle(() => ({ opacity: o.value }));
  const size = { width: d.width * s, height: d.height * s };
  const box = `0 0 ${d.width} ${d.height}`;
  return (
    <View style={size}>
      <Svg {...size} viewBox={box} style={{ position: 'absolute', overflow: 'visible' }}>
        {t.pic ? (
          <>
            <Path d={d.paths.join('')} fill="#000" opacity={0.2} transform="translate(0 2.6)" />
            <Path d={d.paths.join('')} fill="#000" opacity={0.36} transform="translate(0 1.2)" />
          </>
        ) : null}
        <Path d={d.paths[0] + d.paths[1]} fill={t.over} />
        <Path d={d.paths[3] + d.paths[4]} fill={t.pic ? t.over : t.lab} />
      </Svg>
      <Animated.View style={[{ position: 'absolute' }, breathe]}>
        <Svg {...size} viewBox={box}>
          <Path d={d.paths[2]} fill={t.over} />
        </Svg>
      </Animated.View>
    </View>
  );
}

/** two panels with a seam, after the solari flip clock: the hour on one, the minutes on the other */
function Flaps({ hh, mm }: { hh: string; mm: string }) {
  const t = useTheme();
  const { s } = useLayout();
  return (
    <View style={{ flexDirection: 'row', gap: 8 * s }}>
      {[hh, mm].map((d, i) => (
        <View key={i} style={{ width: 104 * s, height: 88 * s, borderRadius: 16 * s, backgroundColor: t.sf, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 62 * s, lineHeight: 72 * s, letterSpacing: -1.5 * s, color: i ? t.lab : t.ink, includeFontPadding: false, fontVariant: ['tabular-nums'] }}>{d}</Text>
          <View style={{ position: 'absolute', left: 0, right: 0, top: 44 * s - 0.75, height: 1.5, backgroundColor: t.bg }} />
        </View>
      ))}
    </View>
  );
}

/**
 * the line under the clock, set in the same dots as the clock. no italics and no second typeface: the owner's call.
 * the dots shrink until a line fits its width; long text wraps onto more lines, up to `lines`.
 */
function DotLine({ text, width, lines, center }: { text: string; width: number; lines: number; center?: boolean }) {
  const t = useTheme();
  const { s } = useLayout();
  const rows = useMemo(() => {
    const clean = text.replace(/[·•]/g, '-').replace(/\s+/g, ' ').trim();
    const max = Math.max(6, Math.floor(width / 2.3 / 6)); // letters per line at the smallest dot that still reads
    const out: string[] = [];
    let cur = '';
    for (const w of clean.split(' ')) {
      if (cur && (cur + ' ' + w).length > max) {
        out.push(cur);
        cur = w;
      } else {
        cur = cur ? cur + ' ' + w : w;
      }
    }
    out.push(cur);
    return out.slice(0, lines);
  }, [text, width, lines]);
  const longest = Math.max(1, ...rows.map(r => r.length * 6 - 1));
  const pitch = Math.max(2, Math.min(2.3, width / longest)); // small: this line is a caption under the clock, not a second clock
  return (
    <View style={{ gap: pitch * 2.4 * s, alignItems: center ? 'center' : 'flex-start' }}>
      {rows.map((r, n) => {
        const d = dotText(r, pitch, pitch * (t.pic ? 0.47 : 0.38));
        return (
          <Svg key={n} width={d.width * s} height={d.height * s} viewBox={`0 0 ${d.width} ${d.height}`} style={{ overflow: 'visible' }}>
            {t.pic ? <Path d={d.paths.join('')} fill="#000" opacity={0.4} transform="translate(0 0.6)" /> : null}
            <Path d={d.paths.join('')} fill={t.pic ? t.over : t.lab} />
          </Svg>
        );
      })}
    </View>
  );
}

export type Mark = 'alarm' | 'timer' | 'torch' | 'charging';

/**
 * the top of the home: the clock, one line under it, and small marks that show only while true
 * (an alarm is set, a timer runs, the torch is on, the phone charges). the clock is the one hero of the screen
 */
export function Hero({ kind, now, line, marks, tall, bare }: { kind: ClockKind; now: Date; line: string; marks: Mark[]; tall: boolean; bare?: boolean }) {
  const t = useTheme();
  const { s } = useLayout();
  const two = (n: number) => String(n).padStart(2, '0');
  const hh = two(now.getHours());
  const mm = two(now.getMinutes());
  const clock = kind === 'flap' ? <Flaps hh={hh} mm={mm} /> : <Dots hh={hh} mm={mm} />;
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={`${hh}:${mm}, ${line}`} style={{ alignItems: 'center', gap: 18 * s }}>
      {clock}
      {bare ? null : (
      <View>
        <DotLine text={line} width={300} lines={tall ? 2 : 1} center />
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 9 * s, height: 15 * s, marginTop: 12 * s }}>
          {marks.map(m => (
            <Ic key={m} name={m === 'charging' ? 'bolt' : m} size={15 * s} color={t.pic ? t.over : t.lab} />
          ))}
        </View>
      </View>
      )}
    </View>
  );
}
