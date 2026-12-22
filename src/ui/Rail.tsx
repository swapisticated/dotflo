import React, { useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { dotText } from '../lib/dots';
import type { Rail as Kind } from '../lib/store';
import { SANS } from '../lib/theme';
import { buzz, useLayout, useTheme } from './kit';

// the alphabet at the right edge of the app list. three designs, all a choice for the user (the owner kept all three
// after the mock, design/rail.html). they follow docs/research/alphabet-rail.md: no box of its own, only as tall as
// its letters, in the middle of the list, in a gutter the list leaves free so nothing runs under it.
//   scale  every letter in its own fixed place, small and quiet; a dot where a letter has no apps. under the finger
//          the nearest letters lean out and a round key level with the finger shows the letter in dots
//   dots   only dots at rest, and shorter. the letter in view is shown as a letter; under the finger the nearest
//          ones become letters, and the list's headline says the letter
//   keys   no strip, only a thin line that shows where you are. a tap on it, or on a letter heading in the list,
//          opens a grid of round letter keys
// in all three each new letter gives one tick, and everything that moves runs on the ui thread.

const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const slotOf = (l: string) => (AZ.includes(l) ? l : '#');
/** the list keeps this much of its right side free */
export const gutterOf = (kind: Kind) => (kind === 'keys' ? 10 : 28);

const LOOK = {
  scale: { pitch: 16, reach: 3.2, lean: 28, grow: 0.4 },
  dots: { pitch: 12, reach: 4.6, lean: 24, grow: 0.5 },
};

export type Letters = { l: string; row: number }[]; // the letters that have apps, with the row each one starts at

type Props = {
  kind: Kind;
  letters: Letters;
  cur: SharedValue<number>; // the place of the letter now in view, set by the list as it scrolls
  top: number;
  bottom: number;
  back?: string; // the colour it stands on, when that is not the page's
  within?: number; // the height it stands in, when that is not the screen (the drum of the dial view)
  onJump: (row: number) => void;
  onLetter: (l: string) => void; // the letter under the finger, '' when the finger lifts. the dots design shows it in the headline
  onKeys: () => void; // open the grid of letter keys
};

// how it is drawn, and why. the first version gave each of the 27 places its own moving style: measured on a moto g34
// that cost 27 ms a frame while a finger moved (two frames in three late). now almost nothing moves:
//   the column   every place, drawn once and never again
//   the window   one small clipped view that rides to the letter in view and shows it lit (two transforms)
//   the lens     the letters near the finger, already leaning in their wave, as one view that steps from place to
//                place (one transform). its letters are drawn again only when the finger reaches a new place
//   the key      scale only: the round key level with the finger (one transform)
export const Rail = React.memo(function Rail({ kind, letters, cur, top, bottom, within, back, onJump, onLetter, onKeys }: Props) {
  const t = useTheme();
  const { s, h } = useLayout();
  const slots = useMemo(() => (letters.some(x => !AZ.includes(x.l)) ? ['#', ...AZ] : AZ), [letters]);
  const has = useMemo(() => new Set(letters.map(x => slotOf(x.l))), [letters]);
  const strip = kind === 'keys' ? 'scale' : kind;
  const L = LOOK[strip];
  // as tall as its letters, never the whole screen, and in the middle of the room the list has
  const room = Math.max(1, (within ?? h) - top - bottom);
  const step = Math.min(L.pitch * s, room / slots.length);
  const tall = step * slots.length;
  const from = top + (room - tall) / 2;
  const W = 28 * s;
  const pos = useSharedValue(0); // where the finger is, in places, for the key
  const on = useSharedValue(0); // 0 at rest, 1 under a finger
  const lensY = useSharedValue(0); // the place the lens stands on
  const [place, setPlace] = useState(0); // the place under the finger
  const [shown, setShown] = useState(''); // the letter on the key beside the finger

  // each place leads to the nearest letter that has apps: the one itself, else the next, else the last
  const target = useMemo(() => {
    const rowOf = new Map(letters.map(x => [slotOf(x.l), x.row] as const));
    const out: { l: string; row: number }[] = [];
    let next: { l: string; row: number } | null = null;
    for (let i = slots.length - 1; i >= 0; i--) {
      const r = rowOf.get(slots[i]);
      if (r != null) {
        next = { l: slots[i], row: r };
      }
      out[i] = next ?? { l: '', row: -1 };
    }
    const last = [...out].reverse().find(x => x.row >= 0) ?? { l: '', row: -1 };
    return out.map(x => (x.row >= 0 ? x : last));
  }, [letters, slots]);

  // base: where the top of the rail is on the screen. asked of the phone at every touch: the rail does not always
  // start at the top of the screen (in the dial view it stands inside the drum, far lower), and working it out from
  // its own offsets made a tap land on a letter far from the finger
  const live = useRef({ target, step, onJump, onLetter, last: '', place: -1, base: NaN });
  live.current = { ...live.current, target, step, onJump, onLetter };
  const strip0 = useRef<React.ComponentRef<typeof View>>(null);
  const at = (y: number, first: boolean) => {
    const c = live.current;
    const f = Math.max(0, Math.min(c.target.length - 0.001, y / c.step));
    pos.value = f - 0.5;
    const i = Math.floor(f);
    if (i !== c.place) {
      c.place = i;
      lensY.value = first ? i * c.step : withTiming(i * c.step, { duration: 70 });
      setPlace(i);
    }
    const hit = c.target[i];
    if (hit && hit.row >= 0 && hit.l !== c.last) {
      c.last = hit.l;
      buzz(14); // one tick a letter, like a detent
      setShown(hit.l);
      c.onLetter(hit.l);
      c.onJump(hit.row);
    }
  };
  const lift = () => {
    on.value = withTiming(0, { duration: 150 });
    live.current.onLetter('');
  };
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: e => {
        const c = live.current;
        c.last = '';
        c.place = -1;
        c.base = NaN;
        const y = e.nativeEvent.pageY;
        strip0.current?.measureInWindow((_x: number, top0: number) => {
          c.base = top0;
          at(y - top0, true);
        });
        on.value = withTiming(1, { duration: 160 });
      },
      // measured from the top of the rail on the screen, not from whatever view is under the finger: that one changes
      // as the letters under the finger are drawn again, and the list then ran off to another letter
      onPanResponderMove: e => !Number.isNaN(live.current.base) && at(e.nativeEvent.pageY - live.current.base, false),
      onPanResponderRelease: lift,
      onPanResponderTerminate: lift,
    }),
  ).current;

  const key = useAnimatedStyle(() => ({ opacity: on.value, transform: [{ translateY: (pos.value + 0.5) * step - 22 * s }, { scale: 0.6 + on.value * 0.4 }] }));
  const lens = useAnimatedStyle(() => ({ opacity: on.value, transform: [{ translateY: lensY.value }] }));
  const win = useAnimatedStyle(() => ({ opacity: 1 - on.value, transform: [{ translateY: cur.value * step }] }));
  const winIn = useAnimatedStyle(() => ({ transform: [{ translateY: -cur.value * step }] }));
  const line = useAnimatedStyle(() => ({ transform: [{ translateY: withTiming((cur.value / Math.max(1, slots.length - 1)) * (room - 40 * s), { duration: 120 }) }] }));
  const glyph = useMemo(() => dotText(shown || ' ', 3.2, 1.2), [shown]);

  const text = { fontFamily: SANS, fontSize: 10 * s, fontWeight: '700' as const, color: t.ink, includeFontPadding: false };
  const cell = { width: W, height: step, alignItems: 'center' as const, justifyContent: 'center' as const };
  const speck = (o: number) => <View style={{ width: 2.5 * s, height: 2.5 * s, borderRadius: 2 * s, backgroundColor: t.ink, opacity: o }} />;
  // drawn once: in the scale design the letters themselves, quiet; in the dots design a dot for each place
  const column = useMemo(
    () =>
      slots.map(ch => (
        <View key={ch} style={cell}>
          {has.has(ch) && strip === 'scale' ? (
            <Text allowFontScaling={false} style={[text, { opacity: 0.45 }]}>
              {ch}
            </Text>
          ) : (
            speck(has.has(ch) ? 0.5 : 0.22)
          )}
        </View>
      )),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [slots, has, strip, step, s, t.ink],
  );
  // the same places at full strength: the window shows one of them, the letter in view
  const bright = useMemo(
    () =>
      slots.map(ch => (
        <View key={ch} style={cell}>
          {has.has(ch) ? (
            <Text allowFontScaling={false} style={text}>
              {ch}
            </Text>
          ) : null}
        </View>
      )),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [slots, has, step, s, t.ink],
  );
  // the letters near the finger, each already at its lean and size
  const R = Math.ceil(L.reach);
  const wave = [];
  for (let k = -R; k <= R; k++) {
    const ch = slots[place + k];
    if (!ch) {
      continue;
    }
    const n0 = Math.max(0, 1 - Math.abs(k) / L.reach);
    const n = n0 * n0 * (3 - 2 * n0);
    wave.push(
      <View key={k} style={[cell, { position: 'absolute', right: 0, top: (k + R) * step, transform: [{ translateX: -n * L.lean * s }, { scale: 1 + n * L.grow }] }]}>
        {has.has(ch) ? (
          <Text allowFontScaling={false} style={[text, { opacity: strip === 'scale' ? 0.45 + n * 0.55 : Math.min(1, 0.4 + n) }]}>
            {ch}
          </Text>
        ) : (
          speck(0.22)
        )}
      </View>,
    );
  }

  if (kind === 'keys') {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel="jump to letter" onPress={onKeys} style={{ position: 'absolute', right: 0, top, height: room, width: 34 * s }}>
        <Animated.View style={[{ position: 'absolute', right: 11 * s, top: 0, width: 2 * s, height: 40 * s, borderRadius: s, backgroundColor: t.lab }, line]} />
      </Pressable>
    );
  }
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', right: 0, top: from, height: tall, width: 130 * s }}>
      {/* scale: a key level with the finger says the letter in dots, as the machine's display would */}
      {kind === 'scale' ? (
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', right: 72 * s, top: 0, width: 44 * s, height: 44 * s, borderRadius: 22 * s, backgroundColor: t.ink, alignItems: 'center', justifyContent: 'center' }, key]}>
          <Svg width={glyph.width * s} height={glyph.height * s} viewBox={`0 0 ${glyph.width} ${glyph.height}`}>
            <Path d={glyph.paths.join('')} fill={t.bg} />
          </Svg>
        </Animated.View>
      ) : null}
      {/* wider than it looks, so the thumb does not have to aim */}
      <View ref={strip0} collapsable={false} {...pan.panHandlers} accessibilityLabel="jump to letter" style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 44 * s }}>
        <View pointerEvents="none" style={{ position: 'absolute', right: 0, top: 0, width: W }}>
          {column}
        </View>
        {/* the letter in view: a window one place high, over the column */}
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', right: 0, top: 0, width: W, height: step, overflow: 'hidden', backgroundColor: back ?? t.bg }, win]}>
          <Animated.View style={winIn}>{bright}</Animated.View>
        </Animated.View>
        {/* the lens: it covers the places under it and shows them leaning */}
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', right: 0, top: -R * step, width: 100 * s, height: (2 * R + 1) * step }, lens]}>
          <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: W, backgroundColor: back ?? t.bg }} />
          {wave}
        </Animated.View>
      </View>
    </View>
  );
});

