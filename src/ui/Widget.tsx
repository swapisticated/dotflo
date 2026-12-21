import React, { useRef, useState } from 'react';
import { Animated, PanResponder, View } from 'react-native';
import type { Data } from '../lib/instr';
import { clr } from '../lib/timer';
import { nameOf, type Wid } from '../lib/widgets';
import { Instrument, drags, type Drag, type Tap } from './Instruments';
import { gesture, useLayout, useTheme } from './kit';

// one cell is 76 units, gaps are 8
export const CELL = 76;
export const GAP = 8;

type Props = {
  i: number;
  x: Wid;
  d: Data;
  sig: string; // everything this widget shows, as one string: it is drawn again only when this changes
  onTap: (i: number, x: number, y: number) => void; // where in the widget, in units
  onHold: (i: number) => void;
  onSwipe: (i: number, dir: 1 | -1) => void;
  onDrag: (i: number, g: Drag, done: boolean) => void; // a drag that belongs to the instrument: tuning, winding, a fader
  edit?: boolean; // editing the home: a tap opens its sheet, a drag moves it
  sel?: boolean; // its sheet is open
  moving?: boolean; // being moved by tap
  onDrop?: (i: number, dc: number, dr: number) => void; // cells moved by a drag
};

/** does this movement belong to the instrument? the day scales take sideways drags, the dial only ones that start on its rim */
const claims = (x: Wid, g: Drag) => {
  const dx = g.x - g.x0;
  const dy = g.y - g.y0;
  if (x.k === 'day') {
    return Math.abs(dx) > Math.abs(dy);
  }
  if (x.k === 'music') {
    return Math.hypot(g.x0 - 80, g.y0 - 80) > 52;
  }
  return true;
};

function WidgetView({ i, x, d, onTap, onHold, onSwipe, onDrag, edit = false, sel = false, moving = false, onDrop }: Props) {
  const t = useTheme();
  const { s } = useLayout();
  const [down, setDown] = useState(false);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [tap, setTap] = useState<Tap | null>(null);
  const w = (x.w * CELL + (x.w - 1) * GAP) * s;
  const h = (x.h * CELL + (x.h - 1) * GAP) * s;

  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const held = useRef(false);
  const start = useRef({ x: 0, y: 0 });
  const mine = useRef(false); // this touch became a drag of the instrument
  const pos = useRef(new Animated.ValueXY()).current;
  const [lifted, setLifted] = useState(false);
  const cb = useRef({ i, x, onTap, onHold, onSwipe, onDrag, onDrop, edit, s });
  cb.current = { i, x, onTap, onHold, onSwipe, onDrag, onDrop, edit, s };
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: e => {
        const c = cb.current;
        held.current = false;
        mine.current = false;
        start.current = { x: e.nativeEvent.locationX / c.s, y: e.nativeEvent.locationY / c.s };
        setDown(true);
        clr(hold.current);
        if (c.edit) {
          return;
        }
        hold.current = setTimeout(() => {
          held.current = true;
          setDown(false);
          cb.current.onHold(cb.current.i);
        }, 380);
      },
      onPanResponderMove: (_, g) => {
        const c = cb.current;
        const far = Math.hypot(g.dx, g.dy);
        if (c.edit) {
          if (far > 12) {
            setDown(false);
            setLifted(true);
            pos.setValue({ x: g.dx, y: g.dy });
          }
          return;
        }
        if (held.current) {
          return;
        }
        const at: Drag = { x: start.current.x + g.dx / c.s, y: start.current.y + g.dy / c.s, x0: start.current.x, y0: start.current.y };
        if (!mine.current && far > 6 && drags(c.x) && claims(c.x, at)) {
          mine.current = true;
          gesture.busy = true;
          clr(hold.current);
          setDown(false);
        }
        if (mine.current) {
          setDrag(at);
          c.onDrag(c.i, at, false);
        } else if (far > 12) {
          clr(hold.current);
          setDown(false);
        }
      },
      onPanResponderRelease: (_, g) => {
        const c = cb.current;
        clr(hold.current);
        setDown(false);
        gesture.busy = false;
        if (held.current) {
          return;
        }
        if (mine.current) {
          mine.current = false;
          setDrag(null);
          c.onDrag(c.i, { x: start.current.x + g.dx / c.s, y: start.current.y + g.dy / c.s, x0: start.current.x, y0: start.current.y }, true);
          return;
        }
        if (c.edit && Math.hypot(g.dx, g.dy) >= 12) {
          // a drag: the nearest cell to where the widget was let go
          const step = (CELL + GAP) * c.s;
          pos.setValue({ x: 0, y: 0 });
          setLifted(false);
          c.onDrop?.(c.i, Math.round(g.dx / step), Math.round(g.dy / step));
          return;
        }
        if (Math.hypot(g.dx, g.dy) < 12) {
          const p = start.current;
          setTap(o => ({ x: p.x, y: p.y, n: (o?.n ?? 0) + 1 }));
          c.onTap(c.i, p.x, p.y);
        } else if (Math.abs(g.dx) > Math.abs(g.dy) && Math.abs(g.dx) > 40) {
          // only sideways swipes belong to a widget; up and down stay with the home
          c.onSwipe(c.i, g.dx < 0 ? 1 : -1);
        }
      },
      onPanResponderTerminate: () => {
        clr(hold.current);
        setDown(false);
        setDrag(null);
        mine.current = false;
        gesture.busy = false;
        pos.setValue({ x: 0, y: 0 });
        setLifted(false);
      },
    }),
  ).current;

  const radius = (x.w === 4 ? 30 : x.w === 2 && x.h === 2 ? 36 : 38) * s;
  return (
    <Animated.View
      {...pan.panHandlers}
      accessible
      accessibilityRole="button"
      accessibilityLabel={nameOf(x)}
      style={{
        position: 'absolute',
        left: x.c * (CELL + GAP) * s,
        top: x.r * (CELL + GAP) * s,
        width: w,
        height: h,
        zIndex: lifted ? 3 : 0,
        opacity: moving ? 0.35 : 1,
        transform: [{ translateX: pos.x }, { translateY: pos.y }, { scale: down ? 0.97 : 1 }],
      }}>
      {/* the instrument takes no touches of its own, so a touch is always measured from the widget's corner */}
      <View pointerEvents="none" style={{ flex: 1 }}>
        <Instrument x={x} d={d} drag={drag} tap={tap} />
      </View>
      {/* while editing, a thin ring 3 units outside the edge; the selected one in the accent */}
      {edit ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: -4 * s, top: -4 * s, right: -4 * s, bottom: -4 * s, borderRadius: radius + 4 * s, borderWidth: sel ? 2 : 1, borderColor: sel ? t.acc : t.ink + '47' }} />
      ) : null}
    </Animated.View>
  );
}

/** handlers come from the home and never change, so a widget redraws only when what it shows changes */
export const Widget = React.memo(
  WidgetView,
  (a, b) =>
    a.i === b.i &&
    a.x.k === b.x.k && a.x.c === b.x.c && a.x.r === b.x.r && a.x.w === b.x.w && a.x.h === b.x.h && a.x.l === b.x.l &&
    a.sig === b.sig &&
    a.edit === b.edit && a.sel === b.sel && a.moving === b.moving,
);
