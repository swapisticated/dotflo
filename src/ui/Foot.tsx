import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { cancelAnimation, runOnJS, useAnimatedReaction, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { PICS } from '../lib/aside';
import { G, dot, dotText } from '../lib/dots';
import { ENDS, NUMBERS, PIPS, YEAR, moon, moonDots, moonLit, moonName, moonToFull, yearDots } from '../lib/foot';
import { Sys } from '../lib/native';
import type { DialCtl } from './Dial';
import { Pixels } from './Pixels';
import { buzz, useLayout, useTheme } from './kit';

// under the last name of the dial view, where the drum has run out: one thing in dots, a different one each time the
// app list comes up. the year, the moon, a face, a die, and a key that picks an app by chance.
// no size here is fixed. the room under the last name is whatever this phone leaves (it is read from the layout), and
// every picture is a grid of so many dots by so many: the dots are spaced so that the grid fills that room, as wide
// or as high as it goes, whichever is reached first. under it, one line of small dots. every one answers a tap.
// nothing of it is there while the list is down, so nothing here moves or costs anything then.

const LEFT = 72; // where the names begin
const RIGHT = 40; // kept clear at the right: the alphabet
const TOP = 30; // under the last name
const GAP = 14; // picture to its line
const LINE = 14; // the line of small dots
const END = 28; // under the line
const KINDS = ['year', 'moon', 'face', 'die', 'pick'] as const;
let turn = 0; // which one is up. kept outside: the drum is taken down and put back while something is typed

type Room = { w: number; h: number };
/** dot to dot, for a grid of cols by rows to fill the room */
const fit = (room: Room, cols: number, rows: number) => Math.min(room.w / cols, room.h / rows);
/** every dot of a coarse picture as k by k dots of a fine one: so all five are drawn with dots of one size, like one display */
const fine = (a: [number, number][], k: number) => a.flatMap(([c, r]) => Array.from({ length: k * k }, (_, i) => [c * k + (i % k), r * k + Math.floor(i / k)] as [number, number]));
const dots = (a: [number, number][], pitch: number, r: number) => a.map(([c, m]) => dot(c * pitch + pitch / 2, m * pitch + pitch / 2, r)).join('');

const Word = React.memo(function Word({ text }: { text: string }) {
  const t = useTheme();
  const { s } = useLayout();
  const g = useMemo(() => dotText(text, 2, 0.8), [text]);
  return (
    <Svg width={g.width * s} height={g.height * s} viewBox={`0 0 ${Math.max(1, g.width)} ${g.height}`}>
      <Path d={g.paths.join('')} fill={t.lab} />
    </Svg>
  );
});

function Pic({ w, h, layers }: { w: number; h: number; layers: [string, string][] }) {
  const { s } = useLayout();
  return (
    <Svg width={w * s} height={h * s} viewBox={`0 0 ${w} ${h}`}>
      {layers.map(([d, fill], k) => (d ? <Path key={k} d={d} fill={fill} /> : null))}
    </Svg>
  );
}

/**
 * `h` is how high the picture is. `dx` is the empty edge at its left: it is moved left by that, so its first dot
 * stands exactly under the first dot of the names. `w` is how wide it then is, where a second word stands at its right end
 */
function Box({ label, left, right, h, dx = 0, w, onPress, children }: { label: string; left: string; right?: string; h: number; dx?: number; w?: number; onPress: () => void; children: React.ReactNode }) {
  const { s } = useLayout();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ marginLeft: LEFT * s, marginTop: TOP * s, alignSelf: 'flex-start' }}>
      <View style={{ height: h * s, marginLeft: -dx * s }}>{children}</View>
      <View style={{ marginTop: GAP * s, height: LINE * s, width: w ? w * s : undefined, flexDirection: 'row', justifyContent: 'space-between' }}>
        <Word text={left} />
        {right ? <Word text={right} /> : null}
      </View>
    </Pressable>
  );
}

