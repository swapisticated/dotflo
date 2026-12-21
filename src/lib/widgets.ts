// widgets on the home: a grid 4 wide and ROWS high. cells of 66 with gaps of 16 on the home; drawn for 76 and 8 (see Widget.tsx). the clock is a widget like any other.
// a widget is an instrument: a control taken from a real machine and matched to the phone fact that behaves the
// same way (docs/instruments.md). the kind says what it is about, the size says which instrument is drawn.
// pure functions only. what each instrument shows is in instr.ts.

/** rows of the grid, from under the status bar down to the apps */
export const ROWS = 6;

export type Kind = 'clock' | 'day' | 'board' | 'music' | 'weather' | 'torch' | 'timer' | 'message' | 'month' | 'tasks' | 'battery' | 'alarm' | 'volume' | 'sets' | 'words' | 'person';
/** l: which of the four people a person key is for */
export type Wid = { k: Kind; c: number; r: number; w: number; h: number; l?: number };

// sizes each kind can take, smallest first. 1x1 is a round key, 2x1 a pill, 2x2 a square or a disc, 4 wide a strip
export const KIND: Record<Kind, string[]> = {
  clock: ['2x1', '4x1', '4x2'],
  day: ['4x1', '4x2'],
  board: ['4x2'],
  music: ['1x1', '2x2'],
  weather: ['1x1', '2x1', '2x2'],
  torch: ['1x1'],
  timer: ['1x1', '2x2'],
  message: ['1x1', '3x1'],
  month: ['1x1', '2x2'],
  tasks: ['2x2'],
  battery: ['2x1'],
  alarm: ['1x1'],
  volume: ['1x2'],
  sets: ['1x1'],
  words: ['4x1'],
  person: ['1x1'],
};
export const KINDS = Object.keys(KIND) as Kind[];
export const sz = (x: { w: number; h: number }) => `${x.w}x${x.h}`;

// what a person reads for a kind at a size. plain words: the owner asked for no invented names in the ui
export const NAME: Record<string, string> = {
  'clock 2x1': 'clock, small',
  'clock 4x1': 'clock',
  'clock 4x2': 'clock and date',
  'day 4x1': 'day',
  'day 4x2': 'day, week, month',
  'board 4x2': 'upcoming',
  'music 1x1': 'play / pause',
  'music 2x2': 'music',
  'weather 1x1': 'weather, small',
  'weather 2x1': 'weather',
  'weather 2x2': 'weather, large',
  'torch 1x1': 'torch',
  'timer 1x1': 'timer',
  'timer 2x2': 'timer dial',
  'message 1x1': 'unread count',
  'message 3x1': 'last message',
  'month 1x1': 'date',
  'month 2x2': 'calendar',
  'tasks 2x2': 'tasks',
  'battery 2x1': 'battery',
  'alarm 1x1': 'alarm',
  'volume 1x2': 'volume',
  'sets 1x1': 'switch layout',
  'words 4x1': 'your text',
  'person 1x1': 'contact',
};
export const nameOf = (x: Wid) => NAME[`${x.k} ${sz(x)}`] ?? x.k;
// what a kind is about, for the picker
export const ABOUT: Record<Kind, string> = {
  clock: 'clock',
  day: 'day',
  board: 'upcoming',
  music: 'music',
  weather: 'weather',
  torch: 'torch',
  timer: 'timer',
  message: 'messages',
  month: 'date and calendar',
  tasks: 'tasks',
  battery: 'battery',
  alarm: 'alarm',
  volume: 'volume',
  sets: 'switch layout',
  words: 'your text',
  person: 'contact',
};

