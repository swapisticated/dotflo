import React, { useEffect, useReducer, useRef, useState } from 'react';
import { PanResponder, Pressable, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { dot, framePaths, type Frame } from '../lib/dots';
import { songFrac, type Song } from '../lib/instr';
import { PC, PW, calm, keys, kinds, label, lineOf, minimal, perCol, show, wait, type Item, type PillIn, type PillKey, type Tick } from '../lib/pill';
import type { MsgStyle } from '../lib/store';
import type { PillOpt } from '../lib/store';
import { SANS } from '../lib/theme';
import { clr } from '../lib/timer';
import { log } from '../lib/perf';
import { Bar } from './Bars';
import { Ic, gesture, useLayout, useTheme } from './kit';

// the live pill in the dock. small: a 26 by 7 dot display, 136 by 54. a tap opens it into a panel with keys,
// a hold opens its options, a sideways swipe goes to the next live thing. with two live things it moves over and
// the second sits beside it in a small round display. ported from design/instruments.html.

type Props = {
  input: Omit<PillIn, 'now' | 'eq' | 'song'>;
  media: Song | null;
  opt: PillOpt;
  fx: number; // when something last finished: one ring of dots runs outwards
  active: boolean; // the home is in front and nothing covers the dock
  open: boolean;
  onOpen: (open: boolean) => void;
  onCalm: () => void; // a tap with nothing live: search
  onHold: () => void;
  onKey: (k: PillKey, x: Item) => void;
  bottom: number; // where the dock sits, in pixels from the bottom
};

const id = (x: Item | undefined) => (x ? x.kind + (x.live?.key ?? '') : '');
const PITCH = 9.6;

/** a dot display: one path per state. `step` makes the unlit dots smaller and fainter while letters run */
function Dots({ f, cols, width, big, quiet }: { f: Frame; cols: number; width: number; big?: boolean; quiet?: boolean }) {
  const t = useTheme();
  const d = framePaths(f, cols, 7, PITCH, big ? [1.7, 2.8, 3.8, 3.8] : [3, 2.8, 3.8, 3.8]);
  const off = big ? t.ink + '21' : t.lab + (quiet ? '26' : '66');
  return (
    <Svg width={width} height={(width * 7) / cols} viewBox={`0 0 ${cols * PITCH} ${7 * PITCH}`}>
      {d[0] ? <Path d={d[0]} fill={off} /> : null}
      {d[1] ? <Path d={d[1]} fill={t.lab} /> : null}
      {d[2] ? <Path d={d[2]} fill={t.ink} /> : null}
      {d[3] ? <Path d={d[3]} fill={t.acc} /> : null}
    </Svg>
  );
}

const NONE: Frame = { on: new Set(), mid: new Set(), hot: new Set() };
/** music in the small pill: the unlit grille, and over it 26 bars that move by themselves. up to where the song is they are bright */
const MusicDots = React.memo(function MusicDots({ frac, width }: { frac: number; width: number }) {
  const t = useTheme();
  const pitch = width / PC;
  const at = Math.floor(frac * PC);
  return (
    <View style={{ width, height: pitch * 7 }}>
      <View style={{ position: 'absolute' }}>
        <Dots f={NONE} cols={PC} width={width} />
      </View>
      <View style={{ flexDirection: 'row' }}>
        {Array.from({ length: PC }, (_, c) => (
          <Bar key={c} rows={7} max={6} pitch={pitch} r={(3.8 * pitch) / PITCH} color={c <= at ? t.ink : t.lab} on seed={c + 3} />
        ))}
      </View>
    </View>
  );
});

/** a message as a running line: the line is drawn once and moved one column at a time on the ui thread */
const Running = React.memo(function Running({ tick, cols, width, mode }: { tick: Tick; cols: number; width: number; mode: MsgStyle }) {
  const t = useTheme();
  const pitch = width / cols;
  const c = lineOf(tick);
  const paths = React.useMemo(() => {
    let hot = '';
    let on = '';
    c.forEach(([bits, h], x) => {
      for (let j = 0; j < 7; j++) {
        if ((bits >> j) & 1) {
          const d = dot(x * pitch + pitch / 2, j * pitch + pitch / 2, (3.8 * pitch) / PITCH);
          if (h) {
            hot += d;
          } else {
            on += d;
          }
        }
      }
    });
    return { hot, on };
  }, [c, pitch]);
  const v = useSharedValue(0);
  useEffect(() => {
    const total = c.length + cols;
    const from = Math.min(total, Math.max(0, (Date.now() - tick.t0) / perCol(mode)));
    v.value = from;
    v.value = withTiming(total, { duration: (total - from) * perCol(mode), easing: Easing.linear });
    return () => cancelAnimation(v);
  }, [tick, c, cols, mode, v]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: (cols - Math.round(v.value)) * pitch }] }));
  return (
    <View style={{ width, height: pitch * 7, overflow: 'hidden' }}>
      <View style={{ position: 'absolute' }}>
        <Dots quiet f={NONE} cols={cols} width={width} />
      </View>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, move]}>
        <Svg width={c.length * pitch} height={pitch * 7}>
          {paths.hot ? <Path d={paths.hot} fill={t.acc} /> : null}
          {paths.on ? <Path d={paths.on} fill={t.ink} /> : null}
        </Svg>
      </Animated.View>
    </View>
  );
});

