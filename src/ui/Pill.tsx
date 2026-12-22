// @refresh reset
// (the touch handlers below are made once and kept: without this line an edit to them does not reach a running app)
import React, { useEffect, useReducer, useRef, useState } from 'react';
import { AppState, Animated as RNAnimated, Easing as RNEasing, Image, PanResponder, Pressable, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import Animated, { Easing, cancelAnimation, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { dot, dotText, type Frame } from '../lib/dots';
import { songFrac, type Song } from '../lib/instr';
import { PC, PW, calm, card, ends, keys, kinds, lineOf, markOf, minimal, perCol, show, span, through, wait, type Item, type PillIn, type PillKey, type Tick } from '../lib/pill';
import type { MsgStyle } from '../lib/store';
import type { PillOpt } from '../lib/store';
import { SANS } from '../lib/theme';
import { clr } from '../lib/timer';
import { DISC, PAIRED, ROWS, TONES, face, pick, power, wxOf, type RestName, type Tone } from '../lib/rest';
import { CONTROLS, FINE, FINE_DISC, LCOLS, LONG, LROWS, NOTE, cellsOf, fineCols, spots } from '../lib/field';
import { MARK, tone } from '../lib/colour';
import { log } from '../lib/perf';
export { FINE_DISC, fineCols };
import { Ic, gesture, useLayout, useTheme } from './kit';

// the live pill in the dock. small: a 26 by 7 dot display, 136 by 60 (DOCK: the one height everything in the dock has).
// was 136 by 54: a tap opens it into a panel with keys,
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


// ---- fine dots, to the edge ("full bleed", the owner's call of 2026-12-23) ----
// the faces at rest are the first thing drawn this way: the dots are finer (3.4 units from one to the next, where the
// live display has 4.4), and they fill the whole shape, the pill or the circle, instead of sitting in it as a
// rectangle. a dot is drawn only where all of it is inside the shape, so none is cut in half at the round ends.
// the picture itself (still drawn for 7 rows, or 9 by 9 for the circle) stands in the middle of that field.
const NO_CELLS = new Map<number, string>();
/** a live display's frame as cells for the field: ink, the quieter tone, the accent */
export const DOCK = 60; // the one height of the dock: its two keys, the pill, the round display
export const FINE_ROWS = 17; // DOCK units of pill

/** k: the picture's dots are drawn k times as large (a 7 by 7 mark on the round display is doubled). cells may be empty: then it is only the field */
export const RestDots = React.memo(function RestDots({ cells, cols, rows, w, h, round, k = 1 }: { cells: Map<number, string>; cols: number; rows: number; w: number; h: number; round?: boolean; k?: number }) {
  const t = useTheme();
  const { s } = useLayout();
  const { pitch, list } = spots({ cols, rows, w, h, round, k });
  const paths: Record<string, string> = {};
  for (const p of list) {
    const tone = (p.cell >= 0 ? cells.get(p.cell) : undefined) ?? 'off';
    paths[tone] = (paths[tone] ?? '') + dot(p.cx, p.cy, pitch * (tone === 'off' ? 0.23 : 0.37));
  }
  return (
    <Svg width={w * s} height={h * s} viewBox={`0 0 ${w} ${h}`}>
      {paths.off ? <Path d={paths.off} fill={t.lab + '30'} /> : null}
      {/* the pastels of a face at rest, and the launcher's own three for whatever is live: ink, a quieter one, the accent */}
      {Object.keys(paths).map(key => (key === 'off' ? null : <Path key={key} d={paths[key]} fill={key === 'i' ? t.ink : key === 'm' ? t.lab : key === 'a' ? t.acc : t.dark ? TONES[key as Tone] : key === 'c' ? t.ink : tone(TONES[key as Tone], MARK.light, 1.8)} />))}
    </Svg>
  );
});
const PANEL = 252; // how tall the open panel is
const RED = '#e5484d'; // only the key that ends a call
const EMPTY = { kind: '', num: '', unit: '', name: '', sub: '', strip: 'line' as const, part: -1 };

/**
 * the panel's own row of dots, 44 across and 5 high: a wave (a call, a song: lit up to where the song is, the accent
 * at now), a bar that has got so far, or one quiet line. one picture of three paths, drawn when the panel is.
 */
function Strip({ kind, part, eq, width }: { kind: 'wave' | 'fill' | 'line'; part: number; eq: number[]; width: number }) {
  const t = useTheme();
  const N = 44;
  const p = 6.4;
  const at = part >= 0 ? Math.min(N - 1, Math.floor(part * N)) : -1;
  let off = '';
  let dim = '';
  let on = '';
  let acc = '';
  for (let x = 0; x < N; x++) {
    const h = kind === 'wave' ? 1 + Math.round(((eq[x % eq.length] ?? 3) / 7) * 4) : kind === 'fill' ? 5 : 1;
    for (let y = 0; y < 5; y++) {
      const lit = kind === 'line' ? y === 2 : 4 - y < h;
      const d = dot(x * p + p / 2, y * p + p / 2, lit ? p * 0.36 : p * 0.24);
      if (!lit) {
        off += d;
      } else if (x === at) {
        acc += d;
      } else if (at < 0 || x < at) {
        on += d;
      } else {
        dim += d;
      }
    }
  }
  return (
    <Svg width={width} height={(width * 5) / N} viewBox={`0 0 ${N * p} ${5 * p}`}>
      <Path d={off} fill={t.key} />
      {dim ? <Path d={dim} fill={t.lab} opacity={0.5} /> : null}
      {on ? <Path d={on} fill={t.ink} /> : null}
      {acc ? <Path d={acc} fill={t.acc} /> : null}
    </Svg>
  );
}
/**
 * music on the small pill: bars that rise and fall the way a spectrum does, across the whole field of dots.
 * it only looks as if it heard the music. to really hear it android asks for the microphone permission, and the owner
 * said no to that (2026-12-23), so this is made to move like sound instead: on a steady beat the low bars at the
 * left jump highest, the high ones at the right are lower and quicker, every bar shoots up fast and falls slowly,
 * and no two bars of the eight-beat pattern are alike.
 * how it is drawn: every dot is lit once (bright up to where the song has got, quieter after). each bar is two dots
 * wide and has its own cover in the pill's colour that slides up and down over it; a dot at the cover's edge is
 * partly hidden, which is why the bars move smoothly and not a dot at a time. the covers are moved by react
 * native's own animation driver (transforms only), not from javascript and not by worklets.
 * tried before this and thrown out: 26 thin columns stepping a dot at a time; a filled wave sliding sideways
 * (a white mass); a thin line sliding sideways ("i want it reactive, not a running line").
 */
const BEAT = 620; // unhurried. at 470 with tall, quick bars it was "very aggressive"
const noise = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const MusicBars = React.memo(function MusicBars({ frac, w, h, playing }: { frac: number; w: number; h: number; playing: boolean }) {
  const t = useTheme();
  const { s, still } = useLayout();
  const rows = Math.floor(h / FINE);
  const fx = fineCols(w);
  const x0 = (w - fx * FINE) / 2;
  // a bar for every column of dots, side by side with nothing between them, from one end of the field to the other
  // (on the wide strip of the open panel a bar is two columns). the first try had bars two wide with a dark column
  // between and only sixteen of them: thin and scattered on the pill, and on the panel's strip, which needs more,
  // the right half had no cover at all and stood fully lit while the left half hardly moved ("half of it is stuck")
  const g = fx > 48 ? 2 : 1;
  const n = Math.ceil(fx / g);
  const lit = React.useMemo(() => {
    const m = new Map<number, string>();
    const at = Math.floor(frac * fx);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < fx; x++) {
        m.set(y * fx + x, x <= at ? 'i' : 'm');
      }
    }
    return m;
  }, [frac, fx, rows]);
  // how high each bar stands, 0 (nothing) to 1 (the whole height)
  const vals = useRef(Array.from({ length: 48 }, () => new RNAnimated.Value(0.12))).current;
  useEffect(() => {
    if (still || !playing) {
      // paused: the bars come down to a low line and stay
      vals.slice(0, n).forEach((v, i) => RNAnimated.timing(v, { toValue: 0.1 + 0.04 * noise(i, 3), duration: 260, useNativeDriver: true }).start());
      return;
    }
    const loops = vals.slice(0, n).map((v, i) => {
      const u = n > 1 ? i / (n - 1) : 0; // 0 at the low notes, 1 at the high
      const steps: RNAnimated.CompositeAnimation[] = [];
      for (let b = 0; b < 8; b++) {
        const strong = b % 4 === 0 ? 1 : b % 2 === 0 ? 0.86 : 0.72;
        // neighbours move together: the height comes from a few points across the width with the bars between them
        // blended, so the tops make a moving outline and not a comb
        const q = (i * g) / 5;
        const f = q - Math.floor(q);
        const near = noise(Math.floor(q), b) * (1 - f * f * (3 - 2 * f)) + noise(Math.floor(q) + 1, b) * (f * f * (3 - 2 * f));
        // calm: the tallest bar reaches a little over half the height, the rest sit lower, and nothing snaps
        const peak = Math.min(0.62, Math.max(0.14, (0.62 - 0.26 * u) * strong * (0.5 + 0.5 * near) + 0.05 * noise(i, b + 60)));
        const up = 170 + 50 * u;
        if (u > 0.6 && noise(Math.floor(q), b + 20) > 0.72) {
          // the high bars often move twice in a beat
          const mid = peak * (0.45 + 0.3 * noise(i, b + 40));
          steps.push(RNAnimated.timing(v, { toValue: peak, duration: up, easing: RNEasing.inOut(RNEasing.quad), useNativeDriver: true }));
          steps.push(RNAnimated.timing(v, { toValue: mid * 0.7, duration: BEAT / 2 - up, easing: RNEasing.inOut(RNEasing.quad), useNativeDriver: true }));
          steps.push(RNAnimated.timing(v, { toValue: mid, duration: up, easing: RNEasing.inOut(RNEasing.quad), useNativeDriver: true }));
          steps.push(RNAnimated.timing(v, { toValue: peak * 0.5, duration: BEAT / 2 - up, easing: RNEasing.inOut(RNEasing.quad), useNativeDriver: true }));
        } else {
          steps.push(RNAnimated.timing(v, { toValue: peak, duration: up, easing: RNEasing.inOut(RNEasing.quad), useNativeDriver: true }));
          steps.push(RNAnimated.timing(v, { toValue: peak * 0.55, duration: BEAT - up, easing: RNEasing.inOut(RNEasing.quad), useNativeDriver: true }));
        }
      }
      const loop = RNAnimated.loop(RNAnimated.sequence(steps));
      loop.start();
      return loop;
    });
    return () => loops.forEach(l => l.stop());
  }, [vals, n, g, still, playing]);
  return (
    <View style={{ width: w * s, height: h * s, overflow: 'hidden' }}>
      <RestDots cells={lit} cols={fx} rows={rows} w={w} h={h} />
      {vals.slice(0, n).map((v, i) => (
        <RNAnimated.View
          key={i}
          style={{ position: 'absolute', left: (x0 + i * g * FINE) * s - (i === 0 ? x0 * s : 0), top: 0, width: g * FINE * s + (i === 0 || i === n - 1 ? x0 * s + 1 : 0.5), height: h * s, backgroundColor: t.sf, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -h * s] }) }] }}
        />
      ))}
      <View style={{ position: 'absolute', left: 0, top: 0 }}>
        <RestDots cells={NO_CELLS} cols={1} rows={1} w={w} h={h} />
      </View>
    </View>
  );
});

