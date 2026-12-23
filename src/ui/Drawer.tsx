import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, Linking, PanResponder, Pressable, ScrollView, Text, TextInput, View, type GestureResponderEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Re, { FadeIn, FadeInDown, ZoomIn, useAnimatedKeyboard, useAnimatedReaction, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { AppButton, Ic, useLayout, useTheme } from './kit';
import { SANS } from '../lib/theme';
import { dotText } from '../lib/dots';
import { allApps, mostUsed, nameOf, search, visible, type AppInfo } from '../lib/search';
import { Sys, askContacts } from '../lib/native';
import { okName, useStore } from '../lib/store';
import { clr } from '../lib/timer';
import { log } from '../lib/perf';
import type { Between } from '../lib/between';
import { Pop } from './Pop';
import { Carried } from './Drag';
import { Foot } from './Foot';
import { Dial, ICON, Knob, newDialCtl, type DialCell } from './Dial';
import { LetterKeys, Rail, gutterOf, placeOf } from './Rail';

// the app list. written again on 2026-12-23: one set of measures for every view, a list that never reorders under
// the hand, and results that come up next to the field where the thumb is.
//
// what is on it, top to bottom, when nothing is typed:
//   most used   one row of four, the same in every view
//   new         apps installed in the last week, one row, only when there are any
//   all         a to z. in the two list views each letter has a small heading in dots; in the two grids it has none
// typing swaps this for the answers, as rows, best one at the bottom right above the field.
// the alphabet rail at the right jumps the list (Rail.tsx). a hold opens the card (Pop.tsx).

type View4 = 'list' | 'text' | 'grid' | 'icons' | 'dial';
type Cell = { key: string; label: string; app: AppInfo; dim?: boolean; badge?: boolean; onPress: (e: GestureResponderEvent) => void; onLong?: () => void };
type Item =
  | { t: 'sec'; text: string; note?: string; go?: boolean } // a heading: its word, a thin line, and at the right a count or a small action
  | { t: 'letter'; l: string }
  | { t: 'tiles'; cells: Cell[] } // a row of four keys with the icon alone, whatever the view
  | { t: 'cells'; cells: Cell[] } // one row of the a to z part, drawn as the view says
  | { t: 'btn'; text: string; onPress: () => void };
type Answer = { key: string; label: string; sub?: string; app?: AppInfo; glyph?: string; onPress: () => void; onLong?: () => void };

export type DrawerProps = {
  say: Between; // what stands at the head of the list: something that needs attention, a number about the day, a line of words
  slide: Animated.Value; // 0 closed, 1 open. the home moves it while a finger drags the list up; the list itself while it is pulled down
  speed: { v: number }; // how fast the finger was going when it let go, in screens a second
  open: boolean;
  typing: boolean;
  pick: boolean;
  rename: AppInfo | null;
  apps: AppInfo[];
  hidden: string[];
  names: Record<string, string>;
  use: Record<string, number>;
  people: boolean;
  kb: number;
  unreadPkg: (a: AppInfo) => boolean;
  onClose: () => void;
  onOpenApp: (a: AppInfo, e: GestureResponderEvent) => void;
  onPick: (a: AppInfo) => void;
  onRenameDone: (a: AppInfo, name: string | null) => void;
  onRenameStart: (a: AppInfo) => void;
  onHide: (a: AppInfo) => void;
  onAddHome: (a: AppInfo) => void;
  onSettings: () => void; // the app list's own part of settings
  onUnhide: (pkg: string) => void;
  onSum: (detail: string, value: string) => void;
  onCall: (number: string) => void;
};

const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
const WEEK = 7 * 24 * 3600 * 1000;
const NO_EVENT = undefined as unknown as GestureResponderEvent;
const noLetter = () => {}; // only the dots rail puts the letter in the headline; the others must not redraw the list for it

// one set of measures, in the home's units. the margins are the home's 24
const M = 24;
// dial has no rows of its own (Dial.tsx draws it); it keeps the list's numbers so the rest of the maths holds
const PER: Record<View4, number> = { list: 1, text: 1, grid: 4, icons: 5, dial: 1 };
const ROW: Record<View4, number> = { list: 58, text: 46, grid: 98, icons: 74, dial: 58 };
const TILE: Record<View4, number> = { list: 44, text: 0, grid: 60, icons: 54, dial: 44 };
const SEC = 38; // a heading
const LETTER = 34; // a letter heading in the list views
// the one height of the row at the foot: the search field, the knob, the close key. the same as the dock's on the
// home (ui/Pill.tsx DOCK), so the list's foot and the home's foot are one row seen twice. they were 54, 62 and 54
const BAR = 60;
const TILES = 58; // a row of four keys with the icon alone
const ANSWER = 54; // one answer while typing

function DrawerView(p: DrawerProps) {
  const t = useTheme();
  const { s, h, top, bottom, dy } = useLayout();
  const slide = p.slide;
  const view = useStore(st => st.view) as View4;
  const rail = useStore(st => st.rail);
  const GUTTER = gutterOf(rail);
  // the size of the icons (settings). in the keys only the icon changes, the key keeps its size, so the rows stay where they are
  const ik = ICON[useStore(st => st.listIcon)];
  const [under, setUnder] = useState(''); // the letter under the finger on the rail
  const [keys, setKeys] = useState(false); // the grid of letter keys is open
  const per = PER[view];
  const lined = per === 1;
  const [q, setQ] = useState('');
  const [showHid, setShowHid] = useState(false);
  const [menu, setMenu] = useState<AppInfo | null>(null);
  const [warn, setWarn] = useState('');
  const [contacts, setContacts] = useState<{ name: string; number: string }[]>([]);
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const list = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrollY = useRef(0);
  const auto = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const awake = useSharedValue(0); // 1 while the list is up: what moves for its own sake moves only then

  const hid = useMemo(() => new Set(p.hidden), [p.hidden]);
  const ctx = useMemo(() => ({ apps: p.apps, hidden: hid, names: p.names, use: p.use }), [p.apps, hid, p.names, p.use]);
  const query = p.rename ? '' : q.trim();
  const hits = useMemo(() => (query ? search(query, ctx, contacts) : []), [query, ctx, contacts]);

  // ---------- opening and closing ----------
  useEffect(() => {
    // from wherever the finger left it, at the finger's speed: a flick is quick, a slow drag settles gently
    awake.value = p.open ? 1 : 0;
    Animated.spring(slide, { toValue: p.open ? 1 : 0, velocity: p.speed.v, bounciness: 0, speed: 18, useNativeDriver: true, restSpeedThreshold: 0.01, restDisplacementThreshold: 0.002 }).start();
    p.speed.v = 0;
    if (p.open && p.typing) {
      setTimeout(() => input.current?.focus(), 120);
    }
    if (!p.open) {
      input.current?.blur();
      setQ('');
      setShowHid(false);
      setMenu(null);
      setKeys(false);
      setWarn('');
      clr(auto.current);
      list.current?.scrollTo({ y: 0, animated: false }); // the next opening starts at the top
    }
  }, [p.open, p.typing, slide, p.speed, awake]);

  useEffect(() => {
    if (p.rename) {
      setQ('');
      setTimeout(() => input.current?.focus(), 120);
    }
  }, [p.rename]);

  // people, only once the user has allowed contacts
  useEffect(() => {
    let live = true;
    if (!p.people || !query) {
      setContacts([]);
      return;
    }
    Sys.searchContacts(query).then(r => live && setContacts(r ?? []));
    return () => {
      live = false;
    };
  }, [p.people, query]);

  // one app left after two letters: it opens by itself
  useEffect(() => {
    clr(auto.current);
    const only = hits.length === 1 && hits[0].kind === 'app' ? hits[0] : null;
    if (p.open && !p.pick && !p.rename && query.length > 1 && only) {
      auto.current = setTimeout(() => cur.current.onOpenApp(only.app, NO_EVENT), 450);
    }
    return () => clr(auto.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hits, p.open, p.pick, p.rename, query]);

  // the held app's own shortcuts (new chat, new tab), read when its card opens
  const [cuts, setCuts] = useState<{ id: string; label: string }[]>([]);
  useEffect(() => {
    let live = true;
    setCuts([]);
    if (menu) {
      Sys.getShortcuts(menu.packageName).then(r => live && setCuts((r ?? []).slice(0, 4)), () => {});
    }
    return () => {
      live = false;
    };
  }, [menu]);

  // handlers read the newest props when they run, so the rows are built again only when what they show changes
  const cur = useRef(p);
  cur.current = p;
  const cellOf = useCallback(
    (a: AppInfo, extra: Partial<Cell> = {}): Cell => ({
      key: a.packageName,
      label: nameOf(a, p.names),
      app: a,
      badge: p.unreadPkg(a),
      onPress: e => (cur.current.pick ? cur.current.onPick(a) : cur.current.onOpenApp(a, e)),
      onLong: () => !cur.current.pick && setMenu(a),
      ...extra,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [p.names, p.unreadPkg],
  );

  // ---------- what is listed when nothing is typed ----------
  const { items, letters } = useMemo(() => {
    const out: Item[] = [];
    const lt: { l: string; row: number }[] = [];
    // up to eight, as two rows of keys: the icon alone, like the pinned row of a browser's side panel. the app list
    // under them has the names; these are the ones the hand already knows
    const top8 = mostUsed(ctx, 8).map(a => cellOf(a, { key: 'u' + a.packageName }));
    if (top8.length) {
      out.push({ t: 'sec', text: 'most used' });
      chunk(top8, 4).forEach(cells => out.push({ t: 'tiles', cells }));
    }
    const since = Date.now() - WEEK;
    const fresh = visible(ctx)
      .filter(a => !a.system && (a.installed ?? 0) > since)
      .sort((x, y) => (y.installed ?? 0) - (x.installed ?? 0))
      .slice(0, 4);
    if (fresh.length) {
      out.push({ t: 'sec', text: 'new' }, { t: 'tiles', cells: fresh.map(a => cellOf(a, { key: 'n' + a.packageName })) });
    }
    const rest = allApps(ctx).map(a => cellOf(a));
    const first = (c: Cell) => (/[a-z]/i.test(c.label[0] ?? '') ? c.label[0].toUpperCase() : '#');
    out.push({ t: 'sec', text: 'all', note: String(rest.length), go: true });
    if (lined) {
      // a heading for each letter, then its apps one to a row
      let l = '';
      for (const c of rest) {
        if (first(c) !== l) {
          l = first(c);
          lt.push({ l, row: out.length });
          out.push({ t: 'letter', l });
        }
        out.push({ t: 'cells', cells: [c] });
      }
    } else {
      chunk(rest, per).forEach(cells => {
        cells.forEach(c => !lt.some(x => x.l === first(c)) && lt.push({ l: first(c), row: out.length }));
        out.push({ t: 'cells', cells });
      });
    }
    if (hid.size) {
      out.push({ t: 'btn', text: showHid ? 'hide them again' : `hidden · ${hid.size}`, onPress: () => setShowHid(v => !v) });
      if (showHid) {
        const hv = p.apps.filter(a => hid.has(a.packageName)).map((a): Cell => ({ key: 'h' + a.packageName, label: nameOf(a, p.names), app: a, dim: true, onPress: () => cur.current.onUnhide(a.packageName) }));
        chunk(hv, per).forEach(cells => out.push({ t: 'cells', cells }));
      }
    }
    return { items: out, letters: lt };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.apps, p.names, ctx, hid, showHid, cellOf, per, lined]);

  const drumKept = useRef<{ sig: string; cells: DialCell[] }>({ sig: '', cells: [] });
  // the dial view: every app as a name on the drum, the most used first
  const dial = view === 'dial';
  const drum: DialCell[] = useMemo(
    () => {
      if (!dial) {
        return [];
      }
      const one = (a: AppInfo, used: boolean): DialCell => ({ key: (used ? 'u' : '') + a.packageName, label: nameOf(a, p.names), app: a, used, badge: p.unreadPkg(a), onPress: () => (cur.current.pick ? cur.current.onPick(a) : cur.current.onOpenApp(a, NO_EVENT)), onLong: () => !cur.current.pick && setMenu(a) });
      // every app a to z. the most used and the new ones are keys above the first name (dialTop), not names.
      // the same cells are handed on while they show the same, so the drum is not gone through again for a list
      // that only became a new array
      const next = allApps(ctx).map(a => one(a, false));
      const sig = next.map(c => `${c.key}:${c.label}:${c.badge ? 1 : 0}:${c.app.updated}`).join('|');
      if (sig === drumKept.current.sig) {
        return drumKept.current.cells;
      }
      drumKept.current = { sig, cells: next };
      return next;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dial, ctx, p.names, p.unreadPkg],
  );

  // the number at the right of the head, in dots: the only thing up there that is. drawn again only when it changes
  const num = useMemo(() => (p.say.num ? dotText(p.say.num, 4, 1.5) : null), [p.say.num]);
  const dialOn = dial && !query && !p.rename; // the display and the knob are up
  const dialCtl = useRef(newDialCtl()).current;
  const dialFoot = useMemo(() => <Foot awake={awake} ctl={dialCtl} />, [awake, dialCtl]);
  const [dialH, setDialH] = useState(0); // the room the drum has, as the phone laid it out
  const dialY = useSharedValue(0); // how far the drum has rolled: the knob's mark turns by it

  // where each row starts: rows have four different heights
  const tall = useCallback((it: Item) => (it.t === 'sec' ? SEC : it.t === 'letter' ? LETTER : it.t === 'tiles' ? TILES : it.t === 'btn' ? 64 : ROW[view]) * s, [view, s]);
  const offs = useMemo(() => {
    const o = [0];
    items.forEach(it => o.push(o[o.length - 1] + tall(it)));
    return o;
  }, [items, tall]);

  // ---------- the alphabet rail: it jumps the list, and the list tells it which letter is in view ----------
  const inView = useSharedValue(0);
  const openKeys = useCallback(() => setKeys(true), []);
  const offsRef = useRef(offs);
  offsRef.current = offs;
  const lettersRef = useRef(letters);
  lettersRef.current = letters;
  const jumpTo = useCallback((row: number) => list.current?.scrollTo({ y: Math.max(0, (offsRef.current[row] ?? 0) - 6), animated: false }), []);
  const onScroll = useCallback(
    (e: { nativeEvent: { contentOffset: { y: number } } }) => {
      const y = e.nativeEvent.contentOffset.y;
      scrollY.current = y;
      const o = offsRef.current;
      let row = 0;
      while (row + 1 < o.length && o[row + 1] <= y + 24) {
        row++;
      }
      inView.value = placeOf(lettersRef.current, row);
    },
    [inView],
  );

  // ---------- pulling the list down closes it ----------
  const head = Math.max(dy + 58 * s, top + 20 * s) + 66 * s; // the headline's part of the screen. it ends where the list begins: a drag that starts on a row scrolls
  const dragRef = useRef({ slide: p.slide, speed: p.speed, h, can: true, head, dial: false });
  dragRef.current = { slide: p.slide, speed: p.speed, h, can: !query && !p.rename && p.kb === 0, head, dial };
  const closeRef = useRef(p.onClose);
  closeRef.current = p.onClose;
  const pan = useRef(
    PanResponder.create({
      // a pull down closes the list: from anywhere when it is at its top, and from the headline at any time, however far it is scrolled
      onMoveShouldSetPanResponderCapture: (_, g) => dragRef.current.can && ((scrollY.current <= 0 && !dragRef.current.dial) || g.y0 < dragRef.current.head) && g.dy > 14 && Math.abs(g.dy) > Math.abs(g.dx) * 1.5,
      // the list comes down with the finger. let go past a third of the way, or with a flick, and it closes; otherwise it goes back up
      onPanResponderMove: (_, g) => dragRef.current.slide.setValue(Math.max(0, Math.min(1, 1 - (g.dy - 14) / dragRef.current.h))),
      onPanResponderRelease: (_, g) => {
        const d = dragRef.current;
        d.speed.v = (-g.vy * 1000) / d.h;
        if (g.dy > d.h * 0.3 || g.vy > 0.6) {
          // it starts to fall the moment the finger lets go, not after the home has drawn itself again
          Animated.spring(d.slide, { toValue: 0, velocity: d.speed.v, bounciness: 0, speed: 18, useNativeDriver: true }).start();
          return closeRef.current();
        }
        Animated.spring(d.slide, { toValue: 1, velocity: d.speed.v, bounciness: 0, speed: 18, useNativeDriver: true }).start();
        d.speed.v = 0;
      },
      onPanResponderTerminate: () => Animated.spring(dragRef.current.slide, { toValue: 1, bounciness: 0, speed: 18, useNativeDriver: true }).start(),
    }),
  ).current;

  // ---------- typing: the answers ----------
  const web = (to: 'web' | 'store') => {
    const u = to === 'web' ? `https://www.google.com/search?q=${encodeURIComponent(query)}` : `market://search?q=${encodeURIComponent(query)}`;
    Linking.openURL(u).catch(() => {});
    p.onClose();
  };
  const answers: Answer[] = useMemo(() => {
    if (!query) {
      return [];
    }
    const out = hits.map((x): Answer => {
      if (x.kind === 'app') {
        return { key: x.app.packageName, label: x.label, app: x.app, onPress: () => (cur.current.pick ? cur.current.onPick(x.app) : cur.current.onOpenApp(x.app, NO_EVENT)), onLong: () => !cur.current.pick && setMenu(x.app) };
      }
      if (x.kind === 'sum') {
        return { key: 'sum', label: x.label.slice(2), sub: 'copy the answer', glyph: '=', onPress: () => cur.current.onSum(x.detail, x.label.slice(2)) };
      }
      return { key: 'p' + x.number, label: x.label, sub: 'call', glyph: x.label[0], onPress: () => cur.current.onCall(x.number) };
    })
      // the same number can come twice (saved under two names, or typed and saved): one answer for it
      .filter((a, i, all) => all.findIndex(b => b.key === a.key) === i);
    // when choosing an app for a place on the home, only apps are answers
    if (p.pick) {
      return out.filter(a => a.app);
    }
    // nothing on the phone answers: the same words can still go somewhere
    if (!out.length) {
      out.push({ key: 'web', label: query, sub: 'search the web', glyph: '↗', onPress: () => web('web') }, { key: 'store', label: query, sub: 'look for an app', glyph: '+', onPress: () => web('store') });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hits, query, p.pick]);

  const submit = () => {
    if (p.rename) {
      const v = q.trim().toLowerCase();
      if (v && !okName(v)) {
        setWarn('letters and numbers, up to 20');
        return;
      }
      p.onRenameDone(p.rename, v || null);
      setQ('');
      return;
    }
    answers[0]?.onPress();
  };

  // while a finger is on the dots rail the headline says the letter and how many apps it has
  const scrub = rail === 'dots' && under ? under : '';
  const title = scrub ? scrub : p.rename ? 'Rename' : p.pick ? 'Pick an app' : query ? 'Search' : 'All apps';
  const count = (l: string) => visible(ctx).filter(a => (/[a-z]/i.test(nameOf(a, p.names)[0] ?? '') ? nameOf(a, p.names)[0].toUpperCase() : '#') === l).length;
  const sub = scrub ? `${count(scrub)} ${count(scrub) === 1 ? 'app' : 'apps'}` : warn || (p.rename ? q.trim() || 'type a new name' : query ? (hits.length ? answers[0].label : 'nothing on this phone') : p.pick ? 'for this spot' : `${visible(ctx).length} installed`);
  // the keyboard's height is counted from above the gesture bar, the screen's from its very bottom
  const barRest = Math.max(30 * s, bottom + 14 * s); // where the field stands with no keyboard
  // the keyboard has to be taller than this before it reaches the field. android's height for it is counted from the
  // very bottom of the screen, gesture bar included (measured: adding the bar again left the field 25 units too high)
  const barGap = Math.max(1, barRest - 8 * s);
  // the search field rides on the keyboard's own animation: android's frame-by-frame height of the keyboard, read on
  // the ui thread (the way native apps and other launchers do it), so the two move as one thing, up and down.
  // it used to wait for the height the keyboard settled on and jump; two tries at faking the motion were worse
  const board = useAnimatedKeyboard({ isStatusBarTranslucentAndroid: true, isNavigationBarTranslucentAndroid: true });
  // that height can be left standing when the keyboard goes away while nobody is looking (the home button pressed
  // with the keyboard open): the field, and the cover under it, then stood a keyboard's height up the screen with
  // no keyboard there, hiding the lower half of the list and the hold card (the first alpha, seen on the owner's
  // phone). the launcher has a second, slower word on the keyboard from android itself (p.kb). when that has said
  // "gone" for a moment and the fast one still says otherwise, what the fast one says is taken off again (`off`),
  // until it next changes, which is the keyboard really moving
  const off = useSharedValue(0);
  useAnimatedReaction(
    () => board.height.value,
    (h, was) => {
      if (was != null && h !== was) {
        off.value = 0;
      }
    },
  );
  const kbSeen = useRef(false); // android's own word has been heard at least once: only then is its "gone" believed
  if (p.kb > 0) {
    kbSeen.current = true;
  }
  useEffect(() => {
    if (p.kb !== 0 || !kbSeen.current) {
      return;
    }
    const id = setTimeout(() => {
      if (board.height.value > 1) {
        off.value = board.height.value;
      }
    }, 400);
    return () => clearTimeout(id);
  }, [p.kb, p.open, board, off]);
  const ride = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.max(0, board.height.value - off.value - barGap) }] }));
  // nothing in the list is laid out again for the keyboard (CLAUDE.md 1b, 6): the lists keep the size they have
  // without it and the keyboard simply stands over their lower part. it used to be otherwise: the drum was made
  // short when the keyboard came and tall again 60 ms after it had gone, and until then the place under the
  // keyboard was blank. the cover under the field rides with the field; the answers' box alone gives way, so its
  // lowest answer stays on the field
  const above = useAnimatedStyle(() => ({ marginBottom: Math.max(0, board.height.value - off.value - barGap) }));
  const wide = 360 - 2 * M - GUTTER; // the list leaves the rail its gutter at the right
  const cw = wide / per; // one column of the grid

  // ---------- drawing ----------
  const name = (c: Cell, style: object) => (
    <Text numberOfLines={1} style={[{ fontFamily: SANS, color: t.ink, includeFontPadding: false }, style]}>
      {c.label}
    </Text>
  );
  // a tile can be held (its card) and carried to the home (Drag.tsx)
  const tile = (c: Cell, size: number) => (
    <Carried app={c.app} from={null} onHold={() => c.onLong?.()}>
      <AppButton app={c.app} tile size={size} glyph={size * 0.53} label={c.label} badge={c.badge} badgeRing={t.bg} onPress={c.onPress} />
    </Carried>
  );
  const press = (c: Cell, style: object, children: React.ReactNode) => (
    <Pressable key={c.key} onPress={c.onPress} onLongPress={c.onLong} delayLongPress={420} accessibilityRole="button" accessibilityLabel={c.label} style={({ pressed }) => [{ opacity: c.dim ? 0.45 : 1, backgroundColor: pressed && lined ? t.sf : 'transparent' }, style]}>
      {children}
    </Pressable>
  );
  // the head's two lines, the same whatever it says (searching, or something about now): the name big, the line
  // under it small, as in the mock the owner chose. the launcher's own headline has both lines big, and at that size
  // the second ran under the number and was cut
  const lines = (a: string, b: string, room: number) => (
    <>
      <Text numberOfLines={1} style={{ fontFamily: SANS, fontSize: 30 * s, lineHeight: 32 * s, fontWeight: '700', letterSpacing: -1 * s, color: t.ink, includeFontPadding: false, paddingRight: room }}>
        {a}
      </Text>
      {b ? (
        <Text numberOfLines={1} style={{ fontFamily: SANS, fontSize: 15 * s, lineHeight: 20 * s, marginTop: 4 * s, color: t.lab, includeFontPadding: false }}>
          {b}
        </Text>
      ) : null}
    </>
  );
  const drawRow = (item: Item) => {
    if (item.t === 'sec') {
      return (
        <View style={{ height: SEC * s, flexDirection: 'row', alignItems: 'flex-end', gap: 10 * s, paddingBottom: 10 * s }}>
          <Text style={{ fontFamily: SANS, fontSize: 11 * s, color: t.lab, letterSpacing: 1.3 }}>{item.text}</Text>
          <View style={{ flex: 1, height: 1, backgroundColor: t.sf, marginBottom: 6 * s }} />
          {item.go ? (
            <Pressable accessibilityRole="button" accessibilityLabel="app list settings" hitSlop={12} onPress={() => cur.current.onSettings()}>
              <Text style={{ fontFamily: SANS, fontSize: 11 * s, color: t.lab, letterSpacing: 0.4 }}>{`${item.note} · view`}</Text>
            </Pressable>
          ) : item.note ? (
            <Text style={{ fontFamily: SANS, fontSize: 11 * s, color: t.mut }}>{item.note}</Text>
          ) : null}
        </View>
      );
    }
    if (item.t === 'letter') {
      const g = dotText(item.l, 2.4, 0.95);
      return (
        <Pressable accessibilityRole="button" accessibilityLabel={`letter ${item.l}, jump to another`} onPress={() => setKeys(true)} style={{ height: LETTER * s, justifyContent: 'flex-end', paddingBottom: 8 * s, paddingLeft: (TILE.list - g.width) / 2 * (view === 'list' ? s : 0) }}>
          <Svg width={g.width * s} height={g.height * s} viewBox={`0 0 ${g.width} ${g.height}`}>
            <Path d={g.paths.join('')} fill={t.lab} />
          </Svg>
        </Pressable>
      );
    }
    if (item.t === 'btn') {
      return (
        <View style={{ height: 64 * s, alignItems: 'center', justifyContent: 'center' }}>
          <Pressable onPress={item.onPress} accessibilityRole="button" style={{ height: 36 * s, paddingHorizontal: 16 * s, borderRadius: 18 * s, backgroundColor: t.sf, justifyContent: 'center' }}>
            <Text style={{ fontFamily: SANS, color: t.lab, fontSize: 13 * s }}>{item.text}</Text>
          </Pressable>
        </View>
      );
    }
    if (item.t === 'tiles') {
      // wide keys with the icon alone, four to a row, 8 apart. names under the new ones were tried for an hour
      // (2026-12-23) and taken out again by the owner
      const w = (wide - 3 * 8) / 4;
      return (
        <View style={{ height: TILES * s, flexDirection: 'row', gap: 8 * s }}>
          {item.cells.map(c => (
            <Pressable key={c.key} onPress={c.onPress} onLongPress={c.onLong} delayLongPress={420} accessibilityRole="button" accessibilityLabel={c.label} style={({ pressed }) => ({ width: w * s, height: 50 * s, borderRadius: 14 * s, backgroundColor: pressed ? t.key : t.sf, alignItems: 'center', justifyContent: 'center' })}>
              <View pointerEvents="none">
                <AppButton app={c.app} size={44} flat glyph={24 * ik} label={c.label} badge={c.badge} badgeRing={t.sf} />
              </View>
            </Pressable>
          ))}
        </View>
      );
    }
    if (lined) {
      const c = item.cells[0];
      return press(c, { height: ROW[view] * s, flexDirection: 'row', alignItems: 'center', gap: 16 * s, borderRadius: 14 * s, marginHorizontal: -10 * s, paddingHorizontal: 10 * s }, [
        view === 'list' ? <React.Fragment key="i">{tile(c, TILE.list)}</React.Fragment> : c.badge ? <View key="b" style={{ width: 7 * s, height: 7 * s, borderRadius: 4 * s, backgroundColor: t.acc }} /> : null,
        <React.Fragment key="n">{name(c, view === 'list' ? { flex: 1, fontSize: 17 * s } : { flex: 1, fontSize: 26 * s, lineHeight: 32 * s, fontWeight: '300', letterSpacing: -0.5 })}</React.Fragment>,
      ]);
    }
    return (
      <View style={{ height: ROW[view] * s, flexDirection: 'row' }}>
        {item.cells.map(c =>
          press(c, { width: cw * s, alignItems: 'center', gap: 7 * s }, [
            <React.Fragment key="i">{tile(c, TILE[view])}</React.Fragment>,
            view === 'grid' ? <React.Fragment key="n">{name(c, { fontSize: 12 * s, color: t.lab, maxWidth: (cw - 4) * s })}</React.Fragment> : null,
          ]),
        )}
      </View>
    );
  };
  // the dial view: the keys of the list's own first sections (most used, new), set in the room above the first name
  // drawn again only when what the keys show changes, not when the list merely became a new array
  const topEnd = items.findIndex(it => it.t === 'sec' && it.go);
  const topSig = items.slice(0, Math.max(0, topEnd)).map(it => (it.t === 'tiles' ? it.cells.map(c => `${c.key}:${c.badge ? 1 : 0}:${c.app?.updated ?? 0}`).join(',') : it.t === 'sec' ? it.text : '')).join('|');
  const dialTop = useMemo(
    () => {
      const end = topEnd;
      return dial && end > 0 ? (
        <View style={{ paddingLeft: M * s, paddingRight: (M + GUTTER) * s }}>
          {items.slice(0, end).map((it, i) => (
            <React.Fragment key={i}>{drawRow(it)}</React.Fragment>
          ))}
        </View>
      ) : null;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dial, topSig, view, s, t, ik],
  );

  // ---------- the list is drawn once and kept ----------
  // a virtual list draws rows while the finger moves, on the js thread: on this phone a fast flick outran it and showed
  // empty space, and every row cost time exactly when the hand was waiting. a phone has a few hundred apps at most, so
  // the rows are drawn once, a block at a time while nothing else is going on (the list is closed most of the time),
  // and then stay. after that scrolling and opening are native and need no js at all.
  // a block is drawn again only when what it shows changes, so opening an app (which changes the use counts) costs nothing.
  const blocks = useMemo(() => {
    const out: { key: string; from: number; rows: Item[]; tall: number; sig: string }[] = [];
    for (let i = 0; i < items.length; i += BLOCK) {
      const rows = items.slice(i, i + BLOCK);
      const sig = rows.map(it => (it.t === 'cells' || it.t === 'tiles' ? it.cells.map(c => `${c.key}:${c.label}:${c.badge ? 1 : 0}:${c.dim ? 1 : 0}`).join(',') : it.t === 'letter' ? it.l : it.text)).join('|');
      out.push({ key: 'b' + i, from: i, rows, tall: (offs[Math.min(items.length, i + BLOCK)] ?? 0) - (offs[i] ?? 0), sig });
    }
    return out;
  }, [items, offs]);
  const [drawn, setDrawn] = useState(2); // blocks on the screen so far: the first screen at once, the rest in the background
  // when the look of the whole list changes (the view, the kind of icon, its shape or colour) every row has to be drawn
  // again. doing all of them in one go froze the phone for a moment right after a tap in settings. so the list starts
  // over: the first two blocks now, the rest one at a time, as when the launcher starts
  const iconLook = useStore(st => `${st.icons}|${st.pack}|${JSON.stringify(st.ip)}`);
  const whole = `${view}|${iconLook}|${ik}`;
  const [wholeSeen, setWholeSeen] = useState(whole);
  if (wholeSeen !== whole) {
    setWholeSeen(whole);
    setDrawn(2);
  }
  useEffect(() => {
    if (drawn >= blocks.length) {
      log(`app list: all ${blocks.length} blocks are drawn`);
      return;
    }
    // one block, then a breath for touches and the clock, then the next
    const id = setTimeout(() => setDrawn(n => n + 1), 40);
    return () => clearTimeout(id);
  }, [drawn, blocks.length]);
  const left = (offs[offs.length - 1] ?? 0) - (offs[Math.min(items.length, drawn * BLOCK)] ?? 0); // room kept for blocks not drawn yet
  const look = `${view}|${s}|${GUTTER}|${t.ink}|${t.sf}|${t.bg}|${t.acc}`;

  return (
    <Animated.View
      {...pan.panHandlers}
      pointerEvents={p.open ? 'auto' : 'none'}
      accessibilityElementsHidden={!p.open}
      importantForAccessibility={p.open ? 'auto' : 'no-hide-descendants'}
      style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 2, backgroundColor: t.bg, paddingTop: Math.max(dy + 58 * s, top + 20 * s), transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [h, 0] }) }] }}>
      {/* the head of the list: the same two lines everywhere. while searching, renaming, picking or sliding along the
          rail they say that; otherwise they say something about now (lib/between.ts). a display in coloured squares
          stood here for a day, after two desk timers the owner had shown: he threw it out as a bad copy of a good thing */}
      {query || p.rename || p.pick || scrub ? (
        <Re.View key={'h' + title} entering={FadeIn.duration(180)} style={{ minHeight: 70 * s, paddingHorizontal: M * s }}>{lines(title, sub, 0)}</Re.View>
      ) : (
        <Re.View key={'s' + p.say.name} entering={FadeIn.duration(220)} style={{ minHeight: 70 * s, paddingHorizontal: M * s }}>
          {lines(p.say.name, p.say.small, num ? (num.width + 60) * s : 0)}
          {num ? (
            <View pointerEvents="none" accessible accessibilityLabel={`${p.say.num} ${p.say.unit ?? ''}`} style={{ position: 'absolute', right: M * s, top: 0, height: 32 * s, flexDirection: 'row', alignItems: 'center', gap: 8 * s }}>
              <Svg width={num.width * s} height={num.height * s} viewBox={`0 0 ${Math.max(1, num.width)} ${num.height}`}>
                <Path d={num.paths.join('')} fill={t.ink} />
              </Svg>
              {p.say.unit ? (
                <View style={{ backgroundColor: t.sf, borderRadius: 8 * s, paddingHorizontal: 6 * s, paddingVertical: 4 * s }}>
                  <Text style={{ fontFamily: SANS, fontSize: 10.5 * s, color: t.ink, includeFontPadding: false }}>{p.say.unit}</Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </Re.View>
      )}

      {/* nothing typed: the whole list. it stays mounted under the answers, so going back to it costs nothing */}
      {/* the drum takes what is left between the head and the cover over the search field. the room is measured, not
          worked out: worked out, it came 30 px too tall on this phone and the last name went under the field */}
      {dialOn ? (
        <Re.View entering={FadeIn.duration(200)} style={{ flex: 1, marginBottom: barRest + (BAR + 12) * s }} onLayout={e => setDialH(Math.round(e.nativeEvent.layout.height))}>
          {dialH > 0 ? <Dial cells={drum} ctl={dialCtl} y={dialY} height={dialH} top={dialTop} foot={dialFoot} /> : null}
        </Re.View>
      ) : null}
      <ScrollView
        ref={list}
        style={{ display: query || p.rename || dial ? 'none' : 'flex' }}
        onScroll={onScroll}
        scrollEventThrottle={32}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
        contentContainerStyle={{ paddingLeft: M * s, paddingRight: (M + GUTTER) * s, paddingBottom: 130 * s }}>
        {blocks.slice(0, drawn).map(b => (
          <Block key={b.key} sig={b.sig} look={look} tall={b.tall} rows={b.rows} from={b.from} draw={drawRow} />
        ))}
        {left > 0 ? <View style={{ height: left }} /> : null}
      </ScrollView>

      {/* typed: the answers stand on the field, the best one lowest, where the thumb already is */}
      {query ? (
        <Re.View entering={FadeInDown.duration(200)} style={[{ flex: 1 }, above]}>
        <FlatList
          inverted
          data={answers}
          keyExtractor={a => a.key}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: (M - 8) * s, paddingTop: barRest + (BAR + 10) * s }}
          renderItem={({ item: a, index }) =>
            dial && DOTTABLE.test(a.label) ? (
              // in the dial view every answer is a name in dots, as on the drum: an app, a person, a thing to do. the
              // best one bright and lowest, the others fainter the further up they are. only an answer with a sign the
              // dot letters do not have (a sum's "=") stays in ordinary type
              <DialAnswer label={a.label} sub={a.sub ?? (index === 0 ? 'open' : '')} app={a.app} glyph={a.glyph} far={index} onPress={a.onPress} onLong={a.onLong} />
            ) : (
            <Pressable
              onPress={a.onPress}
              onLongPress={a.onLong}
              delayLongPress={420}
              accessibilityRole="button"
              accessibilityLabel={a.sub ? `${a.label}, ${a.sub}` : a.label}
              style={({ pressed }) => ({ height: ANSWER * s, borderRadius: 18 * s, paddingHorizontal: 8 * s, flexDirection: 'row', alignItems: 'center', gap: 14 * s, backgroundColor: index === 0 || pressed ? t.sf : 'transparent' })}>
              {a.app ? (
                <AppButton app={a.app} tile size={40} glyph={22} label={a.label} flat={index === 0} onPress={a.onPress} onLongPress={a.onLong} delay={420} />
              ) : (
                <View style={{ width: 40 * s, height: 40 * s, borderRadius: 20 * s, backgroundColor: t.key, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 17 * s, color: t.ink }}>{a.glyph}</Text>
                </View>
              )}
              <Text numberOfLines={1} style={{ flex: 1, fontFamily: SANS, fontSize: 17 * s, color: t.ink, includeFontPadding: false }}>
                {a.label}
              </Text>
              {a.sub || index === 0 ? <Text style={{ fontFamily: SANS, fontSize: 12 * s, color: t.lab }}>{a.sub ?? 'open'}</Text> : null}
            </Pressable>
            )
          }
          ListHeaderComponent={
            p.open && !p.people && !p.pick ? (
              <Pressable onPress={async () => (await askContacts()) && p.onClose()} style={{ alignSelf: 'center', height: 32 * s, justifyContent: 'center' }}>
                <Text style={{ fontFamily: SANS, fontSize: 12 * s, color: t.lab }}>allow contacts to find people too</Text>
              </Pressable>
            ) : undefined
          }
        />
        </Re.View>
      ) : null}

      {letters.length > 1 && p.kb === 0 && !query && !p.rename && !dial ? <Rail kind={rail} letters={letters} cur={inView} onLetter={rail === 'dots' ? setUnder : noLetter} onKeys={openKeys} top={Math.max(dy + 136 * s, top + 100 * s)} bottom={barRest + 66 * s} onJump={jumpTo} /> : null}

      {/* the list ends above the field: nothing shows through or under it */}
      {query ? null : <Re.View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, bottom: -h, height: barRest + (BAR + 12) * s + h, backgroundColor: t.bg }, ride]} />}
      <Re.View pointerEvents="box-none" style={[{ position: 'absolute', left: M * s, right: M * s, bottom: barRest, flexDirection: 'row', alignItems: 'center', gap: 10 * s }, ride]}>
        <View style={{ flex: 1, height: BAR * s, borderRadius: (BAR / 2) * s, backgroundColor: t.sf, flexDirection: 'row', alignItems: 'center', gap: 10 * s, paddingHorizontal: 20 * s }}>
          <Ic name="search" size={20 * s} color={t.lab} />
          <TextInput
            ref={input}
            value={q}
            onChangeText={v => {
              setQ(v);
              setWarn('');
            }}
            onSubmitEditing={submit}
            blurOnSubmit={false}
            placeholder={p.rename ? 'new name' : 'apps, people, sums'}
            placeholderTextColor={t.mut}
            accessibilityLabel="search apps"
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            returnKeyType={p.rename ? 'done' : 'go'}
            selectionColor={t.acc}
            style={{ fontFamily: SANS, flex: 1, minWidth: 0, fontSize: 17 * s, color: t.ink, padding: 0 }}
          />
          {/* no cross in the field (the owner's call). in the dial view, where the knob stands in place of the close
              key, the list closes by pulling the head down, by back, or by home */}
        </View>
        {dialOn ? (
          <Re.View key="knob" entering={ZoomIn.duration(180)}>
            <Knob ctl={dialCtl} cells={drum} y={dialY} size={BAR} />
          </Re.View>
        ) : (
          // in the dial view this key stands where the knob was a moment ago (the knob gives way while something is
          // typed), so it is the knob's size: the row and the field beside it do not move when the first letter comes
          <Re.View key="close" entering={ZoomIn.duration(180)}>
            <AppButton size={BAR} label={q ? 'clear' : 'close'} round tile onPress={() => (q ? setQ('') : p.onClose())}>
              <Ic name="close" size={20 * s} />
            </AppButton>
          </Re.View>
        )}
      </Re.View>

      {keys && letters.length ? <LetterKeys letters={letters} onClose={() => setKeys(false)} onPick={row => (jumpTo(row), setKeys(false))} /> : null}
      {menu ? (
        <Pop
          bottom={0}
          onClose={() => setMenu(null)}
          items={[
            ...cuts.map(x => ({ label: x.label.toLowerCase(), onPress: () => (Sys.startShortcut(menu.packageName, x.id), setMenu(null), p.onClose()) })),
            { label: 'add to home screen', onPress: () => (p.onAddHome(menu), setMenu(null)) },
            { label: 'rename', onPress: () => (p.onRenameStart(menu), setMenu(null)) },
            { label: 'hide', onPress: () => (p.onHide(menu), setMenu(null)) },
            { label: 'app info', onPress: () => (Sys.openAppInfo(menu.packageName), setMenu(null)) },
            ...(menu.system ? [] : [{ label: 'uninstall', onPress: () => (Sys.uninstall(menu.packageName), setMenu(null)) }]),
          ]}
        />
      ) : null}
    </Animated.View>
  );
}

