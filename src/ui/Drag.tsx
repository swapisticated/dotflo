import React, { createContext, useContext, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { REMOVE, goes } from '../lib/carry';
import type { AppInfo } from '../lib/search';
import { SANS } from '../lib/theme';
import { AppButton, useLayout, useTheme } from './kit';

// an app is picked up and carried with the finger, the way every android home screen does it (the owner, after the
// first alpha: adding an app put it "in the first free place" and moving one went through a menu). hold an app on the
// home or in the app list: its card opens, as before. keep the finger down and move: the card goes, the icon comes
// with the finger, the place under it is marked, and it is put there on letting go.
// the icon that moves is one view and it moves on the ui thread (CLAUDE.md 1b): javascript hears of the start, of
// the first movement and of the end, never of the way between.

export type Slot = { kind: 't' | 'd'; i: number };
/** where the home's places are, in the window's own pixels. the home says so (Home.tsx); the finger is read against it */
export type Geo = { left: number; base: number; tile: number; step: number; cols: number; max: number; dockTop: number; dock: number; right: number };
const NO_GEO: Geo = { left: 0, base: 0, tile: 0, step: 1, cols: 4, max: 0, dockTop: 0, dock: 0, right: 0 };

type Ctl = {
  x: SharedValue<number>;
  y: SharedValue<number>;
  on: SharedValue<number>; // a finger holds an app
  moved: SharedValue<number>; // and has carried it away from where it was
  over: SharedValue<number>; // the place under the finger: -1 none, 0 to 15 the apps, 100 and 101 the dock's two keys, 200 "remove"
  from: SharedValue<number>; // where the app was: the same numbers, -1 for the app list
  occ: SharedValue<number[]>; // which of the sixteen places hold an app
  keep: SharedValue<number>; // let go, and the home has not been drawn again yet: the tiles stay where they moved to
  geo: SharedValue<Geo>;
  begin: (a: AppInfo, from: Slot | null) => void;
  lift: () => void;
  drop: (over: number) => void;
};
const DragCtx = createContext<Ctl | null>(null);
export const useDragGeo = () => useContext(DragCtx)?.geo;
/** to say which app a hold has picked up, for a view that works that out itself (the drum) */
export const useCarryBegin = () => useContext(DragCtx)?.begin;

export { goes };
/** which place is under a point. top: above this line is "remove", for an app that came from the home */
function hit(x: number, y: number, g: Geo, top: number): number {
  'worklet';
  if (y < top) {
    return REMOVE;
  }
  if (y >= g.dockTop && y <= g.dockTop + g.dock) {
    if (x >= g.left && x <= g.left + g.dock) {
      return 100;
    }
    if (x >= g.right - g.dock && x <= g.right) {
      return 101;
    }
    return -1;
  }
  if (g.max < 1 || y > g.base || x < g.left - g.step * 0.2) {
    return -1;
  }
  const col = Math.floor((x - g.left) / g.step);
  const row = Math.floor((g.base - y) / g.step); // the first row is the lowest
  const i = row * g.cols + col;
  return col >= 0 && col < g.cols && i >= 0 && i < g.max ? i : -1;
}

/** the code of a place as a slot of the home */
export const slotOf = (over: number): Slot | null => (over < 0 || over >= REMOVE ? null : over >= 100 ? { kind: 'd', i: over - 100 } : { kind: 't', i: over });
const codeOf = (s: Slot | null) => (!s ? -1 : s.kind === 'd' ? 100 + s.i : s.i);

/**
 * the thing that carries. made once, at the root: `lift` is told when an app leaves its place (close the card and the
 * app list), `drop` where it was let go. returns what to wrap the app in, and the icon that follows the finger
 */
export function useCarry(onLift: () => void, onDrop: (a: AppInfo, from: Slot | null, to: Slot | null, remove: boolean) => void) {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const on = useSharedValue(0);
  const moved = useSharedValue(0);
  const over = useSharedValue(-1);
  const from = useSharedValue(-1);
  const occ = useSharedValue<number[]>([]);
  const keep = useSharedValue(0);
  const geo = useSharedValue<Geo>(NO_GEO);
  const [held, setHeld] = useState<AppInfo | null>(null);
  const now = useRef<{ a: AppInfo; from: Slot | null } | null>(null);
  const fns = useRef({ onLift, onDrop });
  fns.current = { onLift, onDrop };
  const ctl = useMemo<Ctl>(
    () => ({
      x, y, on, moved, over, from, occ, keep, geo,
      begin: (a, at) => {
        now.current = { a, from: at };
        from.value = codeOf(at);
        setHeld(a);
      },
      lift: () => fns.current.onLift(),
      drop: o => {
        const c = now.current;
        now.current = null;
        c && fns.current.onDrop(c.a, c.from, slotOf(o), o === REMOVE);
        // the tiles that moved aside are let go only once the home has been drawn with the new order: they are then
        // already where they stood, and nothing jumps
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            keep.value = 0;
            moved.value = 0;
            over.value = -1;
          }),
        );
      },
    }),
    [x, y, on, moved, over, from, occ, keep, geo],
  );
  return { ctl, ghost: <Ghost ctl={ctl} app={held} /> };
}
export const CarryProvider = DragCtx.Provider;

