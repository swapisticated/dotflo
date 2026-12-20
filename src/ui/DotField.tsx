import React, { useEffect, useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { H, N, W, type Face } from '../lib/faces';
import { clr } from '../lib/timer';
import { useLayout, useTheme } from './kit';

const PITCH = 12;
const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const CENTER = Array.from({ length: N }, (_, k) => [(k % W) * PITCH + 6, ((k / W) | 0) * PITCH + 6]);
// each dot joins one of four waves, so a change ripples instead of snapping
const WAVE = Array.from({ length: N }, (_, k) => (k * 7 + ((k / W) | 0) * 3) % 4);

// 0 off, 1 mid, 2 on, 3 hot
const target = (f: Face): Uint8Array => {
  const a = new Uint8Array(N);
  f.mid.forEach(k => (a[k] = 1));
  f.on.forEach(k => (a[k] = 2));
  f.hot.forEach(k => (a[k] = 3));
  return a;
};

const R = [2.3, 3.1, 4.2, 4.2];

type Props = {
  face: Face;
  label: string;
  onTap: (row: number) => void;
  onHold?: () => void;
  onSwipe: (dir: 1 | -1) => void;
  holdMs?: number;
};

export function DotField({ face, label, onTap, onHold, onSwipe, holdMs = 450 }: Props) {
  const t = useTheme();
  const { s } = useLayout();
  const [shown, setShown] = useState(() => target(face));
  const goal = useRef(target(face));
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    goal.current = target(face);
    timers.current.forEach(clearTimeout);
    timers.current = [0, 1, 2, 3].map(w =>
      setTimeout(() => {
        setShown(prev => {
          let same = true;
          const nx = prev.slice();
          for (let k = 0; k < N; k++) {
            if (WAVE[k] <= w && nx[k] !== goal.current[k]) {
              nx[k] = goal.current[k];
              same = false;
            }
          }
          return same ? prev : nx;
        });
      }, w * 55),
    );
    return () => timers.current.forEach(clearTimeout);
  }, [face]);

  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const held = useRef(false);
  const props = useRef({ onTap, onHold, onSwipe, s, holdMs });
  props.current = { onTap, onHold, onSwipe, s, holdMs };
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        held.current = false;
        clr(hold.current);
        if (props.current.onHold) {
          hold.current = setTimeout(() => {
            held.current = true;
            props.current.onHold?.();
          }, props.current.holdMs);
        }
      },
      onPanResponderMove: (_, g) => {
        if (Math.hypot(g.dx, g.dy) > 12) {
          clr(hold.current);
        }
      },
      onPanResponderRelease: (e, g) => {
        clr(hold.current);
        if (held.current) {
          return;
        }
        if (Math.hypot(g.dx, g.dy) < 12) {
          const row = (e.nativeEvent.locationY / (216 * props.current.s)) * H;
          props.current.onTap(Math.floor(row));
        } else if (Math.abs(g.dx) > Math.abs(g.dy) && Math.abs(g.dx) > 40) {
          props.current.onSwipe(g.dx < 0 ? 1 : -1);
        }
      },
      onPanResponderTerminate: () => clr(hold.current),
    }),
  ).current;

  const d = [0, 1, 2, 3].map(st => {
    let p = '';
    for (let k = 0; k < N; k++) {
      if (shown[k] === st) {
        p += circle(CENTER[k][0], CENTER[k][1], R[st]);
      }
    }
    return p;
  });
  const fill = [t.dot, t.mid, t.ink, t.acc];
  return (
    <View
      {...pan.panHandlers}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`display: ${label}`}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={e => onSwipe(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
      style={{ width: 324 * s, height: 216 * s }}>
      <Svg width={324 * s} height={216 * s} viewBox="0 0 324 216">
        {[0, 1, 2, 3].map(st => (d[st] ? <Path key={st} d={d[st]} fill={fill[st]} /> : null))}
      </Svg>
    </View>
  );
}