const BLOCK = 12; // rows in a block

/** an app found by typing, drawn as the dial view draws apps: its name in dots, its icon small at the left */
const DOTTABLE = /^[a-z0-9 :;?!.,+\-%/]+$/i; // what the dot letters can write
const DialAnswer = React.memo(function DialAnswer({ label, sub, app, glyph, far, onPress, onLong }: { label: string; sub: string; app?: AppInfo; glyph?: string; far: number; onPress: (e: GestureResponderEvent) => void; onLong?: () => void }) {
  const t = useTheme();
  const { s } = useLayout();
  const g = useMemo(() => dotText(label.slice(0, 13).trim(), 3, 1.2), [label]);
  const mark = useMemo(() => dotText(DOTTABLE.test(glyph ?? '') ? (glyph ?? '') : label.slice(0, 1), 3, 1.2), [glyph, label]);
  return (
    <Pressable onPress={onPress} onLongPress={onLong} delayLongPress={420} accessibilityRole="button" accessibilityLabel={sub ? `${label}, ${sub}` : label} style={{ height: 44 * s, flexDirection: 'row', alignItems: 'center', paddingLeft: 4 * s, paddingRight: 8 * s, opacity: Math.max(t.dark ? 0.22 : 0.42, 1 - (t.dark ? 0.34 : 0.26) * Math.sqrt(far)) }}>
      <View pointerEvents="none" style={{ width: 56 * s }}>
        {app ? (
          <AppButton app={app} round size={40} glyph={28} label={label} flat />
        ) : (
          // not an app: its first letter in dots, in the colour and at the size the icons have. no filled circle:
          // nothing else on this view has one
          <View style={{ width: 40 * s, height: 40 * s, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={mark.width * s} height={mark.height * s} viewBox={`0 0 ${Math.max(1, mark.width)} ${mark.height}`}>
              <Path d={mark.paths.join('')} fill={t.acc} />
            </Svg>
          </View>
        )}
      </View>
      <View style={{ flex: 1 }}>
        <Svg width={g.width * s} height={g.height * s} viewBox={`0 0 ${Math.max(1, g.width)} ${g.height}`}>
          <Path d={g.paths.join('')} fill={t.ink} />
        </Svg>
      </View>
      {sub ? <Text style={{ fontFamily: SANS, fontSize: 12 * s, color: t.lab }}>{sub}</Text> : null}
    </Pressable>
  );
});

/** a block of rows. it is drawn again only when what its rows show, or the look of the list, changes */
const Block = React.memo(
  ({ rows, from, tall, draw }: { rows: Item[]; from: number; tall: number; sig: string; look: string; draw: (item: Item) => React.ReactElement | null }) => (
    <View collapsable={false} style={{ height: tall }}>
      {rows.map((it, i) => (
        <React.Fragment key={from + i}>{draw(it)}</React.Fragment>
      ))}
    </View>
  ),
  (a, b) => a.sig === b.sig && a.look === b.look && a.tall === b.tall,
);

/**
 * The app list is drawn again only when something it shows changes: not on every redraw of the home (the clock,
 * a timer, a notification). Handlers are not compared: the ones that read changing state go through `cur`.
 */
export const Drawer = React.memo(
  DrawerView,
  (a, b) =>
    a.open === b.open && a.typing === b.typing && a.pick === b.pick && a.rename === b.rename && a.apps === b.apps &&
    a.hidden === b.hidden && a.names === b.names && a.use === b.use && a.people === b.people && a.kb === b.kb &&
    a.unreadPkg === b.unreadPkg && a.say.name === b.say.name && a.say.num === b.say.num && a.say.unit === b.say.unit && a.say.small === b.say.small && a.say.bar === b.say.bar,
);