// ---------- the sets: whole faces a user can choose. each is a layout on the same grid ----------
export type SetName = 'base' | 'clean' | 'radio' | 'tuner' | 'desk' | 'board' | 'pocket';
export const SETNAMES: SetName[] = ['base', 'clean', 'radio', 'tuner', 'desk', 'board', 'pocket'];
const W = (k: Kind, c: number, r: number, w: number, h: number, l?: number): Wid => (l == null ? { k, c, r, w, h } : { k, c, r, w, h, l });
/** a layout drawn before the clock was a widget: the clock goes on top and everything else moves two rows down */
export const withClock = (wid: Wid[]): Wid[] => [W('clock', 0, 0, 4, 2), ...wid.map(x => ({ ...x, r: x.r + 2 }))];
const faces = (o: Record<SetName, Wid[]>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, withClock(v)])) as Record<SetName, Wid[]>;
export const SETS: Record<SetName, Wid[]> = faces({
  // where a new home starts, the owner's own arrangement: the clock, two squares under it (weather, music), then empty
  // space down to the apps. onboarding will later let a user change this before they land on it
  base: [W('weather', 0, 0, 2, 2), W('music', 2, 0, 2, 2)],
  // nothing but the clock and the apps.
  clean: [],
  // a printed scale for the whole day, a dial for music, a range for weather, two keys, a counter with its line
  radio: [W('day', 0, 0, 4, 1), W('music', 0, 1, 2, 2), W('weather', 2, 1, 2, 1), W('torch', 2, 2, 1, 1), W('timer', 3, 2, 1, 1), W('message', 0, 3, 1, 1), W('message', 1, 3, 3, 1)],
  // hours, days and months slide under one needle
  tuner: [W('day', 0, 0, 4, 2), W('music', 0, 2, 2, 2), W('weather', 2, 2, 2, 1), W('torch', 2, 3, 1, 1), W('timer', 3, 3, 1, 1)],
  // a flap date, the alarm, battery cells, a needle meter for weather, the dial
  desk: [W('month', 0, 0, 1, 1), W('alarm', 1, 0, 1, 1), W('battery', 2, 0, 2, 1), W('weather', 0, 1, 2, 2), W('music', 2, 1, 2, 2)],
  // what is coming up as lines on a board, the month as dots, things to do as latching keys
  board: [W('board', 0, 0, 4, 2), W('month', 0, 2, 2, 2), W('tasks', 2, 2, 2, 2)],
  // only keys: four people, then weather, alarm, torch and timer
  pocket: [W('person', 0, 0, 1, 1, 0), W('person', 1, 0, 1, 1, 1), W('person', 2, 0, 1, 1, 2), W('person', 3, 0, 1, 1, 3), W('weather', 0, 1, 1, 1), W('alarm', 1, 1, 1, 1), W('torch', 2, 1, 1, 1), W('timer', 3, 1, 1, 1)],
});
export const copySet = (s: SetName): Wid[] => SETS[s].map(x => ({ ...x }));
export const DEFAULT_WID: Wid[] = SETS.base;

const key = (x: Wid) => `${x.k}${x.c}${x.r}${x.w}${x.h}${x.l ?? ''}`;
export const sameLayout = (a: Wid[], b: Wid[]) => a.length === b.length && a.map(key).sort().join() === b.map(key).sort().join();
/** the set a layout is, or 'own' when the user has changed it */
export const setOf = (wid: Wid[]): SetName | 'own' => SETNAMES.find(s => sameLayout(wid, SETS[s])) ?? 'own';
/** rows of the grid that hold something: the apps sit right under the last one */
export const usedRows = (wid: Wid[]) => wid.reduce((n, x) => Math.max(n, x.r + x.h), 0);

// ---------- the grid ----------
/**
 * rows of the grid that end above the apps. the apps stack up from the dock, so more rows of apps leave fewer rows
 * for widgets. in the home's own units: the grid starts at 104, the dock and the gap over it take 106 from 800
 */
/** an app on the home: tiles that fill the width, with a small gap */
export const APP_GAP = 8;
export const appTile = (cols: number) => (312 - (cols - 1) * APP_GAP) / cols;
export function rowsFor(places: number, cols: number): number {
  const tile = appTile(cols);
  const n = Math.max(1, Math.ceil(places / cols));
  const appsTop = 800 - 106 - n * tile - (n - 1) * APP_GAP;
  return Math.max(2, Math.min(ROWS, Math.floor((appsTop - 104 + 16 - 8) / 82)));
}
/** how many rows are open for widgets now. the app sets it from the apps on the home; every check below goes through `free` */
export const limit = { rows: ROWS };

export const free = (wid: Wid[], c: number, r: number, w: number, h: number, skip = -1) =>
  c >= 0 && r >= 0 && c + w <= 4 && r + h <= limit.rows &&
  wid.every((x, j) => j === skip || c >= x.c + x.w || x.c >= c + w || r >= x.r + x.h || x.r >= r + h);

/** the free place nearest to (c, r) for a w by h widget, or null when there is no room */
export function spot(wid: Wid[], w: number, h: number, skip = -1, c = 0, r = 0): [number, number] | null {
  let best: [number, number] | null = null;
  let bd = 99;
  for (let y = 0; y <= limit.rows - h; y++) {
    for (let x = 0; x <= 4 - w; x++) {
      if (free(wid, x, y, w, h, skip)) {
        const d = Math.abs(x - c) + Math.abs(y - r);
        if (d < bd) {
          bd = d;
          best = [x, y];
        }
      }
    }
  }
  return best;
}