/** the year as a wall calendar: twelve months of dots. the days gone are lit; today is in the accent and beats slowly */
function Year({ room }: { room: Room }) {
  const t = useTheme();
  const { still } = useLayout();
  const p = fit(room, YEAR.cols, YEAR.rows);
  const g = useMemo(() => {
    const now = new Date();
    const y = yearDots(now);
    return { gone: dots(y.gone, p, p * 0.25), come: dots(y.come, p, p * 0.15), today: dots([y.today], p, p * 0.34), year: String(now.getFullYear()), left: y.come.length };
  }, [p]);
  const beat = useSharedValue(1);
  useEffect(() => {
    if (!still) {
      // in steps, as the clock's colon does (Clock.tsx): a fade that never ends drew the whole list again sixty times a
      // second for as long as it stood open
      beat.value = withRepeat(withSequence(...[0.7, 0.45, 0.25, 0.45, 0.7, 1].map(v => withDelay(300, withTiming(v, { duration: 0 })))), -1);
    }
    return () => cancelAnimation(beat);
  }, [beat, still]);
  const pulse = useAnimatedStyle(() => ({ opacity: beat.value }));
  const w = YEAR.cols * p;
  const h = YEAR.rows * p;
  return (
    <Box label={`${g.year}, ${g.left} days left. open the calendar`} left={g.year} right={`${g.left} LEFT`} h={h} dx={p * 0.25} w={w - p * 0.5} onPress={() => Sys.openCalendar()}>
      <Pic w={w} h={h} layers={[[g.come, t.dot], [g.gone, t.lab]]} />
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0 }, pulse]}>
        <Pic w={w} h={h} layers={[[g.today, t.acc]]} />
      </Animated.View>
    </Box>
  );
}

/** tonight's moon as a disc of dots. a tap says how long until it is full */
function Moon({ room }: { room: Room }) {
  const t = useTheme();
  const [until, setUntil] = useState(false);
  const N = 16;
  const p = fit(room, N, N);
  const g = useMemo(() => {
    const ph = moon(new Date());
    const m = moonDots(ph, N);
    const d = moonToFull(ph);
    return { lit: dots(m.lit, p, p * 0.32), dark: dots(m.dark, p, p * 0.14), name: moonName(ph), pct: `${moonLit(ph)}%`, full: d < 1 ? 'FULL TONIGHT' : `FULL IN ${d} ${d === 1 ? 'DAY' : 'DAYS'}` };
  }, [p]);
  return (
    <Box label={`the moon: ${g.name}, ${g.pct} lit, ${g.full}`} left={until ? g.full : `${g.name} ${g.pct}`} h={N * p} dx={p * 0.18} onPress={() => setUntil(v => !v)}>
      <Pic w={N * p} h={N * p} layers={[[g.dark, t.dot], [g.lit, t.ink]]} />
    </Box>
  );
}

/** a face that moves a little, and a dry line. a tap brings the next one */
function Face({ room, first }: { room: Room; first: number }) {
  const t = useTheme();
  const [k, setK] = useState(first);
  const e = ENDS[k % ENDS.length];
  const size = fit(room, 11, 7) / 7; // Pixels draws 11 by 7, 7 apart
  // the first column of the picture that has a dot in it, in any of its frames
  const col = Math.min(...PICS[e.pic].frames.flat().map(r => r.indexOf('#')).filter(c => c >= 0));
  return (
    <Box label={e.line.toLowerCase()} left={e.line} h={49 * size} dx={(col * 7 + 0.55) * size} onPress={() => setK(n => n + 1)}>
      <Pixels key={e.pic} pic={e.pic} color={t.ink} size={size} round />
    </Box>
  );
}

/** one face of the die: shown only while the count stands on it */
function Side({ k, at, d, w }: { k: number; at: SharedValue<number>; d: string; w: number }) {
  const t = useTheme();
  const show = useAnimatedStyle(() => ({ opacity: Math.round(at.value) === k ? 1 : 0 }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0 }, show]}>
      <Pic w={w} h={w} layers={[[d, t.ink]]} />
    </Animated.View>
  );
}

