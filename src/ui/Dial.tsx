import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, PixelRatio, Pressable, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useCarryBegin, useCarryGesture } from './Drag';
import Animated, { runOnJS, useAnimatedReaction, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { fitName, dotText } from '../lib/dots';
import type { AppInfo } from '../lib/search';
import { useStore } from '../lib/store';
import { AppButton, buzz, useLayout, useTheme } from './kit';
import { Rail, placeOf, type Letters } from './Rail';

// the app list as a display and a knob.
// the idea is from the first device mock (design/device.html): names in dots one under the other, the one in the
// middle bright, the others fainter the further they are, rolling like a drum as a knob turns. the owner asked for the
// idea to be made part of this app list, not for the mock to be set down in it. so here it is built from what the
// list already has:
//   no box             the names stand straight on the page, like every other view of the list. no frame, no card,
//                      no drawn machine around them: the owner asked for the way the list is drawn, not for the device
//   the whole height   the drum fills the list's place, nine or eleven names
//   most used first    the drum starts on the apps opened most, under a dot on the rail, then a to z. the first one is
//                      in the middle as it comes up, so the usual app is one tap on the knob away
//   the ends           empty above the first name and under the last (it once showed the other end there: the owner
//                      could see names he could not reach)
//   the icon           the app in the middle has its icon beside it: people know apps by icon
//   the alphabet       the same rail as every other view stands at the right and jumps the drum to a letter
//   the knob           sits in the bottom row beside the search field, where the close key is in the other views,
//                      and is the size of the dock's keys. it is drawn by the app list (see `Knob`)
//   fingers            the drum can be rolled directly, a tap on a name brings it to the middle, a tap on the middle
//                      or on the knob opens it
// by the rules of CLAUDE.md 1b: every name is drawn once in one tall column. the rolling is android's own scrolling,
// which stops on a name by itself: no javascript runs to move it (the first version moved it from javascript and
// stuttered). the fading is two fixed shades over it. a new name in the middle draws one small icon and nothing else.

export type DialCell = { key: string; label: string; app: AppInfo; badge?: boolean; used?: boolean; onPress: () => void; onLong?: () => void };
/** what the knob can ask of the drum. the app list holds it and hands it to both */
export type DialCtl = { turn: (rows: number) => void; settle: () => void; open: () => void; hold: () => void; seen: (i: number) => void; spin: () => void };
export const newDialCtl = (): DialCtl => ({ turn: () => {}, settle: () => {}, open: () => {}, hold: () => {}, seen: () => {}, spin: () => {} });

const ROW = 44; // from one name to the next, at the medium size
// the three sizes the names and the icons can be set to (settings, app list)
const TEXT = { s: 2.5, m: 3, l: 3.6 }; // dot to dot in a name
export const ICON = { s: 0.82, m: 1, l: 1.22 };
const ROOM = 216; // how wide a name may be: from the icon to the alphabet at the edge
/** large names stand further apart; small ones keep the medium distance, so a thumb still hits one */
export const rowOf = (size: 's' | 'm' | 'l') => ROW * Math.max(1, TEXT[size] / TEXT.m);
// the fade of one half of the drum, from its far end (0) to the middle name (1): where, for `n` names shown, and how dark
const FADE: [(n: number) => number, number][] = [
  [() => 0, 0.95],
  [() => 0.44, 0.74],
  [n => 1 - 6 / n, 0.46],
  [n => 1 - 2.6 / n, 0.34],
  [n => 1 - 1 / n, 0.04],
  [() => 1, 0.04],
];
/** one touch handler around all the names, not one per name: a hold on any of them picks the app up */
const Names = ({ gesture, children }: { gesture: ReturnType<typeof useCarryGesture>; children: React.ReactNode }) =>
  gesture ? (
    <GestureDetector gesture={gesture}>
      <View collapsable={false}>{children}</View>
    </GestureDetector>
  ) : (
    <>{children}</>
  );

/** one name in dots. drawn once and never again. a tap brings it to the middle, or opens it when it is there */
const Name = React.memo(function Name({ label, color, s, i, tap, row, pitch }: { label: string; color: string; s: number; i: number; tap: (i: number) => void; row: number; pitch: number }) {
  const g = useMemo(() => {
    const f = fitName(label, pitch, ROOM);
    return dotText(f.text, f.pitch, f.pitch * 0.4);
  }, [label, pitch]);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => tap(i)} style={{ height: row, justifyContent: 'center', paddingLeft: 72 * s }}>
      {/* a name is a hundred small circles. kept as one flat picture on the graphics card, so rolling past it moves a
          picture and does not draw the circles again on every frame (measured: that was what made the drum stutter) */}
      <View style={{ width: g.width * s, height: g.height * s }}>
        <Svg width={g.width * s} height={g.height * s} viewBox={`0 0 ${Math.max(1, g.width)} ${g.height}`}>
          <Path d={g.paths.join('')} fill={color} />
        </Svg>
      </View>
    </Pressable>
  );
});

