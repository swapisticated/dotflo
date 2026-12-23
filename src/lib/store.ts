import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ACCENTS, SCHEMES, type Scheme } from './theme';
import { ICON_DEFAULTS, sanitizeStyle } from './iconStyle';
import type { IconStyle } from './iconStyle';
import type { Task } from './faces';
import { DEFAULT_WID, sanitizeWid, withClock, type Wid } from './widgets';
import type { Fav } from './instr';
import { REST, REST_DEFAULT, type RestName } from './rest';

// the choices of the instruments home. the owner's rule: every variant is a choice for the user, not something he picks one of
/** the alphabet at the edge of the app list: dots that turn into letters, letters on a scale, or a grid of letter keys */
export type Rail = 'dots' | 'scale' | 'keys';
export const RAILS: Rail[] = ['dots', 'scale', 'keys'];
export type Clock = 'dots' | 'flap';
export const CLOCKS: Clock[] = ['dots', 'flap']; // an older save with a clock that is gone falls back to dots
/** the kinds of live thing the pill may show, each with its own switch */
export type PillShow = 'messages' | 'codes' | 'calls' | 'apps' | 'timer' | 'alarm' | 'torch' | 'battery' | 'music';
export const PILL_SHOW: PillShow[] = ['messages', 'codes', 'calls', 'apps', 'timer', 'alarm', 'torch', 'battery', 'music'];
export type MsgStyle = 'words' | 'scroll' | 'wide';
export const MSG_STYLES: MsgStyle[] = ['words', 'scroll', 'wide'];
/** small, medium, large: the three sizes anything in the launcher can be set to */
export type Size3 = 's' | 'm' | 'l';
export const SIZES: Size3[] = ['s', 'm', 'l'];

export type PillOpt = {
  show: Record<PillShow, boolean>;
  msg: MsgStyle; // a message comes one word at a time, as a running line, or in a pill as wide as the dock
  split: boolean; // with two live things the second sits beside the pill in a small round display
  ring: boolean; // a ring of dots when something finishes
  rest: RestName[]; // what it may show when nothing is live (lib/rest.ts)
};
export const PILL_DEFAULTS: PillOpt = {
  show: { messages: true, codes: true, calls: true, apps: true, timer: true, alarm: true, torch: true, battery: true, music: true },
  msg: 'words',
  split: true,
  ring: true,
  rest: REST_DEFAULT,
};

const KEY = 'dotflo.v1';

export type Persisted = {
  v: 1;
  done: boolean; // first run finished
  dark: boolean;
  acc: string;
  auto: boolean; // the display changes by itself
  msg: boolean; // messages and music on
  people: boolean; // contacts in search
  loc: boolean; // approximate location for the weather face
  icons: 'dots' | 'plain' | 'line'; // dot tiles (the first dot icons, drawn by the launcher on a tile of dots), one colour, or dotted: each app's icon as a line of dots (the default)
  pack: string; // an installed icon pack used for plain icons, '' for the system's
  view: 'list' | 'text' | 'grid' | 'icons' | 'dial'; // how the app list is laid out. dial: a square display and a knob
  rail: Rail; // the alphabet at the edge of the app list
  listText: Size3; // how large the names in the app list are
  listIcon: Size3; // and the icons there
  dotIcons: boolean; // the launcher's own small icons (in widgets, keys, settings) as lines of dots
  dotText: boolean; // every word in the dot-matrix family
  ip: IconStyle; // how the dot-matrix pack looks: shape, colour, fill, dot size, glow
  tray: (string | null)[]; // package names: the apps on the home, sixteen places
  cols: 3 | 4; // how many app tiles in a row on the home
  dock: (string | null)[];
  hid: string[];
  names: Record<string, string>;
  use: Record<string, number>;
  tasks: Task[];
  wid: Wid[]; // widgets on the 4 by 4 grid
  tmin: number; // minutes a tap on the timer starts
  home: 3; // 3: the clock is a widget in the layout. 2 had it fixed above the grid; such a layout gets the clock added once. before 2: the layout is one of the instruments home. a layout saved before it used other widgets and is replaced once
  own: Wid[] | null; // the user's own layout, kept while one of the sets is in use
  clock: Clock;
  scheme: Scheme; // where the colours come from
  wall: boolean; // the wallpaper shows behind the home
  plain: string; // not empty: the launcher keeps the phone's own wallpaper one plain colour, and this is the colour of the picture that was there, which the tones are still made from
  line: 'date' | 'own'; // the serif line under the clock: the date, or the user's own words
  words: string;
  fav: (Fav | null)[]; // the four people on keys
  cal: boolean; // the calendar may be read
  tip: boolean; // the line "touch and hold to customise" still shows: nobody has held the home yet
  pill: PillOpt;
};