/** the icon under the finger, and a ring on the place it would go to */
function Ghost({ ctl, app }: { ctl: Ctl; app: AppInfo | null }) {
  const t = useTheme();
  const { s, top } = useLayout();
  const d = 66 * s;
  const icon = useAnimatedStyle(() => ({
    opacity: ctl.on.value * ctl.moved.value,
    transform: [{ translateX: ctl.x.value - d / 2 }, { translateY: ctl.y.value - d * 0.9 }, { scale: 1.12 }],
  }));
  const ring = useAnimatedStyle(() => {
    const g = ctl.geo.value;
    const o = ctl.over.value;
    const dock = o >= 100;
    const size = dock ? g.dock : g.tile;
    const left = dock ? (o === 100 ? g.left : g.right - g.dock) : g.left + (o % g.cols) * g.step;
    const top = dock ? g.dockTop : g.base - Math.floor(o / g.cols) * g.step - g.tile;
    return { opacity: o >= 0 && o < REMOVE && ctl.moved.value ? 1 : 0, width: size, height: size, borderRadius: dock ? size / 2 : size * 0.3, transform: [{ translateX: left }, { translateY: top }] };
  });
  // "remove", at the top, while an app from the home is carried: let it go there and it is off the home
  const rm = useAnimatedStyle(() => ({ opacity: withTiming(ctl.on.value && ctl.moved.value && ctl.from.value >= 0 ? 1 : 0, { duration: 120 }), backgroundColor: ctl.over.value === REMOVE ? t.ink : t.sf }));
  const rmText = useAnimatedStyle(() => ({ color: ctl.over.value === REMOVE ? t.bg : t.ink }));
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
      <Animated.View style={[{ position: 'absolute', alignSelf: 'center', top: top + 34 * s, height: 44 * s, paddingHorizontal: 22 * s, borderRadius: 22 * s, justifyContent: 'center' }, rm]}>
        <Animated.Text style={[{ fontFamily: SANS, fontSize: 15 * s }, rmText]}>remove</Animated.Text>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, borderWidth: 1.5, borderColor: t.ink }, ring]} />
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: d, height: d }, icon]}>{app ? <AppButton app={app} size={66} tile onPress={() => {}} /> : null}</Animated.View>
    </View>
  );
}

/**
 * the gesture: a finger held still for a moment, then anything it does. `start` is told where it came down (in the
 * window, and in the view itself) and answers with the app held there, or nothing
 */
export function useCarryGesture(start: (ax: number, ay: number, lx: number, ly: number) => void) {
  const c = useContext(DragCtx);
  const { s, top } = useLayout();
  const band = top + 100 * s; // above this line is "remove"
  const fn = useRef(start);
  fn.current = start;
  return useMemo(() => {
    if (!c) {
      return null;
    }
    const begin = (ax: number, ay: number, lx: number, ly: number) => fn.current(ax, ay, lx, ly);
    // the worklets below take the values and two plain functions, not the whole of `c`
    const lift = () => c.lift();
    const drop = (o: number) => c.drop(o);
    const { x, y, on, moved, over, geo, from, keep } = c;
    return Gesture.Pan()
      .activateAfterLongPress(380)
      .maxPointers(1)
      .onStart(e => {
        x.value = e.absoluteX;
        y.value = e.absoluteY;
        moved.value = 0;
        over.value = -1;
        on.value = 1;
        runOnJS(begin)(e.absoluteX, e.absoluteY, e.x, e.y);
      })
      .onUpdate(e => {
        x.value = e.absoluteX;
        y.value = e.absoluteY;
        if (!moved.value && Math.hypot(e.translationX, e.translationY) > 14) {
          moved.value = 1;
          runOnJS(lift)();
        }
        if (moved.value) {
          over.value = hit(e.absoluteX, e.absoluteY, geo.value, from.value >= 0 ? band : -1);
        }
      })
      .onEnd(() => {
        if (moved.value) {
          keep.value = 1;
          runOnJS(drop)(over.value);
        }
      })
      .onFinalize(() => {
        on.value = 0;
        if (!keep.value) {
          moved.value = 0;
          over.value = -1;
        }
      });
  }, [c, band]);
}

/** one app that can be held and carried. onHold: what a hold did before there was carrying (the card) */
export function Carried({ app, from, onHold, children }: { app: AppInfo; from: Slot | null; onHold: () => void; children: React.ReactNode }) {
  const c = useContext(DragCtx);
  const g = useCarryGesture(() => {
    c?.begin(app, from);
    onHold();
  });
  return g ? (
    <GestureDetector gesture={g}>
      <View collapsable={false}>{children}</View>
    </GestureDetector>
  ) : (
    <>{children}</>
  );
}

/**
 * a place among the apps of the home. while an app is carried over another place its app moves aside to where it
 * would go (`goes`), and the place the carried app left is empty. a tile moves only when the place under the finger
 * changes, not with the finger
 */
export function Place({ i, style, children }: { i: number; style: object; children: React.ReactNode }) {
  const c = useContext(DragCtx);
  const move = useAnimatedStyle(() => {
    if (!c || !(c.on.value || c.keep.value) || !c.moved.value) {
      return { opacity: 1, transform: [{ translateX: 0 }, { translateY: 0 }] };
    }
    const g = c.geo.value;
    const to = goes(i, c.from.value, c.over.value, c.occ.value, g.max);
    const p = to < 0 ? i : to;
    return {
      opacity: c.from.value === i ? 0 : 1,
      transform: [
        { translateX: withTiming(((p % g.cols) - (i % g.cols)) * g.step, { duration: 150 }) },
        { translateY: withTiming(-(Math.floor(p / g.cols) - Math.floor(i / g.cols)) * g.step, { duration: 150 }) },
      ],
    };
  });
  return <Animated.View style={[style, move]}>{children}</Animated.View>;
}
/** the home tells which of its places hold an app */
export const useDragOcc = () => useContext(DragCtx)?.occ;