/** the icon of the app in the middle. it holds which app that is itself, so a new name in the middle draws this and nothing else */
const Mid = React.forwardRef(function Mid({ cells, top }: { cells: DialCell[]; top: number }, ref: React.Ref<{ set: (i: number) => void }>) {
  const t = useTheme();
  const { s } = useLayout();
  const k = ICON[useStore(st => st.listIcon)];
  const [at, setAt] = useState(0);
  React.useImperativeHandle(ref, () => ({ set: setAt }), []);
  const here = cells[Math.min(at, cells.length - 1)];
  return here ? (
    <View pointerEvents="none" style={{ position: 'absolute', left: (20 - (k - 1) * 20) * s, top: top - (k - 1) * 20 * s }}>
      <AppButton app={here.app} round size={40 * k} glyph={28 * k} label={here.label} badge={here.badge} badgeRing={t.bg} flat />
    </View>
  ) : null;
});

/** `y` is how far the drum has rolled. the app list holds it and the knob reads it, so the knob's mark turns with the drum */
export const Dial = React.memo(function Dial({ cells, height, ctl, y, top, foot }: { cells: DialCell[]; height: number; ctl: DialCtl; y: SharedValue<number>; top?: React.ReactNode; foot?: React.ReactNode }) {
  const t = useTheme();
  const { s } = useLayout();
  const rail = useStore(st => st.rail);
  const text = useStore(st => st.listText);
  const n = cells.length;
  // an odd number of names, as many as fit
  // the rows share the room exactly, so the drum reaches from the head to the search field with nothing left over.
  // a row is then a little more or less than ROW. ponytail: the knob still turns by ROW, a third of a percent off at most
  const fit = Math.round(height / (rowOf(text) * s));
  const shown = Math.max(5, fit % 2 ? fit : fit - 1);
  const tall = height;
  // a row is a whole number of the screen's pixels: android snaps the drum by whole pixels, and with a part of a
  // pixel left over on every row the drum stood further off its name the further down the list it was
  const px = PixelRatio.get();
  const row = Math.floor((height / shown) * px) / px;
  const list = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  const mid = useRef<{ set: (i: number) => void }>(null);
  const inView = useSharedValue(0); // the rail's lit letter
  const live = useRef({ at: 0, n, cells, row });
  live.current = { ...live.current, n, cells, row };

  // where each letter starts, for the rail
  const letters: Letters = useMemo(() => {
    const out: Letters = [];
    cells.forEach((c, i) => {
      const l = c.used ? '•' : /[a-z]/i.test(c.label[0] ?? '') ? c.label[0].toUpperCase() : '#';
      if (!out.some(x => x.l === l)) {
        out.push({ l, row: i });
      }
    });
    return out;
  }, [cells]);
  const lettersRef = useRef(letters);
  lettersRef.current = letters;

  // the rolling is android's own scrolling, which stops on a name by itself. where it is stays on the ui thread (`y`).
  // javascript hears only when a new name reaches the middle: a tick, the icon beside it and on the knob, the lit letter
  const heard = (k: number) => {
    const c = live.current;
    if (k !== c.at && k < c.n) {
      c.at = k;
      buzz(12);
      mid.current?.set(k);
      ctl.seen(k);
      inView.value = placeOf(lettersRef.current, k);
    }
  };
  // a drum that has just come up stands on its first name
  useEffect(() => {
    y.value = 0;
    ctl.seen(0);
  }, [y, ctl]);
  const upper = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, y.value / (2 * row))) }));
  // the same at the other end: under the last name is the foot, and it must not be dimmed either
  const end = (n - 1) * row;
  const lower = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, (end - y.value) / (2 * row))) }));
  const onScroll = useAnimatedScrollHandler(e => {
    y.value = e.contentOffset.y;
  });
  useAnimatedReaction(
    () => Math.max(0, Math.round(y.value / row)),
    (k, was) => k !== was && runOnJS(heard)(k),
  );
  const to = (i: number, glide: boolean) => list.current?.scrollTo({ y: Math.max(0, Math.min(live.current.n - 1, i)) * live.current.row, animated: glide });
  // when a row gets taller or shorter (the size setting, the keyboard) the drum would stand between two names, the icon
  // beside neither: put it back on the name it was on
  useEffect(() => {
    const id = setTimeout(() => to(live.current.at, false), 0);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row]);
  // the knob: while it turns the drum rolls with the finger, by parts of a name; let go and it comes to rest on one
  const from = useRef<number | null>(null);
  ctl.turn = rows => {
    from.current ??= y.value;
    list.current?.scrollTo({ y: Math.max(0, Math.min((live.current.n - 1) * live.current.row, from.current + rows * live.current.row)), animated: false });
  };
  ctl.settle = () => {
    from.current = null;
    to(Math.round(y.value / live.current.row), true);
  };
  // to a name picked by chance, for the one who cannot pick (Foot.tsx)
  ctl.spin = () => to(Math.floor(Math.random() * live.current.n), true);
  ctl.open = () => live.current.cells[live.current.at]?.onPress();
  ctl.hold = () => live.current.cells[live.current.at]?.onLong?.();
  const tap = useRef((i: number) => (i === live.current.at ? live.current.cells[i]?.onPress() : to(i, true))).current;
  // a hold on any name opens that app's card, as a hold on an app does everywhere else (only the knob had it)
  const hold = useRef((i: number) => live.current.cells[i]?.onLong?.()).current;
  const carryBegin = useCarryBegin();
  const carry = useCarryGesture((_ax, _ay, _lx, ly) => {
    const i = Math.floor(ly / live.current.row);
    const c = live.current.cells[i];
    if (c) {
      carryBegin?.(c.app, null);
      hold(i);
    }
  });

  // empty above the first name and under the last: nothing is shown that cannot be reached
  const pad = (tall - row) / 2;
  // the names are drawn a block at a time, the first screen at once: all of them in one go held the phone for 2.5 s
  // (measured, 180 names). the room of those not drawn yet is kept, so the drum is its full length from the start
  const [drawn, setDrawn] = useState(shown + 4);
  useEffect(() => {
    if (drawn >= n) {
      return;
    }
    const id = setTimeout(() => setDrawn(d => d + 16), 40);
    return () => clearTimeout(id);
  }, [drawn, n]);

  return (
    <View style={{ height, justifyContent: 'flex-end' }}>
      <View style={{ height: tall, overflow: 'hidden' }}>
        <Animated.ScrollView
          ref={list}
          accessibilityLabel="apps"
          showsVerticalScrollIndicator={false}
          snapToInterval={row}
          decelerationRate="fast"
          scrollEventThrottle={16}
          onScroll={onScroll}
          overScrollMode="never">
          {/* the room above the first name is not left empty: the app list puts its keys there (most used, new).
              they are part of the drum's page, so they roll away with the first turn */}
          <View style={{ height: pad, overflow: 'hidden' }}>{top}</View>
          {/* one gesture for all the names, not one each: a hold on a name opens its card, a hold and a move carries
              the app to the home (Drag.tsx). which name it is comes from how far down the block the finger is */}
          <Names gesture={carry}>
            {cells.slice(0, drawn).map((c, i) => (
              <Name key={c.key} label={c.label} color={t.ink} s={s} i={i} tap={tap} row={row} pitch={TEXT[text]} />
            ))}
          </Names>
          {drawn < n ? <View style={{ height: (n - drawn) * row }} /> : null}
          {/* the room under the last name, the same way: the app list puts something small there to look at */}
          <View style={{ height: pad, overflow: 'hidden' }}>{foot}</View>
        </Animated.ScrollView>
        {/* the fading: fixed shades in the page's own colour over the drum, one above the middle name and one under it.
            the middle name is clear, its neighbours are a third dimmer across a soft edge (so the middle one is plainly
            the one chosen), then a little more with every name, almost all at the two ends.
            the upper one is not there while the drum stands at its start: above the first name are the keys, and they
            must not be dimmed. it comes in over the first two names (one view, on the ui thread) */}
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0 }, upper]}>
          <Svg width={360 * s} height={tall / 2}>
            <Defs>
              <LinearGradient id="dialUp" x1="0" y1="0" x2="0" y2="1">
                {FADE.map(([at, o], k) => (
                  <Stop key={k} offset={at(shown)} stopColor={t.bg} stopOpacity={o} />
                ))}
              </LinearGradient>
            </Defs>
            <Rect x={0} y={0} width={360 * s} height={tall / 2} fill="url(#dialUp)" />
          </Svg>
        </Animated.View>
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: tall / 2 }, lower]}>
        <Svg width={360 * s} height={tall / 2}>
          <Defs>
            <LinearGradient id="dialDown" x1="0" y1="1" x2="0" y2="0">
              {FADE.map(([at, o], k) => (
                <Stop key={k} offset={at(shown)} stopColor={t.bg} stopOpacity={o} />
              ))}
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={360 * s} height={tall / 2} fill="url(#dialDown)" />
        </Svg>
        </Animated.View>
        <Mid ref={mid} cells={cells} top={(tall - 40 * s) / 2} />
        {letters.length > 1 ? <Rail kind={rail === 'keys' ? 'dots' : rail} letters={letters} cur={inView} top={0} bottom={0} within={tall} onJump={i => to(i, false)} onLetter={noop} onKeys={noop} /> : null}
      </View>
    </View>
  );
});
const noop = () => {};