/** the grid of round letter keys, after the jump list of windows phone: a letter with no apps is an outline */
export function LetterKeys({ letters, onPick, onClose }: { letters: Letters; onPick: (row: number) => void; onClose: () => void }) {
  const t = useTheme();
  const { s } = useLayout();
  const slots = letters.some(x => !AZ.includes(x.l)) ? ['#', ...AZ] : AZ;
  return (
    <Pressable accessibilityLabel="close" onPress={onClose} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 4, backgroundColor: t.bg + 'f5', alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: (5 * 52 + 4 * 12) * s, flexDirection: 'row', flexWrap: 'wrap', gap: 12 * s }}>
        {slots.map(ch => {
          const hit = letters.find(x => slotOf(x.l) === ch);
          const g = dotText(ch === '#' ? '0' : ch, 2.6, 1);
          return (
            <Pressable
              key={ch}
              accessibilityRole="button"
              accessibilityLabel={ch}
              disabled={!hit}
              onPress={() => hit && (buzz(14), onPick(hit.row))}
              style={({ pressed }) => ({ width: 52 * s, height: 52 * s, borderRadius: 26 * s, alignItems: 'center', justifyContent: 'center', backgroundColor: !hit ? 'transparent' : pressed ? t.key : t.sf, borderWidth: hit ? 0 : 1, borderColor: t.key, opacity: hit ? 1 : 0.5 })}>
              <Svg width={g.width * s} height={g.height * s} viewBox={`0 0 ${g.width} ${g.height}`}>
                <Path d={g.paths.join('')} fill={t.ink} />
              </Svg>
            </Pressable>
          );
        })}
      </View>
    </Pressable>
  );
}

/** the place on the rail of the letter a row belongs to */
export const placeOf = (letters: Letters, row: number): number => {
  let l = letters[0]?.l ?? 'A';
  for (const x of letters) {
    if (x.row <= row) {
      l = x.l;
    } else {
      break;
    }
  }
  const hash = letters.some(x => !AZ.includes(x.l));
  const i = AZ.indexOf(l);
  return i < 0 ? 0 : i + (hash ? 1 : 0);
};