export const DEFAULTS: Persisted = {
  v: 1,
  done: false,
  dark: true,
  acc: ACCENTS[0],
  auto: true,
  msg: true,
  people: false,
  loc: false,
  icons: 'line',
  pack: '',
  view: 'dial',
  rail: 'dots',
  listText: 'm',
  listIcon: 'm',
  dotIcons: true,
  dotText: false,
  ip: ICON_DEFAULTS,
  tray: Array(16).fill(null),
  cols: 4,
  dock: [null, null],
  hid: [],
  names: {},
  use: {},
  tasks: [],
  wid: DEFAULT_WID,
  tmin: 5,
  home: 3,
  own: null,
  clock: 'dots',
  scheme: 'wall',
  wall: true,
  plain: '',
  line: 'date',
  words: '',
  fav: [null, null, null, null],
  cal: false,
  tip: true,
  pill: PILL_DEFAULTS,
};

const isObj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
const pkg = (v: unknown): v is string => typeof v === 'string' && /^[\w.]{1,200}$/.test(v);
export const okName = (v: unknown): v is string =>
  typeof v === 'string' && /^[a-z0-9 .-]{1,20}$/.test(v);
const okTask = (t: unknown): t is Task =>
  Array.isArray(t) &&
  t.length === 2 &&
  typeof t[0] === 'string' &&
  t[0].trim().length > 0 &&
  t[0].length <= 40 &&
  typeof t[1] === 'boolean';

const okFav = (v: unknown): Fav | null =>
  isObj(v) && typeof v.name === 'string' && v.name.trim().length > 0 && v.name.length <= 40 && typeof v.number === 'string' && v.number.length <= 30
    ? { name: v.name, number: v.number }
    : null;

export function sanitizePill(v: unknown): PillOpt {
  const o: PillOpt = { ...PILL_DEFAULTS, show: { ...PILL_DEFAULTS.show } };
  if (!isObj(v)) {
    return o;
  }
  if (isObj(v.show)) {
    for (const k of PILL_SHOW) {
      o.show[k] = v.show[k] !== false;
    }
  }
  o.msg = MSG_STYLES.includes(v.msg as MsgStyle) ? (v.msg as MsgStyle) : 'words';
  o.split = v.split !== false;
  o.ring = v.ring !== false;
  o.rest = Array.isArray(v.rest) ? REST.filter(n => (v.rest as unknown[]).includes(n)) : [...REST_DEFAULT];
  return o;
}