export function LivePill(p: Props) {
  const t = useTheme();
  const { s } = useLayout();
  const [pi, setPi] = useState(0);
  const [what, setWhat] = useState(''); // the thing the panel was opened for
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const eq = useRef(Array.from({ length: PC }, (_, c) => 1 + ((c * 5) % 6)));

  const now = Date.now();
  const m = p.media;
  const input: PillIn = { ...p.input, now, eq: eq.current, song: m ? { title: m.title, artist: m.artist, playing: m.playing, frac: songFrac(m, now) } : null };
  const list = kinds(input, p.opt);
  const sigs = list.map(id).join();
  // a new live thing comes to the front
  useEffect(() => setPi(0), [sigs]);
  const front = list.length ? list[pi % list.length] : undefined;
  const opened = p.open ? list.find(x => id(x) === what) : undefined;
  useEffect(() => {
    if (p.open && !opened) {
      p.onOpen(false); // what the panel was showing is over
    }
  });
  const wide = front?.kind === 'ticker' && p.opt.msg === 'wide' && !p.open && !!input.tick;
  const next = p.opt.split && list.length > 1 && !p.open && !wide ? list[(pi + 1) % list.length] : undefined;
  const ring = p.opt.ring && p.fx > 0 && now - p.fx < 700 ? (now - p.fx) / 700 : -1;

  // nothing is polled. after each draw the pill asks when what it shows next changes, and is drawn once more then.
  // moving things (a running line, music bars) are on the ui thread and need no draw at all
  const ms = !p.active ? 0 : ring >= 0 ? 60 : wait(opened ?? front, input, p.opt.msg, !!opened) || wait(next, input, p.opt.msg, false);
  const why = ms ? (opened ?? front)?.kind ?? next?.kind ?? '' : '';
  useEffect(() => {
    log(why ? `pill draws again for ${why}` : 'pill is still');
  }, [why]);
  useEffect(() => {
    if (!ms) {
      return;
    }
    const h = setTimeout(redraw, ms);
    return () => clearTimeout(h);
  });
  useEffect(() => {
    if (p.fx) {
      redraw();
    }
  }, [p.fx]);

  // ---- shape: the pill moves over for the small display, grows wide for a message, opens into the panel ----
  const left = useSharedValue(112);
  const width = useSharedValue(136);
  const height = useSharedValue(54);
  const two = useSharedValue(0);
  useEffect(() => {
    const e = { duration: 380, easing: Easing.bezier(0.2, 0.9, 0.2, 1) };
    left.value = withTiming(p.open || wide ? 18 : 112, e);
    width.value = withTiming(p.open || wide ? 324 : 136, e);
    height.value = withTiming(p.open ? 232 : 54, e);
    // the split (docs/research/dock.md, 5): one value moves both shapes, so they are one motion. nobody's finger started
    // it, so it hardly overshoots (a damping ratio of 0.9: it was 0.5 and bounced). nothing is scaled: the pill
    // steps aside and the round one, at its real size, comes out from behind the pill's right end
    two.value = withSpring(next ? 1 : 0, { damping: 35, stiffness: 380, mass: 1 });
  }, [p.open, wide, !!next, left, width, height, two]); // eslint-disable-line react-hooks/exhaustive-deps
  const shape = useAnimatedStyle(() => ({ left: (left.value - 27 * two.value) * s, width: width.value * s, height: height.value * s, borderRadius: (height.value > 60 ? 34 : 27) * s }));
  const small = useAnimatedStyle(() => ({ opacity: Math.min(1, two.value * 4), transform: [{ translateX: (two.value - 1) * 27 * s }] }));
  // what it shows comes a moment after the shape, on a plain fade
  const smallIn = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, (two.value - 0.35) / 0.5)) }));

  // ---- touch on the small pill: tap, hold, sideways swipe ----
  const cb = useRef({ list, pi, front, p });
  cb.current = { list, pi, front, p };
  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const held = useRef(false);
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        held.current = false;
        clr(hold.current);
        hold.current = setTimeout(() => {
          held.current = true;
          cb.current.p.onHold();
        }, 520);
      },
      onPanResponderMove: (_, g) => {
        if (Math.abs(g.dx) > 8) {
          clr(hold.current);
          gesture.busy = true; // a sideways move on the pill is the pill's, not a swipe up
        }
      },
      onPanResponderRelease: (_, g) => {
        clr(hold.current);
        gesture.busy = false;
        const c = cb.current;
        if (held.current) {
          return;
        }
        if (Math.abs(g.dx) > 20 && c.list.length > 1) {
          setPi(n => (n + (g.dx < 0 ? 1 : c.list.length - 1)) % c.list.length);
        } else if (Math.hypot(g.dx, g.dy) < 12) {
          if (c.front) {
            setWhat(id(c.front));
            c.p.onOpen(true);
          } else {
            c.p.onCalm();
          }
        }
      },
      onPanResponderTerminate: () => {
        clr(hold.current);
        gesture.busy = false;
      },
    }),
  ).current;

  // ---- what the dots show ----
  let f: Frame = front ? show(front, input, p.opt.msg, false) : calm(input.unread);
  if (ring >= 0) {
    // something just finished: one ring of dots in the accent runs outwards from the middle
    f = { on: new Set(f.on), mid: f.mid, hot: new Set(f.hot) };
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < PC; c++) {
        if (Math.abs(Math.hypot((c - 12.5) / 13, (r - 3) / 13) - ring) < 0.11) {
          f.hot.add(r * PC + c);
          f.on.delete(r * PC + c);
        }
      }
    }
  }
  const txt = front?.kind === 'ticker';
  const ks = opened ? keys(opened, input) : [];
  const count = list.length > (p.opt.split ? 2 : 1) && !p.open && !wide;

  return (
    <>
      {p.open ? <Pressable accessibilityLabel="close" onPress={() => p.onOpen(false)} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} /> : null}
      {/* the second live thing: a small round display beside the pill. a tap brings it forward */}
      <Animated.View pointerEvents={next ? 'auto' : 'none'} style={[{ position: 'absolute', left: 229 * s, bottom: p.bottom + 4 * s, width: 46 * s, height: 46 * s }, small]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={next ? `${next.kind}, open` : 'nothing'}
          // a tap opens it, as a tap on the pill opens that one. it used to only bring it forward, and a second tap
          // was needed. a sideways swipe on the pill still changes which is in front
          onPress={() => next && (setWhat(id(next)), p.onOpen(true))}
          style={({ pressed }) => ({ flex: 1, borderRadius: 23 * s, backgroundColor: t.sf, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.92 : 1 }] })}>
          {next ? <Animated.View style={smallIn}><Dots f={minimal(next, input)} cols={7} width={31 * s} /></Animated.View> : null}
        </Pressable>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', bottom: p.bottom, backgroundColor: t.sf, overflow: 'hidden' }, shape]}>
        {opened ? (
          <View style={{ position: 'absolute', left: 0, bottom: 0, width: 324 * s, height: 232 * s, paddingTop: 22 * s, paddingHorizontal: 18 * s, paddingBottom: 18 * s, alignItems: 'center' }}>
            <Dots big f={show(opened, input, p.opt.msg, true)} cols={PC} width={262 * s} />
            <Text numberOfLines={1} style={{ maxWidth: '100%', marginTop: 12 * s, fontFamily: SANS, fontSize: 12 * s, color: t.mut, fontVariant: ['tabular-nums'] }}>
              {label(opened, input)}
            </Text>
            <View style={{ flex: 1 }} />
            <View style={{ flexDirection: 'row', gap: 10 * s }}>
              {ks.map((k, n) => (
                <Pressable
                  key={n}
                  accessibilityRole="button"
                  accessibilityLabel={k.label}
                  onPress={() => p.onKey(k, opened)}
                  style={({ pressed }) => ({ minWidth: 48 * s, height: 48 * s, paddingHorizontal: k.icon ? 0 : 13 * s, borderRadius: 24 * s, backgroundColor: k.primary ? t.ink : t.bg, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.94 : 1 }] })}>
                  {k.icon ? <Ic name={k.icon} size={20 * s} w={1.6} color={k.primary ? t.bg : t.ink} /> : <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 13 * s, color: k.primary ? t.bg : t.ink }}>{k.label}</Text>}
                </Pressable>
              ))}
              <Pressable accessibilityRole="button" accessibilityLabel="close" onPress={() => p.onOpen(false)} style={{ width: 48 * s, height: 48 * s, borderRadius: 24 * s, borderWidth: 1, borderStyle: 'dotted', borderColor: t.lab, alignItems: 'center', justifyContent: 'center' }}>
                <Ic name="close" size={20 * s} w={1.6} />
              </Pressable>
            </View>
          </View>
        ) : (
          <View
            {...pan.panHandlers}
            accessible
            accessibilityRole="button"
            accessibilityLabel={front ? `${front.kind}, open` : 'search'}
            style={{ position: 'absolute', left: 0, bottom: 0, width: (wide ? 324 : 136) * s, height: 54 * s, alignItems: 'center', justifyContent: 'center' }}>
            <View pointerEvents="none">
              {wide && input.tick ? <Running tick={input.tick} cols={PW} width={272 * s} mode="wide" /> : txt && input.tick && p.opt.msg === 'scroll' ? <Running tick={input.tick} cols={PC} width={114 * s} mode="scroll" /> : front?.kind === 'music' && ring < 0 ? <MusicDots frac={input.song?.frac ?? 0} width={114 * s} /> : <Dots quiet={txt} f={f} cols={PC} width={114 * s} />}
            </View>
            {/* from three live things on (or with the split switched off) small dots count them */}
            {count ? (
              <View pointerEvents="none" style={{ position: 'absolute', right: 7 * s, top: 0, bottom: 0, justifyContent: 'center', gap: 4 * s }}>
                {list.map((x, n) => (
                  <View key={n} style={{ width: 4 * s, height: 4 * s, borderRadius: 2 * s, backgroundColor: x === front ? t.ink : t.lab, opacity: x === front ? 1 : 0.6 }} />
                ))}
              </View>
            ) : null}
          </View>
        )}
      </Animated.View>
    </>
  );
}
