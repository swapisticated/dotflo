import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ACCENTS } from './theme';
import { ICON_DEFAULTS, sanitizeStyle } from './iconStyle';
import type { IconStyle } from './iconStyle';
import type { Task } from './faces';
import { DEFAULT_WID, sanitizeWid, type Wid } from './widgets';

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
  icons: 'dots' | 'plain'; // the dot-matrix icon pack, or the system's own icons
  pack: string; // an installed icon pack used for plain icons, '' for the system's
  view: 'list' | 'text' | 'grid' | 'icons'; // how the app list is laid out
  ip: IconStyle; // how the dot-matrix pack looks: shape, colour, fill, dot size, glow
  tray: (string | null)[]; // package names
  dock: (string | null)[];
  hid: string[];
  names: Record<string, string>;
  use: Record<string, number>;
  tasks: Task[];
  wid: Wid[]; // widgets on the 4 by 4 grid
  tmin: number; // minutes a tap on the timer starts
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
  icons: 'plain',
  pack: '',
  view: 'list',
  ip: ICON_DEFAULTS,
  tray: [null, null, null, null, null, null, null, null],
  dock: [null, null],
  hid: [],
  names: {},
  use: {},
  tasks: [],
  wid: DEFAULT_WID,
  tmin: 5,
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

/** read saved state back piece by piece: an older or damaged copy loses only what is wrong */
export function sanitize(raw: unknown): Persisted | null {
  if (!isObj(raw) || raw.v !== 1) {
    return null;
  }
  const o: Persisted = { ...DEFAULTS, tray: [...DEFAULTS.tray], dock: [...DEFAULTS.dock] };
  o.done = raw.done === true;
  o.dark = raw.dark !== false;
  if (typeof raw.acc === 'string' && ACCENTS.includes(raw.acc)) {
    o.acc = raw.acc;
  }
  o.auto = raw.auto !== false;
  o.msg = raw.msg !== false;
  o.people = raw.people === true;
  o.loc = raw.loc === true;
  o.icons = raw.icons === 'dots' ? 'dots' : 'plain';
  o.pack = pkg(raw.pack) ? raw.pack : '';
  o.ip = sanitizeStyle(raw.ip);
  o.view = raw.view === 'text' || raw.view === 'grid' || raw.view === 'icons' ? raw.view : 'list';
  const slots = (v: unknown, n: number) =>
    Array.isArray(v) && v.length === n && v.every(x => x === null || pkg(x)) ? (v as (string | null)[]) : null;
  // the tray grew from four apps to eight: an older four keeps its apps and gets four empty slots
  o.tray = slots(raw.tray, 8) ?? slots(raw.tray, 4)?.concat([null, null, null, null]) ?? o.tray;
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
  o.wid = sanitizeWid(raw.wid) ?? DEFAULT_WID.map(x => ({ ...x }));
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
