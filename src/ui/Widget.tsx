import React, { useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import Svg, { Path, Text as SvgText } from 'react-native-svg';
import { field, labelled, levels, sz, type WOut, type Wid } from '../lib/widgets';
import { clr } from '../lib/timer';
import { Disc } from './Disc';
import { Ic, Mono, useLayout, useTheme } from './kit';

// one cell is 76 units, gaps are 8. a dot field is drawn at a 9.6 pitch and scaled to its widget.
export const CELL = 76;
export const GAP = 8;
const PITCH = 9.6;
const R = [1.7, 2.4, 3.3, 3.3]; // off, mid, on, hot
const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

/** four paths, one per dot state, for a cols by rows field */
function paths(cols: number, rows: number, o: WOut, y = (r: number) => r * PITCH + 4.8): string[] {
  const d = ['', '', '', ''];
  for (let k = 0; k < cols * rows; k++) {
    const st = o.hot.has(k) ? 3 : o.on.has(k) ? 2 : o.mid.has(k) ? 1 : 0;
    d[st] += circle((k % cols) * PITCH + 4.8, y((k / cols) | 0), R[st]);
  }
  return d;
}

type Props = {
  x: Wid;
  o: WOut;
  title: string; // the song, for the disc
  playing: boolean;
  onTap: () => void;
  onHold: () => void;
  onSwipe: (dir: 1 | -1) => void;
};

export function Widget({ x, o, title, playing, onTap, onHold, onSwipe }: Props) {
  const t = useTheme();
  const { s } = useLayout();
  const [down, setDown] = useState(false);
  const w = (x.w * CELL + (x.w - 1) * GAP) * s;
  const h = (x.h * CELL + (x.h - 1) * GAP) * s;
  const f = field(x);
  const n = levels(x);
  const lab = labelled(x);

  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const held = useRef(false);
  const cb = useRef({ onTap, onHold, onSwipe });
  cb.current = { onTap, onHold, onSwipe };
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        held.current = false;
        setDown(true);
        clr(hold.current);
        hold.current = setTimeout(() => {
          held.current = true;
          setDown(false);
          cb.current.onHold();
        }, 380);
      },
      onPanResponderMove: (_, g) => {
        if (Math.hypot(g.dx, g.dy) > 12) {
          clr(hold.current);
          setDown(false);
        }
      },
      onPanResponderRelease: (_, g) => {
        clr(hold.current);
        setDown(false);
        if (held.current) {
          return;
        }
        if (Math.hypot(g.dx, g.dy) < 12) {
          cb.current.onTap();
        } else if (Math.abs(g.dx) > Math.abs(g.dy) && Math.abs(g.dx) > 40) {
          // only sideways swipes belong to a widget; up and down stay with the home
          cb.current.onSwipe(g.dx < 0 ? 1 : -1);
        }
      },
      onPanResponderTerminate: () => {
        clr(hold.current);
        setDown(false);
      },
    }),
  ).current;

  const fill = [t.dot, t.mid, t.ink, t.acc];
  const a11y = [x.k, o.label, o.t?.join(' ')].filter(Boolean).join(', ');
  const frame = {
    position: 'absolute' as const,
    left: x.c * (CELL + GAP) * s,
    top: x.r * (CELL + GAP) * s,
    width: w,
    height: h,
    transform: [{ scale: down ? 0.97 : 1 }],
  };

  if (x.k === 'music' && sz(x) === '2x2') {
    return (
      <View style={frame} {...pan.panHandlers} accessible accessibilityRole="button" accessibilityLabel={`music, ${playing ? 'pause' : 'play'}`}>
        <Disc playing={playing} size={160} title={title} />
      </View>
    );
  }

  let dots: React.ReactNode = null;
  if (f === 'rows') {
    // the four progress rows: a label and a percent above each line of 30 dots
    const d = paths(30, 4, o, r => r * 30 + 20);
    dots = (
      <Svg width={312 * s} height={(312 * 118) / 288 * s} viewBox="0 0 288 118">
        {[0, 1, 2, 3].map(r => (
          <React.Fragment key={r}>
            <SvgText x={0} y={r * 30 + 9} fontSize={8.5} fontFamily="monospace" fill={t.lab}>
              {o.t?.[r * 2] ?? ''}
            </SvgText>
            <SvgText x={288} y={r * 30 + 9} fontSize={8.5} fontFamily="monospace" fill={t.lab} textAnchor="end">
              {o.t?.[r * 2 + 1] ?? ''}
            </SvgText>
          </React.Fragment>
        ))}
        {d.map((p, st) => (p ? <Path key={st} d={p} fill={fill[st]} /> : null))}
      </Svg>
    );
  } else if (f && !o.icon) {
    const [cols, rows, width] = f;
    const d = paths(cols, rows, o);
    dots = (
      <Svg width={width * s} height={((width * rows) / cols) * s} viewBox={`0 0 ${cols * PITCH} ${rows * PITCH}`}>
        {d.map((p, st) => (p ? <Path key={st} d={p} fill={fill[st]} /> : null))}
      </Svg>
    );
  }
  const ink = o.lit ? '#111110' : t.ink;
  const icon = o.icon ? <Ic name={o.icon} size={28 * s} color={ink} /> : null;
  const pad = x.w === 2 && x.h === 1 ? { paddingHorizontal: 14 * s, paddingVertical: 10 * s } : { padding: 8 * s };

  return (
    <View
      {...pan.panHandlers}
      accessible
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityActions={n ? [{ name: 'increment' }, { name: 'decrement' }] : undefined}
      onAccessibilityAction={e => onSwipe(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
      style={[
        frame,
        pad,
        {
          borderRadius: x.w === 1 ? w / 2 : x.h === 1 ? 38 * s : 36 * s,
          backgroundColor: o.lit ? t.acc : t.sf,
          alignItems: lab ? 'flex-start' : 'center',
          justifyContent: lab ? 'flex-start' : 'center',
        },
      ]}>
      {dots}
      {icon}
      {lab && o.label ? (
        <Mono numberOfLines={1} style={{ position: 'absolute', left: (x.h === 1 ? 16 : 17) * s, right: 17 * s, bottom: (x.h === 1 ? 10 : 14) * s, fontSize: 11 * s, color: o.lit ? '#111110' : t.lab }}>
          {o.label}
        </Mono>
      ) : null}
      {n ? (
        <View pointerEvents="none" style={{ position: 'absolute', right: 9 * s, top: 0, bottom: 0, justifyContent: 'center', gap: 4 * s }}>
          {Array.from({ length: n }, (_, k) => (
            <View key={k} style={{ width: 4 * s, height: 4 * s, borderRadius: 2 * s, backgroundColor: k === (x.l ?? 0) ? t.ink : t.mut, opacity: k === (x.l ?? 0) ? 1 : 0.6 }} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