/** read saved state back piece by piece: an older or damaged copy loses only what is wrong */
export function sanitize(raw: unknown): Persisted | null {
  if (!isObj(raw) || raw.v !== 1) {
    return null;
  }
  const o: Persisted = { ...DEFAULTS, tray: [...DEFAULTS.tray], dock: [...DEFAULTS.dock], names: {}, use: {} };
  o.done = raw.done === true;
  o.dark = raw.dark !== false;
  if (typeof raw.acc === 'string' && ACCENTS.includes(raw.acc)) {
    o.acc = raw.acc;
  }
  o.auto = raw.auto !== false;
  o.msg = raw.msg !== false;
  o.people = raw.people === true;
  o.loc = raw.loc === true;
  o.icons = raw.icons === 'dots' || raw.icons === 'plain' ? raw.icons : 'line';
  o.pack = pkg(raw.pack) ? raw.pack : '';
  o.ip = sanitizeStyle(raw.ip);
  // only the dial and its knob for now (the owner, 2026-12-24): the list, the grid and the two others are not as good
  // yet and are not offered. they stay in the code; a saved choice of one of them becomes the dial
  o.view = 'dial';
  o.rail = RAILS.includes(raw.rail as Rail) ? (raw.rail as Rail) : 'dots';
  o.listText = SIZES.includes(raw.listText as Size3) ? (raw.listText as Size3) : 'm';
  o.listIcon = SIZES.includes(raw.listIcon as Size3) ? (raw.listIcon as Size3) : 'm';
  o.dotIcons = raw.dotIcons !== false;
  o.dotText = raw.dotText === true;
  const slots = (v: unknown, n: number) =>
    Array.isArray(v) && v.length === n && v.every(x => x === null || pkg(x)) ? (v as (string | null)[]) : null;
  // the home held four apps, then eight, now up to sixteen: an older list keeps its apps and gets empty places
  const pad = (a: (string | null)[] | null | undefined) => (a ? a.concat(Array(16 - a.length).fill(null)) : null);
  o.tray = slots(raw.tray, 16) ?? pad(slots(raw.tray, 8)) ?? pad(slots(raw.tray, 4)) ?? o.tray;
  o.cols = raw.cols === 3 ? 3 : 4;
  o.dock = slots(raw.dock, 2) ?? o.dock;
  if (Array.isArray(raw.hid)) {
    o.hid = raw.hid.filter(pkg);
  }
  if (isObj(raw.names)) {
    for (const [k, v] of Object.entries(raw.names)) {
      if (pkg(k) && okName(v)) {
        o.names[k] = v;
      }
    }
  }
  if (isObj(raw.use)) {
    for (const [k, v] of Object.entries(raw.use)) {
      if (pkg(k) && Number.isInteger(v) && (v as number) >= 0) {
        o.use[k] = v as number;
      }
    }
  }
  if (Array.isArray(raw.tasks) && raw.tasks.length <= 5 && raw.tasks.every(okTask)) {
    o.tasks = raw.tasks.map(t => [t[0], t[1]] as Task);
  }
  // a layout from before the instruments home is made of widgets that no longer exist: it starts over with the first set
  const layout = (v: unknown) => {
    const w = raw.home === 3 || raw.home === 2 ? sanitizeWid(v) : null;
    return w && raw.home === 2 ? withClock(w.filter(x => x.r + x.h <= 4)) : w;
  };
  o.wid = layout(raw.wid) ?? DEFAULT_WID.map(x => ({ ...x }));
  o.own = raw.own != null ? layout(raw.own) : null;
  o.clock = CLOCKS.includes(raw.clock as Clock) ? (raw.clock as Clock) : 'dots';
  o.scheme = SCHEMES.includes(raw.scheme as Scheme) ? (raw.scheme as Scheme) : 'wall';
  o.wall = raw.wall !== false;
  o.plain = typeof raw.plain === 'string' && /^#[0-9a-f]{6}$/i.test(raw.plain) ? raw.plain : '';
  o.line = raw.line === 'own' ? 'own' : 'date';
  o.words = typeof raw.words === 'string' ? raw.words.slice(0, 80) : '';
  o.fav = Array.isArray(raw.fav) && raw.fav.length === 4 ? raw.fav.map(okFav) : [null, null, null, null];
  o.cal = raw.cal === true;
  o.tip = raw.tip !== false;
  o.pill = sanitizePill(raw.pill);
  if (Number.isInteger(raw.tmin) && [5, 10, 25].includes(raw.tmin as number)) {
    o.tmin = raw.tmin as number;
  }
  return o;
}

let state: Persisted = DEFAULTS;
let ready = false;
const subs = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> = 0 as unknown as ReturnType<typeof setTimeout>;

const save = () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(e =>
      console.warn('dotflo: could not save', e),
    );
  }, 300);
};

export const get = () => state;

export function set(patch: Partial<Persisted> | ((s: Persisted) => Partial<Persisted>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  subs.forEach(f => f());
  if (ready) {
    save();
  }
}

export async function load(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const s = raw ? sanitize(JSON.parse(raw)) : null;
    if (s) {
      state = s;
    }
  } catch (e) {
    console.warn('dotflo: saved state unreadable, starting fresh', e);
  }
  ready = true;
  subs.forEach(f => f());
}

export async function reset(): Promise<void> {
  ready = false;
  clearTimeout(timer);
  await AsyncStorage.removeItem(KEY);
  state = { ...DEFAULTS, tray: [...DEFAULTS.tray], dock: [...DEFAULTS.dock] };
  ready = true;
  subs.forEach(f => f());
}

const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};

export const useStore = <T,>(sel: (s: Persisted) => T): T =>
  useSyncExternalStore(subscribe, () => sel(state));

export const useAll = () => useStore(s => s);
