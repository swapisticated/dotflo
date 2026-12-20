import React, { useRef, useState } from 'react';
import { SANS } from '../lib/theme';
import { Animated, PanResponder, View } from 'react-native';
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
  i: number;
  x: Wid;
  o: WOut;
  title: string; // the song, for the disc
  playing: boolean;
  onTap: () => void;
  onHold: () => void;
  onSwipe: (dir: 1 | -1) => void;
  edit?: boolean; // editing the home: a tap opens its sheet, a drag moves it
  sel?: boolean; // its sheet is open
  moving?: boolean; // being moved by tap
  onDrop?: (dc: number, dr: number) => void; // cells moved by a drag
};

function WidgetView({ x, o, title, playing, onTap, onHold, onSwipe, edit = false, sel = false, moving = false, onDrop }: Props) {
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
  const pos = useRef(new Animated.ValueXY()).current;
  const [lifted, setLifted] = useState(false);
  const cb = useRef({ onTap, onHold, onSwipe, onDrop, edit, s });
  cb.current = { onTap, onHold, onSwipe, onDrop, edit, s };
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        held.current = false;
        setDown(true);
        clr(hold.current);
        if (cb.current.edit) {
          return;
        }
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
          if (cb.current.edit) {
            setLifted(true);
            pos.setValue({ x: g.dx, y: g.dy });
          }
        }
      },
      onPanResponderRelease: (_, g) => {
        clr(hold.current);
        setDown(false);
        if (held.current) {
          return;
        }
        if (cb.current.edit && Math.hypot(g.dx, g.dy) >= 12) {
          // a drag: the nearest cell to where the widget was let go
          const step = (CELL + GAP) * cb.current.s;
          pos.setValue({ x: 0, y: 0 });
          setLifted(false);
          cb.current.onDrop?.(Math.round(g.dx / step), Math.round(g.dy / step));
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
        pos.setValue({ x: 0, y: 0 });
        setLifted(false);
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
    zIndex: lifted ? 3 : 0,
    opacity: moving ? 0.35 : 1,
    transform: [{ translateX: pos.x }, { translateY: pos.y }, { scale: down ? 0.97 : 1 }],
  };
  const radius = x.w === 1 ? w / 2 : x.h === 1 ? 38 * s : 36 * s;
  // while editing, a thin ring 3 units outside the edge; the selected one in the accent
  const ring = edit ? (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', left: -4 * s, top: -4 * s, right: -4 * s, bottom: -4 * s, borderRadius: radius + 4 * s, borderWidth: sel ? 2 : 1, borderColor: sel ? t.acc : t.ink + '47' }}
    />
  ) : null;

  if (x.k === 'music' && sz(x) === '2x2') {
    return (
      <Animated.View style={frame} {...pan.panHandlers} accessible accessibilityRole="button" accessibilityLabel={`music, ${playing ? 'pause' : 'play'}`}>
        <Disc playing={playing} size={160} title={title} />
        {ring}
      </Animated.View>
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
            <SvgText x={0} y={r * 30 + 9} fontSize={8.5} fontFamily={SANS} fill={t.lab}>
              {o.t?.[r * 2] ?? ''}
            </SvgText>
            <SvgText x={288} y={r * 30 + 9} fontSize={8.5} fontFamily={SANS} fill={t.lab} textAnchor="end">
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
    <Animated.View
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
          borderRadius: radius,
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
      {ring}
    </Animated.View>
  );
}

/** handlers come from the home and never change, so a widget redraws only when what it shows changes */
export const Widget = React.memo(
  WidgetView,
  (a, b) =>
    a.i === b.i &&
    a.x.k === b.x.k && a.x.c === b.x.c && a.x.r === b.x.r && a.x.w === b.x.w && a.x.h === b.x.h && a.x.l === b.x.l &&
    a.o.sig === b.o.sig &&
    a.edit === b.edit && a.sel === b.sel && a.moving === b.moving &&
    (a.x.k !== 'music' || (a.title === b.title && a.playing === b.playing)),
);
