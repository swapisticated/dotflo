import React, { useRef, useState } from 'react';
import { Animated, PanResponder, View } from 'react-native';
import type { Data } from '../lib/instr';
import { clr } from '../lib/timer';
import { nameOf, type Wid } from '../lib/widgets';
import { Instrument, drags, type Drag, type Tap } from './Instruments';
import { gesture, noteHeld, useLayout, useTheme, LayoutCtx } from './kit';

// one cell is 76 units, gaps are 8
// on the home a cell is 66 with gaps of 16 and margins of 24: room between things. every instrument is drawn for a cell of
// 76 with gaps of 8, so each one is drawn whole at the scale that fits its place (a touch is turned back the same way)
export const CELL = 66;
export const GAP = 16;
const span = (n: number, cell: number, gap: number) => n * cell + (n - 1) * gap;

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
  onCarry?: (i: number) => void; // held, then dragged: its card closes and the widget goes with the finger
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

function WidgetView({ i, x, d, onTap, onHold, onSwipe, onDrag, edit = false, sel = false, moving = false, onDrop, onCarry }: Props) {
  const t = useTheme();
  const layout = useLayout();
  const { s } = layout;
  const [down, setDown] = useState(false);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [tap, setTap] = useState<Tap | null>(null);
  const w = span(x.w, CELL, GAP) * s;
  const h = span(x.h, CELL, GAP) * s;
  // the instrument's own size, and how much of it one unit of the home is. it is centred: a strip may reach a little into the gaps
  const nw = span(x.w, 76, 8);
  const nh = span(x.h, 76, 8);
  const k = Math.max(w / s / nw, h / s / nh);
  const ox = (w / s - nw * k) / 2;
  const oy = (h / s - nh * k) / 2;
  const inner = React.useMemo(() => ({ ...layout, s: s * k }), [layout, s, k]);

  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const held = useRef(false);
  const start = useRef({ x: 0, y: 0 });
  const mine = useRef(false); // this touch became a drag of the instrument
  const pos = useRef(new Animated.ValueXY()).current;
  const [lifted, setLifted] = useState(false);
  const cb = useRef({ i, x, onTap, onHold, onSwipe, onDrag, onDrop, onCarry, edit, s, k, ox, oy });
  cb.current = { i, x, onTap, onHold, onSwipe, onDrag, onDrop, onCarry, edit, s, k, ox, oy };
  const self = useRef<React.ComponentRef<typeof View>>(null);
  const carry = useRef(false);
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: e => {
        const c = cb.current;
        held.current = false;
        mine.current = false;
        start.current = { x: (e.nativeEvent.locationX / c.s - c.ox) / c.k, y: (e.nativeEvent.locationY / c.s - c.oy) / c.k };
        setDown(true);
        clr(hold.current);
        if (c.edit) {
          return;
        }
        hold.current = setTimeout(() => {
          held.current = true;
          carry.current = false;
          setDown(false);
          noteHeld(self.current, () => cb.current.onHold(cb.current.i));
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
          // held and then moved: as on other launchers the card closes and the widget follows the finger
          if (far > 16 * c.s) {
            if (!carry.current) {
              carry.current = true;
              c.onCarry?.(c.i);
              setLifted(true);
            }
            pos.setValue({ x: g.dx, y: g.dy });
          }
          return;
        }
        const at: Drag = { x: start.current.x + g.dx / c.s / c.k, y: start.current.y + g.dy / c.s / c.k, x0: start.current.x, y0: start.current.y };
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
          if (carry.current) {
            carry.current = false;
            pos.setValue({ x: 0, y: 0 });
            setLifted(false);
            const step = (CELL + GAP) * c.s;
            c.onDrop?.(c.i, Math.round(g.dx / step), Math.round(g.dy / step));
          }
          return;
        }
        if (mine.current) {
          mine.current = false;
          setDrag(null);
          c.onDrag(c.i, { x: start.current.x + g.dx / c.s / c.k, y: start.current.y + g.dy / c.s / c.k, x0: start.current.x, y0: start.current.y }, true);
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
      ref={self}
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
      <View pointerEvents="none" style={{ position: 'absolute', left: ox * s, top: oy * s, width: nw * k * s, height: nh * k * s }}>
        <LayoutCtx.Provider value={inner}>
          <Instrument x={x} d={d} drag={drag} tap={tap} />
        </LayoutCtx.Provider>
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