/** saved layouts are read back carefully: any widget that is unknown, out of the grid or overlapping is dropped */
export function sanitizeWid(v: unknown): Wid[] | null {
  if (!Array.isArray(v) || v.length > 4 * ROWS) {
    return null;
  }
  const out: Wid[] = [];
  for (const x of v) {
    if (!x || typeof x !== 'object') {
      continue;
    }
    const o = x as Record<string, unknown>;
    const k = o.k as Kind;
    const [c, r, w, h] = [o.c, o.r, o.w, o.h];
    if (!KINDS.includes(k) || ![c, r, w, h].every(n => Number.isInteger(n))) {
      continue;
    }
    const y: Wid = { k, c: c as number, r: r as number, w: w as number, h: h as number };
    if (!KIND[k].includes(sz(y)) || !free(out, y.c, y.r, y.w, y.h)) {
      continue;
    }
    if (Number.isInteger(o.l) && (o.l as number) >= 0 && (o.l as number) < 4) {
      y.l = o.l as number;
    }
    out.push(y);
  }
  return out;
}

// ---------- editing the home: every function returns a new layout, or null when there is no room ----------
export const dims = (size: string) => size.split('x').map(Number) as [number, number];

/** the cells no widget covers, as [column, row] */
export function freeCells(wid: Wid[]): [number, number][] {
  const o: [number, number][] = [];
  for (let r = 0; r < limit.rows; r++) {
    for (let c = 0; c < 4; c++) {
      if (free(wid, c, r, 1, 1)) {
        o.push([c, r]);
      }
    }
  }
  return o;
}

/** a new size keeps the top-left corner when it fits, otherwise goes to the nearest free place */
export function resize(wid: Wid[], i: number, size: string): Wid[] | null {
  const x = wid[i];
  const [w, h] = dims(size);
  const b = spot(wid, w, h, i, x.c, x.r);
  return b ? wid.map((y, j) => (j === i ? { k: y.k, c: b[0], r: b[1], w, h } : y)) : null;
}

/** move by tap: the widget's top-left goes to the tapped cell, pulled in from the right and bottom edges */
export function moveTo(wid: Wid[], i: number, c: number, r: number): Wid[] | null {
  const x = wid[i];
  const c2 = Math.min(c, 4 - x.w);
  const r2 = Math.min(r, ROWS - x.h);
  return free(wid, c2, r2, x.w, x.h, i) ? wid.map((y, j) => (j === i ? { ...y, c: c2, r: r2 } : y)) : null;
}

/** drop after a drag: a free place, or a swap with exactly one widget of the same size. nothing reflows by itself */
export function drop(wid: Wid[], i: number, c: number, r: number): Wid[] | null {
  const x = wid[i];
  const c2 = Math.max(0, Math.min(c, 4 - x.w));
  const r2 = Math.max(0, Math.min(r, ROWS - x.h));
  if (free(wid, c2, r2, x.w, x.h, i)) {
    return wid.map((y, j) => (j === i ? { ...y, c: c2, r: r2 } : y));
  }
  const hit = wid
    .map((y, j) => [y, j] as const)
    .filter(([y, j]) => j !== i && !(c2 >= y.c + y.w || y.c >= c2 + x.w || r2 >= y.r + y.h || y.r >= r2 + x.h));
  if (hit.length === 1 && hit[0][0].w === x.w && hit[0][0].h === x.h) {
    const [y, j] = hit[0];
    return wid.map((z, n) => (n === i ? { ...z, c: y.c, r: y.r } : n === j ? { ...z, c: x.c, r: x.r } : z));
  }
  return null;
}

/** a person key is for the first of the four people that has no key yet */
const person = (wid: Wid[], k: Kind, skip = -1): { l?: number } => {
  if (k !== 'person') {
    return {};
  }
  const used = new Set(wid.filter((x, j) => j !== skip && x.k === 'person').map(x => x.l ?? 0));
  return { l: [0, 1, 2, 3].find(n => !used.has(n)) ?? 0 };
};

/** a new widget at the nearest free place to (c, r) */
export function addWidget(wid: Wid[], k: Kind, size: string, c = 0, r = 0): Wid[] | null {
  const [w, h] = dims(size);
  const b = spot(wid, w, h, -1, c, r);
  return b ? [...wid, { k, c: b[0], r: b[1], w, h, ...person(wid, k) }] : null;
}

/** another widget in this one's place */
export function replaceWidget(wid: Wid[], i: number, k: Kind, size: string): Wid[] | null {
  const x = wid[i];
  const [w, h] = dims(size);
  const b = spot(wid, w, h, i, x.c, x.r);
  return b ? wid.map((y, j) => (j === i ? { k, c: b[0], r: b[1], w, h, ...person(wid, k, i) } : y)) : null;
}

export const removeWidget = (wid: Wid[], i: number) => wid.filter((_, j) => j !== i);