/**
 * a face at rest as a small still picture, for settings: what the display will look like if this one is kept.
 * drawn once, at about the time it is now, with a few made-up facts (two unread, an alarm in forty minutes, rain).
 * it does not move: a preview that runs is a cost on a page of fourteen of them.
 */
export const RestPeek = React.memo(function RestPeek({ name }: { name: RestName }) {
  const t = useTheme();
  const { s } = useLayout();
  const paired = PAIRED.includes(name);
  const f = React.useMemo(() => {
    const now = Date.now();
    return face(name, { now, level: 64, unread: 2, nextAt: now + 40 * 60000, wx: 'rain', deg: [24, 18, 31], playing: false, step: 1, used: 190 }, paired ? 30 : 36);
  }, [name, paired]);
  const k = 0.62;
  const w = paired ? 114 : 136;
  return (
    <View style={{ marginTop: 10 * s, height: DOCK * k * s, width: (w + (paired ? DOCK + 6 : 0)) * k * s }}>
      <View style={{ position: 'absolute', left: 0, top: 0, flexDirection: 'row', gap: 6 * s, transformOrigin: 'top left', transform: [{ scale: k }] }}>
        <View style={{ width: w * s, height: DOCK * s, borderRadius: (DOCK / 2) * s, backgroundColor: t.bg }}>
          <RestDots cells={f.strip} cols={paired ? 30 : 36} rows={ROWS} w={w} h={DOCK} />
        </View>
        {f.disc ? (
          <View style={{ width: DOCK * s, height: DOCK * s, borderRadius: (DOCK / 2) * s, backgroundColor: t.bg }}>
            <RestDots cells={f.disc} cols={DISC} rows={DISC} w={DOCK} h={DOCK} round />
          </View>
        ) : null}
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
  // when a song starts, or the next one comes, its name and artist run across the long pill once; then the three
  // keys are back. it never grows over the two app keys (it did, 324 across: "not long like this")
  const [peek, setPeek] = useState<Tick | null>(null);
  const songKey = m && m.playing ? `${m.title}|${m.artist}` : '';
  useEffect(() => {
    if (songKey) {
      const [title, artist] = songKey.split('|');
      setPeek({ from: title, text: artist ?? '', t0: Date.now() });
    }
  }, [songKey]);
  const input: PillIn = { ...p.input, now, eq: eq.current, song: m ? { title: m.title, artist: m.artist, playing: m.playing, frac: songFrac(m, now), since: m.at } : null };
  // what the owner has put away (2026-12-23, one rule for everything live): a swipe down on the pill takes the
  // thing in front off the display, and it comes back only when something about it is new: the song plays again or
  // is another song, another message comes, the timer is started again. `gone` keeps, for each thing put away, what
  // it was at that moment. a message is also put away by looking at it (the panel opened on it and closed again)
  const [gone, setGone] = useState<Record<string, string>>({});
  const waiting = input.msg ? `${input.msg.from}|${input.msg.at ?? 0}|${input.msg.text}` : '';
  const arriving = !!input.tick && now - input.tick.t0 < span(input.tick, p.opt.msg);
  const songSig = m ? `${m.title}|${m.artist}|${m.playing}` : '';
  const sigOf = (x: Item) => (x.kind === 'music' ? songSig : x.kind === 'ticker' ? waiting : '1');
  const raw = kinds(input, p.opt);
  const list = raw.filter(x => !(gone[id(x)] === sigOf(x) && !(x.kind === 'ticker' && arriving)));
  // a song put away while it played and paused since: it stays away, and it is the paused one that is remembered,
  // so that playing it again brings it back
  useEffect(() => {
    if (m && !m.playing && gone.music === `${m.title}|${m.artist}|true`) {
      setGone(g => ({ ...g, music: songSig }));
    }
  }, [songSig]); // eslint-disable-line react-hooks/exhaustive-deps
  // charging says so for a few seconds when the cable goes in, then makes room: it stood on the display for as long
  // as the phone was plugged in, and no face at rest was ever seen ("i chose a different one each time and it does
  // not change")
  const plugged = raw.some(x => x.kind === 'charge');
  useEffect(() => {
    if (plugged) {
      const h = setTimeout(() => setGone(g => ({ ...g, charge: '1' })), 6000);
      return () => clearTimeout(h);
    }
  }, [plugged]);
  // a thing that is over is forgotten, so the next one of its kind shows again
  const rawIds = raw.map(id).join();
  useEffect(() => {
    setGone(g => {
      const keep = Object.keys(g).filter(k => raw.some(x => id(x) === k));
      return keep.length === Object.keys(g).length ? g : Object.fromEntries(keep.map(k => [k, g[k]]));
    });
  }, [rawIds]); // eslint-disable-line react-hooks/exhaustive-deps
  const sigs = list.map(id).join();
  // a new live thing comes to the front
  useEffect(() => setPi(0), [sigs]);
  const front = list.length ? list[pi % list.length] : undefined;
  // nothing live: one of the faces the owner keeps (lib/rest.ts). `step` goes up each time the home comes to the front
  const step = useRef(0);
  const wasActive = useRef(p.active);
  if (p.active && !wasActive.current) {
    step.current++;
  }
  wasActive.current = p.active;
  // and each time the launcher itself comes back from another app. only the app list and the sheets closing were
  // counted, so after an app the same face stood there every time ("the weather one never goes, as if it were the
  // default")
  useEffect(() => {
    const sub = AppState.addEventListener('change', st => {
      if (st === 'active') {
        step.current++;
        redraw();
      }
    });
    return () => sub.remove();
  }, []);
  const restIn = { now, level: input.level, unread: input.unread, nextAt: input.nextAt ?? 0, wx: wxOf(input.wx ?? ''), deg: input.deg, playing: !!m?.playing, step: step.current, used: input.used ?? -1 };
  const restName = front ? null : pick(p.opt.rest, restIn);
  const restCols = restName && PAIRED.includes(restName) ? 30 : 36; // 33 dots across with the round display out, 40 without
  const resting = restName ? face(restName, restIn, restCols) : null;
  const opened = p.open ? list.find(x => id(x) === what) : undefined;
  useEffect(() => {
    if (p.open && !opened) {
      p.onOpen(false); // what the panel was showing is over
    }
  });
  const peeking = !!peek && front?.kind === 'music' && !p.open && now - peek.t0 < span(peek, 'wide');
  const wide = front?.kind === 'ticker' && p.opt.msg === 'wide' && !p.open && !!input.tick;
  const next = p.opt.split && list.length > 1 && !p.open && !wide ? list[(pi + 1) % list.length] : undefined;
  const disc = !next && !p.open ? resting?.disc : undefined; // a face at rest may have the round display too
  // a song alone on the dock: the long pill with its three keys (see CONTROLS). a swipe is still next or the one before
  const long = front?.kind === 'music' && !next && !p.open && !wide;
  const narrow = !!next || !!disc; // the pill is 114 wide while the round display is out
  const ring = p.opt.ring && p.fx > 0 && now - p.fx < 700 ? (now - p.fx) / 700 : -1;

  // nothing is polled. after each draw the pill asks when what it shows next changes, and is drawn once more then.
  // moving things (a running line, music bars) are on the ui thread and need no draw at all
  const ms = !p.active ? 0 : ring >= 0 ? 60 : peeking && peek ? Math.max(20, span(peek, 'wide') - (now - peek.t0) + 20) : wait(opened ?? front, input, p.opt.msg, !!opened) || wait(next, input, p.opt.msg, false) || (resting?.ms ?? 0);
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
  const height = useSharedValue(DOCK);
  const two = useSharedValue(0);
  const side = useSharedValue(0); // and to the side, the same way
  const drop = useSharedValue(0); // only for coming back in after something was put away: 46 is unseen, 0 is there
  useEffect(() => {
    const e = { duration: 380, easing: Easing.bezier(0.2, 0.9, 0.2, 1) };
    left.value = withTiming(p.open || wide ? 18 : long ? 90 : 112, e);
    width.value = withTiming(p.open || wide ? 324 : long ? LONG : 136, e);
    height.value = withTiming(p.open ? PANEL : DOCK, e);
    // the split (docs/research/dock.md, 5): one value moves both shapes, so they are one motion. nobody's finger started
    // it, so it hardly overshoots (a damping ratio of 0.9: it was 0.5 and bounced). nothing is scaled: the pill
    // steps aside and the round one, at its real size, comes out from behind the pill's right end
    two.value = withSpring(next || disc ? 1 : 0, { damping: 35, stiffness: 380, mass: 1 });
  }, [p.open, wide, long, !!next, !!disc, left, width, height, two]); // eslint-disable-line react-hooks/exhaustive-deps
  // once the thing put away is off the list, what is behind it fades in where the pill stands
  useEffect(() => {
    drop.value = withTiming(0, { duration: 200 });
    // it does not slide back in from the side: it is put back in place unseen, then fades in
    if (side.value) {
      drop.value = 46;
      side.value = 0;
      drop.value = withTiming(0, { duration: 200 });
    }
  }, [gone, drop, side]);
  const shape = useAnimatedStyle(() => ({ left: (left.value - 22 * two.value) * s, width: (width.value - 22 * two.value) * s, height: height.value * s, borderRadius: 30 * s, opacity: 1 - Math.min(1, Math.max(drop.value / 46, Math.abs(side.value) / 90)), transform: [{ translateX: side.value * s }, { translateY: drop.value * 0.5 * s }] }));
  // one height for the whole dock (DOCK = 60): the two keys, the pill and the round display. they were 64, 54 and
  // 44, three sizes in one row ("no harmony", the owner). the widths then follow from the 360 across: keys of 60
  // at the margins of 24; the pill alone is 136; with the round display out it is 114 and the round one 60, and
  // every gap in the row is 6
  const small = useAnimatedStyle(() => ({ opacity: Math.min(1, two.value * 4), transform: [{ translateX: (two.value - 1) * 22 * s }] }));
  // what it shows comes a moment after the shape, on a plain fade
  const smallIn = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, (two.value - 0.35) / 0.5)) }));

  // ---- touch on the small pill: tap, hold, sideways swipe ----
  const cb = useRef({ list, pi, front, p, waiting, arriving, long, s, sigOf });
  cb.current = { list, pi, front, p, waiting, arriving, long, s, sigOf };
  const downX = useRef(0);
  // the panel closing after it was open on a message: that message has been seen
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !p.open && what === 'ticker') {
      setGone(g => ({ ...g, ticker: cb.current.waiting }));
    }
    wasOpen.current = p.open;
  }, [p.open, what]);
  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const held = useRef(false);
  // one swipe, the same on everything (the owner, 2026-12-23): to the side puts the thing in front away, a song too.
  // a swipe down did that first, and cannot: the phone itself opens its notifications on a swipe down at the bottom
  // edge ("one-handed mode", measured: the pill held the touch, our own code never ran, the shade opened anyway)
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      // a sideways move that starts on the pill is the pill's: the home does not get it
      onPanResponderTerminationRequest: (_, g) => Math.abs(g.dx) <= Math.abs(g.dy),
      onPanResponderGrant: e => {
        held.current = false;
        downX.current = e.nativeEvent.locationX;
        clr(hold.current);
        hold.current = setTimeout(() => {
          held.current = true;
          const c = cb.current;
          // the long pill's taps are its three keys, so a hold is what opens the song's panel there
          c.long && c.front ? (setWhat(id(c.front)), c.p.onOpen(true)) : c.p.onHold();
        }, 520);
      },
      onPanResponderMove: (_, g) => {
        const c = cb.current;
        const across = Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy);
        if (across) {
          clr(hold.current);
          gesture.busy = true;
        }
        // something live goes with the finger, and fades as it goes
        side.value = c.front && across ? (g.dx - Math.sign(g.dx) * 8) / c.s : 0;
      },
      onPanResponderRelease: (_, g) => {
        clr(hold.current);
        gesture.busy = false;
        const c = cb.current;
        if (held.current) {
          side.value = withTiming(0, { duration: 120 });
          return;
        }
        const across = Math.abs(g.dx) > Math.abs(g.dy);
        if (c.front && across && (Math.abs(g.dx) > 40 * c.s || Math.abs(g.vx) > 0.6)) {
          // far enough, or a flick: it goes on out to that side, and what is behind it (the next live thing, or a
          // face at rest) fades in
          const x = c.front;
          const away = () => setGone(o => ({ ...o, [id(x)]: cb.current.sigOf(x) }));
          side.value = withTiming(Math.sign(g.dx) * 90, { duration: 140, easing: Easing.in(Easing.quad) }, () => {
            runOnJS(away)();
          });
          return;
        }
        side.value = withSpring(0, { damping: 30, stiffness: 400 });
        if (!c.front && across && Math.abs(g.dx) > 20) {
          // a face at rest: the next one (when they take turns)
          step.current++;
          redraw();
        } else if (Math.hypot(g.dx, g.dy) < 12) {
          if (c.long && c.front) {
            const z = Math.floor(downX.current / ((LONG / 3) * c.s));
            c.p.onKey(z <= 0 ? { label: 'previous', act: 'prev' } : z === 1 ? { label: 'pause', act: 'toggle' } : { label: 'next', act: 'next' }, c.front);
          } else if (c.front) {
            setWhat(id(c.front));
            c.p.onOpen(true);
          } else {
            c.p.onCalm();
          }
        }
      },
      onPanResponderTerminate: () => {
        side.value = withTiming(0, { duration: 120 });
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
        if (Math.abs(Math.hypot((c - (PC - 1) / 2) / 13, (r - 3) / 13) - ring) < 0.11) {
          f.hot.add(r * PC + c);
          f.on.delete(r * PC + c);
        }
      }
    }
  }
  const txt = front?.kind === 'ticker';
  // the app's own way in is a tap on the panel now, so the key that only opened it is left out; four keys at most
  const ks = opened ? keys(opened, input).filter(k => k.act !== 'open' && k.label !== 'clock').slice(0, 4) : [];
  const cd = opened ? card(opened, input) : EMPTY;
  const num = cd.num ? dotText(cd.num, 4, 1.5) : null;
  const count = list.length > (p.opt.split ? 2 : 1) && !p.open && !wide;

  return (
    <>
      {p.open ? <Pressable accessibilityLabel="close" onPress={() => p.onOpen(false)} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} /> : null}
      {/* the second live thing: a small round display beside the pill. a tap brings it forward */}
      <Animated.View pointerEvents={next || disc ? 'auto' : 'none'} style={[{ position: 'absolute', left: 210 * s, bottom: p.bottom, width: DOCK * s, height: DOCK * s }, small]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={next ? `${next.kind}, open` : 'nothing'}
          // a tap opens it, as a tap on the pill opens that one. it used to only bring it forward, and a second tap
          // was needed. a sideways swipe on the pill still changes which is in front
          onPress={() => (next ? (setWhat(id(next)), p.onOpen(true)) : p.onCalm())}
          style={({ pressed }) => ({ flex: 1, borderRadius: (DOCK / 2) * s, backgroundColor: t.sf, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.92 : 1 }] })}>
          {next ? <Animated.View style={smallIn}>{next.kind === 'music' ? <RestDots cells={NOTE} cols={DISC} rows={DISC} w={DOCK} h={DOCK} round /> : <RestDots cells={cellsOf(minimal(next, input))} cols={7} rows={7} w={DOCK} h={DOCK} round k={2} />}</Animated.View> : disc ? <Animated.View style={smallIn}><RestDots cells={disc} cols={DISC} rows={DISC} w={DOCK} h={DOCK} round /></Animated.View> : null}
        </Pressable>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', bottom: p.bottom, backgroundColor: t.sf, overflow: 'hidden' }, shape]}>
        {opened ? (
          // the panel (design/panel.html). a tap on it goes to the thing itself; its keys act; a tap outside closes it
          <Pressable
            accessibilityLabel={`${cd.kind}, ${cd.name}`}
            onPress={() => {
              const k = through(opened);
              k && p.onKey(k, opened);
            }}
            style={{ position: 'absolute', left: 0, bottom: 0, width: 324 * s, height: PANEL * s, paddingTop: 18 * s, paddingHorizontal: 20 * s, paddingBottom: 16 * s }}>
            {/* a song has its cover behind the whole panel: the picture at the top, fading into the panel's own colour
                before the wave and the keys begin, so nothing on it has to be read against the picture */}
            {opened.kind === 'music' && m?.art ? (
              <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: 324 * s, height: PANEL * s }}>
                <Image source={{ uri: m.art }} resizeMode="cover" fadeDuration={0} style={{ width: 324 * s, height: PANEL * 0.62 * s }} />
                <Svg width={324 * s} height={PANEL * s} style={{ position: 'absolute', left: 0, top: 0 }}>
                  <Defs>
                    <LinearGradient id="artFade" x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0" stopColor={t.sf} stopOpacity={0.35} />
                      <Stop offset="0.3" stopColor={t.sf} stopOpacity={0.72} />
                      <Stop offset="0.46" stopColor={t.sf} stopOpacity={1} />
                      <Stop offset="1" stopColor={t.sf} stopOpacity={1} />
                    </LinearGradient>
                  </Defs>
                  <Rect width={324 * s} height={PANEL * s} fill="url(#artFade)" />
                </Svg>
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 28 * s }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 * s }}>
                <View style={{ width: 7 * s, height: 7 * s, borderRadius: 4 * s, backgroundColor: t.acc }} />
                <Text style={{ fontFamily: SANS, fontSize: 12 * s, letterSpacing: 0.4, color: t.lab, includeFontPadding: false }}>{cd.kind}</Text>
              </View>
              {num ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 * s }}>
                  <Svg width={num.width * s} height={num.height * s} viewBox={`0 0 ${Math.max(1, num.width)} ${num.height}`}>
                    <Path d={num.paths.join('')} fill={t.ink} />
                  </Svg>
                  {cd.unit ? (
                    <View style={{ backgroundColor: t.key, borderRadius: 8 * s, paddingHorizontal: 6 * s, paddingVertical: 3 * s }}>
                      <Text style={{ fontFamily: SANS, fontSize: 10.5 * s, color: t.ink, includeFontPadding: false }}>{cd.unit}</Text>
                    </View>
                  ) : null}
                </View>
              ) : null}
            </View>
            <Text numberOfLines={1} style={{ marginTop: 10 * s, fontFamily: SANS, fontWeight: '700', fontSize: 27 * s, lineHeight: 30 * s, letterSpacing: -0.8 * s, color: t.ink, includeFontPadding: false }}>
              {cd.name}
            </Text>
            <Text numberOfLines={1} style={{ marginTop: 3 * s, height: 19 * s, fontFamily: SANS, fontSize: 14 * s, color: t.lab, includeFontPadding: false }}>
              {cd.sub}
            </Text>
            <View style={{ marginTop: 14 * s, height: 30 * s, justifyContent: 'center' }}>
              {/* no moving bars in the panel (the owner's call): a song shows how far it has got, as a line of dots */}
              <Strip kind={cd.strip} part={cd.part} eq={eq.current} width={284 * s} />
            </View>
            <View style={{ marginTop: 14 * s, flexDirection: 'row', justifyContent: ks.length > 2 ? 'space-between' : 'flex-start', gap: ks.length > 2 ? 0 : 22 * s }}>
              {ks.map((k, n) => (
                <Pressable key={n} accessibilityRole="button" accessibilityLabel={k.label} onPress={() => p.onKey(k, opened)} style={{ width: 60 * s, alignItems: 'center' }}>
                  {({ pressed }) => (
                    <>
                      <View style={{ width: 52 * s, height: 52 * s, borderRadius: 26 * s, backgroundColor: ends(k) ? RED : k.primary ? t.ink : t.key, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.92 : 1 }] }}>
                        <Ic name={markOf(k)} size={22 * s} w={1.7} color={ends(k) ? '#fff' : k.primary ? t.bg : t.ink} />
                      </View>
                      <Text numberOfLines={1} style={{ marginTop: 5 * s, fontFamily: SANS, fontSize: 11 * s, color: t.lab, includeFontPadding: false }}>
                        {k.label}
                      </Text>
                    </>
                  )}
                </Pressable>
              ))}
            </View>
          </Pressable>
        ) : (
          <View
            {...pan.panHandlers}
            accessible
            accessibilityRole="button"
            accessibilityLabel={long ? 'previous, pause, next. hold for the song' : front ? `${front.kind}, open` : 'search'}
            style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: DOCK * s, alignItems: 'center', justifyContent: 'center' }}>
            {/* everything on the small pill is drawn on one field of fine dots that runs to its edge. what moves by
                itself (a running line, the music's bars) is laid over the empty field at the same fineness */}
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
              {wide && input.tick ? (
                <>
                  <View style={{ position: 'absolute' }}><RestDots cells={NO_CELLS} cols={1} rows={1} w={324} h={DOCK} /></View>
                  <Running tick={input.tick} cols={PW} width={PW * FINE * s} mode="wide" />
                </>
              ) : long && ring < 0 ? (
                // the bars stay, low and quiet, behind the three keys, and behind the song's name while that runs
                // (drawn as one picture and then made faint. without that android makes each part faint by itself:
                // the covers that hide the bars turn see-through and the whole field stands lit, a grey mass)
                <>
                  <View needsOffscreenAlphaCompositing style={{ opacity: 0.3 }}><MusicBars frac={input.song?.frac ?? 0} w={LONG} h={DOCK} playing={!!input.song?.playing} /></View>
                  <View style={{ position: 'absolute' }}>
                    {peeking && peek ? <Running tick={peek} cols={LCOLS - 6} width={(LCOLS - 6) * FINE * s} mode="wide" /> : <RestDots cells={CONTROLS[`${!!input.song?.playing}`]} cols={LCOLS} rows={LROWS} w={LONG} h={DOCK} />}
                  </View>
                </>
              ) : txt && input.tick && p.opt.msg === 'scroll' ? (
                <>
                  <View style={{ position: 'absolute' }}><RestDots cells={NO_CELLS} cols={1} rows={1} w={narrow ? 114 : 136} h={DOCK} /></View>
                  <Running tick={input.tick} cols={PC} width={PC * FINE * s} mode="scroll" />
                </>
              ) : front?.kind === 'music' && ring < 0 ? (
                <MusicBars frac={input.song?.frac ?? 0} w={narrow ? 114 : 136} h={DOCK} playing={!!input.song?.playing} />
              ) : (front?.kind === 'charge' || front?.kind === 'low') && ring < 0 ? (
                <RestDots cells={power(input.level, front.kind === 'low', narrow ? 30 : 36)} cols={narrow ? 30 : 36} rows={ROWS} w={narrow ? 114 : 136} h={DOCK} />
              ) : resting && ring < 0 ? (
                <RestDots cells={resting.strip} cols={restCols} rows={ROWS} w={narrow ? 114 : 136} h={DOCK} />
              ) : (
                <RestDots cells={cellsOf(f)} cols={PC} rows={7} w={narrow ? 114 : 136} h={DOCK} />
              )}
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