/** a die on a display of 7 by 7 dots. a tap rolls it: the faces go by, slower and slower, with a tick for each */
function Die({ room }: { room: Room }) {
  const t = useTheme();
  const [said, setSaid] = useState('TAP TO ROLL');
  const at = useSharedValue(4);
  const N = 21; // a pip is three dots by three
  const p = fit(room, N, N);
  const sides = useMemo(() => PIPS.map(f => dots(fine(f, 3), p, p * 0.34)), [p]);
  const back = useMemo(() => dots(Array.from({ length: N * N }, (_, i) => [i % N, Math.floor(i / N)] as [number, number]), p, p * 0.14), [p]);
  const tick = useCallback(() => buzz(8), []);
  const done = useCallback((n: number) => setSaid(NUMBERS[n]), []);
  useAnimatedReaction(
    () => Math.round(at.value),
    (k, was) => was !== null && k !== was && runOnJS(tick)(),
  );
  const roll = () => {
    const end = Math.floor(Math.random() * 6);
    const from = Math.round(at.value);
    const steps = 10;
    setSaid('...');
    // each face is held a little longer than the one before. the one before the last is never the last one itself
    at.value = withSequence(
      ...Array.from({ length: steps }, (_, k) =>
        withDelay(
          45 + k * k * 4,
          withTiming(k === steps - 1 ? end : k === steps - 2 ? (end + 1 + (k % 4)) % 6 : (from + k + 1) % 6, { duration: 0 }, fin => {
            'worklet';
            if (fin && k === steps - 1) {
              runOnJS(done)(end);
            }
          }),
        ),
      ),
    );
  };
  return (
    <Box label={`a die. ${said.toLowerCase()}`} left={said} h={N * p} dx={p * 0.36} onPress={roll}>
      <Pic w={N * p} h={N * p} layers={[[back, t.dot]]} />
      {sides.map((d, k) => (
        <Side key={k} k={k} at={at} d={d} w={N * p} />
      ))}
    </Box>
  );
}

/** for the one who cannot pick: a tap rolls the drum to an app chosen by chance */
function Pick({ room, ctl }: { room: Room; ctl: DialCtl }) {
  const t = useTheme();
  const p = fit(room, 10, 14); // the letter is 5 by 7, every dot of it two by two
  const d = useMemo(() => {
    const cols = (G['?'].match(/../g) ?? []).map(x => parseInt(x, 16));
    return dots(fine(cols.flatMap((b, c) => [0, 1, 2, 3, 4, 5, 6].filter(r => (b >> r) & 1).map(r => [c, r] as [number, number])), 2), p, p * 0.34);
  }, [p]);
  return (
    <Box label="pick an app for me" left="PICK ONE FOR ME" h={14 * p} dx={p * 0.16} onPress={() => ctl.spin()}>
      <Pic w={10 * p} h={14 * p} layers={[[d, t.ink]]} />
    </Box>
  );
}

/** `awake` is 1 while the app list is up */
export const Foot = React.memo(function Foot({ awake, ctl }: { awake: SharedValue<number>; ctl: DialCtl }) {
  const { s } = useLayout();
  const [up, setUp] = useState(() => awake.value === 1);
  const [n, setN] = useState(turn);
  const [room, setRoom] = useState<Room | null>(null); // what is left for the picture, in the home's units
  const later = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hear = useCallback((on: boolean) => {
    clearTimeout(later.current);
    if (on) {
      return setUp(true);
    }
    // the next one is set once the list is down and out of sight, never under the eye
    later.current = setTimeout(() => {
      setUp(false);
      setN(++turn);
    }, 450);
  }, []);
  useEffect(() => () => clearTimeout(later.current), []);
  useAnimatedReaction(
    () => awake.value,
    (on, was) => was !== null && on !== was && runOnJS(hear)(on === 1),
  );
  const kind = KINDS[n % KINDS.length];
  return (
    <View
      style={{ flex: 1 }}
      onLayout={e => {
        const w = Math.round(e.nativeEvent.layout.width / s) - LEFT - RIGHT;
        const h = Math.round(e.nativeEvent.layout.height / s) - TOP - GAP - LINE - END;
        setRoom(was => (was && was.w === w && was.h === h ? was : { w, h }));
      }}>
      {/* too little room for a picture worth looking at: nothing, rather than a cramped one */}
      {!up || !room || room.h < 48 || room.w < 48 ? null : kind === 'year' ? <Year room={room} /> : kind === 'moon' ? <Moon room={room} /> : kind === 'face' ? <Face room={room} first={Math.floor(n / KINDS.length)} /> : kind === 'die' ? <Die room={room} /> : <Pick room={room} ctl={ctl} />}
    </View>
  );
});