const STEP = 18; // degrees of the knob for one name

/**
 * the knob. its mark goes round as the drum rolls, by the knob or by a finger on the names: 18 degrees a name.
 * its whole face is the icon of the app that a tap opens (a hold opens its card). no unread mark here: it would be a second dot beside the turning one.
 * only the ring with the mark turns, on the ui thread. it is the size of a dock key and sits beside the search field.
 */
export function Knob({ ctl, size, cells, y }: { ctl: DialCtl; size: number; cells: DialCell[]; y: SharedValue<number> }) {
  const t = useTheme();
  const { s } = useLayout();
  const K = size * s;
  const row = rowOf(useStore(st => st.listText)) * s;
  const [at, setAt] = useState(0);
  ctl.seen = setAt;
  const here = cells[Math.min(at, cells.length - 1)];
  const box = useRef<React.ComponentRef<typeof View>>(null);
  const st = useRef({ cx: 0, cy: 0, ang: NaN, rows: 0, moved: 0, t0: 0, t: 0 });
  const angle = (e: { nativeEvent: { pageX: number; pageY: number } }) => (Math.atan2(e.nativeEvent.pageY - st.current.cy, e.nativeEvent.pageX - st.current.cx) * 180) / Math.PI;
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: e => {
        const c = st.current;
        c.moved = 0;
        c.rows = 0;
        c.t = Date.now();
        c.ang = NaN;
        c.t0 = Date.now();
        box.current?.measureInWindow((x: number, yy: number, w: number, h: number) => {
          c.cx = x + w / 2;
          c.cy = yy + h / 2;
          c.ang = angle(e);
        });
      },
      onPanResponderMove: e => {
        const c = st.current;
        if (Number.isNaN(c.ang)) {
          return;
        }
        // right over the middle of the knob the angle jumps about with the smallest move of a thumb: not counted there
        if (Math.hypot(e.nativeEvent.pageX - c.cx, e.nativeEvent.pageY - c.cy) < 14 * s) {
          c.ang = angle(e);
          return;
        }
        let d = angle(e) - c.ang;
        d = ((d + 540) % 360) - 180;
        c.ang += d;
        c.moved += Math.abs(d);
        // a slow turn is one name every 18 degrees, for aiming. a quick one goes up to five times as far, so the
        // whole list is a turn or two and not nine (as the wheel of an old music player did)
        const now = Date.now();
        const speed = Math.abs(d) / Math.max(1, now - c.t); // degrees a millisecond
        c.t = now;
        c.rows += (d / STEP) * Math.max(1, Math.min(5, 1 + (speed - 0.25) * 8));
        if (c.moved >= 8) {
          ctl.turn(c.rows);
        }
      },
      onPanResponderRelease: () => {
        const c = st.current;
        if (c.moved < 8) {
          Date.now() - c.t0 > 420 ? ctl.hold() : ctl.open();
        } else {
          ctl.settle();
        }
      },
      onPanResponderTerminate: () => ctl.settle(),
    }),
  ).current;
  const turn = useAnimatedStyle(() => ({ transform: [{ rotate: `${(y.value / row) * STEP}deg` }] }));
  const face = K * 0.68;
  return (
    <View ref={box} {...pan.panHandlers} accessibilityRole="adjustable" accessibilityLabel={here ? `turn to go through the apps, tap to open ${here.label}` : 'turn to go through the apps'} hitSlop={10} style={{ width: K, height: K, borderRadius: K / 2, backgroundColor: t.sf, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: K, height: K, alignItems: 'center' }, turn]}>
        <View style={{ width: 5 * s, height: 5 * s, borderRadius: 2.5 * s, backgroundColor: t.acc, marginTop: (K - face) / 4 - 2.5 * s }} />
      </Animated.View>
      <View pointerEvents="none" style={{ width: face, height: face, borderRadius: face / 2, backgroundColor: t.key, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        {here ? <AppButton app={here.app} round size={face / s} glyph={face / s} label={here.label} flat /> : null}
      </View>
    </View>
  );
}
