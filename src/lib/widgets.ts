// widgets on the home: a 4 by 4 grid of 76-unit cells with 8-unit gaps.
// pure functions only: state in, dots and words out. ported from design/braun.html.
import type { Task } from './faces';

export type Kind = 'time' | 'weather' | 'day' | 'month' | 'tasks' | 'music' | 'message' | 'torch' | 'timer';
export type Wid = { k: Kind; c: number; r: number; w: number; h: number; l?: number };
export type IconName = 'torch' | 'timer' | 'play' | 'pause' | 'musicOff';

// sizes each kind can take, smallest first. 1x1 is a circle, 2x1 a pill, 2x2 a square (music: the disc), 4x2 wide
export const KIND: Record<Kind, string[]> = {
  time: ['2x1', '2x2', '4x2'],
  weather: ['1x1', '2x1', '2x2'],
  day: ['2x2', '4x2'],
  month: ['2x2'],
  tasks: ['2x2'],
  music: ['1x1', '2x2'],
  message: ['2x1', '2x2'],
  torch: ['1x1', '2x1'],
  timer: ['1x1', '2x1'],
};
export const KINDS = Object.keys(KIND) as Kind[];
export const sz = (x: { w: number; h: number }) => `${x.w}x${x.h}`;

// dot field per kind and size: [columns, rows, width in units]. no entry: an icon. 'rows': the four progress rows
export const FLD: Record<string, [number, number, number] | 'rows'> = {
  'time 2x1': [25, 9, 144],
  'time 2x2': [15, 15, 144],
  'time 4x2': [27, 9, 312],
  'weather 1x1': [15, 7, 54],
  'weather 2x1': [15, 7, 82],
  'weather 2x2': [15, 12, 144],
  'day 2x2': [15, 12, 144],
  'day 4x2': 'rows',
  'month 2x2': [15, 12, 144],
  'tasks 2x2': [15, 12, 144],
  'message 2x1': [11, 7, 60],
  'message 2x2': [15, 12, 144],
  'timer 1x1': [11, 7, 44],
  'timer 2x1': [25, 7, 112],
};
export const field = (x: Wid) => FLD[`${x.k} ${sz(x)}`];

// levels: a sideways swipe inside the widget. the wide day widget shows all four at once instead.
// weather gets levels once there is a forecast to show.
export const levels = (x: Wid) => (x.k === 'day' && x.w === 2 ? 4 : 0);
export const labelled = (x: Wid) => x.w > 1 && !/^time |^day 4/.test(`${x.k} ${sz(x)}`);

export const DEFAULT_WID: Wid[] = [
  { k: 'time', c: 0, r: 0, w: 2, h: 2 },
  { k: 'weather', c: 2, r: 0, w: 2, h: 2 },
  { k: 'music', c: 0, r: 2, w: 2, h: 2 },
  { k: 'message', c: 2, r: 2, w: 2, h: 1 },
  { k: 'torch', c: 2, r: 3, w: 1, h: 1 },
  { k: 'timer', c: 3, r: 3, w: 1, h: 1 },
];

// ---------- the grid ----------
export const free = (wid: Wid[], c: number, r: number, w: number, h: number, skip = -1) =>
  c >= 0 && r >= 0 && c + w <= 4 && r + h <= 4 &&
  wid.every((x, j) => j === skip || c >= x.c + x.w || x.c >= c + w || r >= x.r + x.h || x.r >= r + h);

/** the free place nearest to (c, r) for a w by h widget, or null when there is no room */
export function spot(wid: Wid[], w: number, h: number, skip = -1, c = 0, r = 0): [number, number] | null {
  let best: [number, number] | null = null;
  let bd = 99;
  for (let y = 0; y <= 4 - h; y++) {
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
  if (!Array.isArray(v) || v.length > 16) {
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

// ---------- dot font: 5 by 7, columns as hex, lowest bit at the top ----------
const G: Record<string, string> = {
  '0': '3E5149453E', '1': '00427F4000', '2': '4261514946', '3': '2141454B31', '4': '1814127F10',
  '5': '2745454539', '6': '3C4A494930', '7': '0171090503', '8': '3649494936', '9': '064949291E',
  ':': '14', '°': '060906', '%': '2313086462', '/': '2010080402', ' ': '0000', '-': '080808',
};

/** a short readout centred in a cols by rows field */
export function glyphs(s: string, cols: number, rows: number, o = new Set<number>()): Set<number> {
  const ch = [...s];
  const ws = ch.map(c => (G[c] ?? '').length / 2);
  let x = Math.max(0, (cols - ws.reduce((a, b) => a + b + 1, -1)) >> 1);
  const y = Math.max(0, (rows - 7) >> 1);
  ch.forEach((c, n) => {
    for (let i = 0; i < ws[n]; i++) {
      const b = parseInt(G[c].substr(i * 2, 2), 16);
      for (let j = 0; j < 7; j++) {
        if ((b >> j) & 1) {
          o.add((y + j) * cols + x + i);
        }
      }
    }
    x += ws[n] + 1;
  });
  return o;
}

const TW = 15;
const at = (r: number, c: number) => r * TW + c;
const range = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i);
const two = (n: number) => String(n).padStart(2, '0');

/** hours over minutes in the 15 by 15 square */
export function stacked(s: string): Set<number> {
  const o = new Set<number>();
  [...s].forEach((d, n) => {
    const c0 = 2 + (n % 2) * 6;
    const r0 = (n >> 1) * 8;
    for (let i = 0; i < 5; i++) {
      const b = parseInt(G[d].substr(i * 2, 2), 16);
      for (let j = 0; j < 7; j++) {
        if ((b >> j) & 1) {
          o.add(at(r0 + j, c0 + i));
        }
      }
    }
  });
  return o;
}

const SUN = (() => {
  const o = new Set<number>();
  for (let j = 0; j < 12; j++) {
    for (let i = 0; i < TW; i++) {
      if (Math.hypot(i - 7, j - 5.5) < 2.3) {
        o.add(at(j, i));
      }
    }
  }
  for (let k = 0; k < 8; k++) {
    const t = (k * Math.PI) / 4;
    o.add(at(Math.round(5.5 + Math.sin(t) * 4.2), Math.round(7 + Math.cos(t) * 4.2)));
  }
  return o;
})();

const ENVELOPE = (() => {
  const o = new Set<number>();
  for (let c = 3; c <= 11; c++) {
    o.add(at(2, c));
    o.add(at(8, c));
  }
  for (let r = 2; r <= 8; r++) {
    o.add(at(r, 3));
    o.add(at(r, 11));
  }
  for (let i = 1; i <= 4; i++) {
    o.add(at(2 + i, 3 + i));
    o.add(at(2 + i, 11 - i));
  }
  return o;
})();

/** how far through today, the week, the month and the year */
export function prog(d: Date): [string, number][] {
  const m = d.getHours() * 60 + d.getMinutes();
  const y = d.getFullYear();
  const y0 = new Date(y, 0, 1).getTime();
  const dim = new Date(y, d.getMonth() + 1, 0).getDate();
  return [
    ['today', m / 1440],
    ['week', ((((d.getDay() + 6) % 7) * 1440 + m) / 10080)],
    [d.toLocaleDateString('en', { month: 'long' }).toLowerCase(), (d.getDate() - 1 + m / 1440) / dim],
    [String(y), (d.getTime() - y0) / (new Date(y + 1, 0, 1).getTime() - y0)],
  ];
}
const pct = (f: number) => Math.floor(f * 100) + '%';

// ---------- what each widget shows ----------
export type WInput = {
  now: Date;
  h24: boolean;
  unit: 'C' | 'F';
  weather: { temp: number; text: string } | null;
  loc: boolean;
  tasks: Task[];
  access: boolean;
  unread: number; // unread messages
  senders: number; // conversations with something unread
  sender: string; // the newest one
  playing: boolean;
  torch: boolean;
  timerLeft: number; // seconds, 0 when no timer runs
  tmin: number; // the timer length a tap starts
};

export type WOut = {
  on: Set<number>;
  mid: Set<number>;
  hot: Set<number>;
  label?: string;
  icon?: IconName;
  lit?: boolean; // the whole shape in the accent
  t?: string[]; // texts of the progress rows
  sig: string; // everything above in one string: a widget redraws only when this changes
};

const E = () => new Set<number>();
const out = (o: Partial<WOut>): WOut => {
  const r = { on: E(), mid: E(), hot: E(), ...o };
  const sig = [[...r.on].join(), [...r.mid].join(), [...r.hot].join(), r.label, r.icon, r.lit, r.t?.join()].join('|');
  return { ...r, sig };
};

export function render(x: Wid, i: WInput): WOut {
  const f = field(x);
  const fc = Array.isArray(f) ? f : ([15, 12, 144] as [number, number, number]);
  const square = x.w === 2 && x.h === 2;
  const deg = (c: number) => (i.unit === 'C' ? c : Math.round((c * 9) / 5 + 32)) + '°';
  switch (x.k) {
    case 'time': {
      const h = i.now.getHours();
      const t = two(i.h24 ? h : h % 12 || 12) + two(i.now.getMinutes());
      return out({ on: square ? stacked(t) : glyphs(t.slice(0, 2) + ':' + t.slice(2), fc[0], fc[1]) });
    }
    case 'weather': {
      const why = i.loc ? 'no weather yet' : 'location is off';
      if (!i.weather) {
        return out(square ? { mid: SUN, label: why } : { mid: glyphs('--°', fc[0], fc[1]), label: why });
      }
      const t = deg(i.weather.temp);
      const sky = i.weather.text.toLowerCase();
      return out(square ? { on: SUN, label: `${t} ${sky}` } : { on: glyphs(t, fc[0], fc[1]), label: `now, ${sky}` });
    }
    case 'day': {
      const P = prog(i.now);
      if (x.w === 4) {
        const on = E();
        const hot = E();
        const R = P.slice().reverse();
        R.forEach(([, v], r) => {
          const k = Math.min(29, Math.floor(v * 30));
          for (let c = 0; c < k; c++) {
            on.add(r * 30 + c);
          }
          (r === 3 ? hot : on).add(r * 30 + k);
        });
        return out({ on, hot, t: R.flatMap(([n, v]) => [n, pct(v)]) });
      }
      const [n, v] = P[x.l ?? 0];
      const k = Math.floor(v * 180);
      return out({ on: new Set(range(0, k)), hot: new Set([k]), label: `${pct(v)} of ${n === 'week' ? 'the week' : n}` });
    }
    case 'month': {
      const d = i.now;
      const on = E();
      const mid = E();
      const hot = E();
      const n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      const first = (new Date(d.getFullYear(), d.getMonth(), 1).getDay() + 6) % 7;
      for (let day = 1; day <= n; day++) {
        const p = first + day - 1;
        const k = at(((p / 7) | 0) * 2, 1 + (p % 7) * 2);
        (day < d.getDate() ? on : day === d.getDate() ? hot : mid).add(k);
      }
      return out({ on, mid, hot, label: `${d.toLocaleDateString('en', { month: 'short' }).toLowerCase()}, ${n - d.getDate()} days left` });
    }
    case 'tasks': {
      const on = E();
      const mid = E();
      const hot = E();
      const nx = i.tasks.findIndex(t => !t[1]);
      i.tasks.slice(0, 5).forEach(([name, done], n) => {
        const r = 1 + n * 2;
        (done ? on : n === nx ? hot : mid).add(at(r, 1));
        for (let c = 3; c < 3 + Math.min(11, Math.round(name.length * 0.6)); c++) {
          (done ? on : mid).add(at(r, c));
        }
      });
      const left = i.tasks.length;
      return out({ on, mid, hot, label: left ? `${i.tasks.filter(t => t[1]).length} of ${left} done` : 'no tasks' });
    }
    case 'message': {
      const more = i.senders > 1 ? ` +${i.senders - 1}` : '';
      if (square) {
        if (!i.access) {
          return out({ mid: ENVELOPE, label: 'access is off' });
        }
        return i.unread
          ? out({ on: ENVELOPE, hot: new Set([at(0, 12), at(0, 13), at(1, 12), at(1, 13)]), label: `${i.sender.toLowerCase()}, ${i.unread} new` })
          : out({ mid: ENVELOPE, label: 'nothing new' });
      }
      if (!i.access) {
        return out({ mid: glyphs('0', fc[0], fc[1]), label: 'access is off' });
      }
      return i.unread
        ? out({ hot: glyphs(String(Math.min(i.unread, 99)), fc[0], fc[1]), label: i.sender.toLowerCase() + more })
        : out({ mid: glyphs('0', fc[0], fc[1]), label: 'nothing new' });
    }
    case 'torch':
      return out({ icon: 'torch', lit: i.torch, label: `torch ${i.torch ? 'on' : 'off'}` });
    case 'timer': {
      if (i.timerLeft > 0) {
        const s = i.timerLeft;
        const txt = x.w === 2 ? two((s / 60) | 0) + ':' + two(s % 60) : String(Math.ceil(s / 60));
        return out({ hot: glyphs(txt, fc[0], fc[1]), label: 'timer, running' });
      }
      return x.w === 2 ? out({ on: glyphs(two(i.tmin) + ':00', fc[0], fc[1]), label: 'timer' }) : out({ icon: 'timer' });
    }
    case 'music':
      return out({ icon: !i.access ? 'musicOff' : i.playing ? 'pause' : 'play' });
  }
}

// ---------- editing the home: every function returns a new layout, or null when there is no room ----------
export const dims = (size: string) => size.split('x').map(Number) as [number, number];

/** the cells no widget covers, as [column, row] */
export function freeCells(wid: Wid[]): [number, number][] {
  const o: [number, number][] = [];
  for (let r = 0; r < 4; r++) {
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
  const r2 = Math.min(r, 4 - x.h);
  return free(wid, c2, r2, x.w, x.h, i) ? wid.map((y, j) => (j === i ? { ...y, c: c2, r: r2 } : y)) : null;
}

/** drop after a drag: a free place, or a swap with exactly one widget of the same size. nothing reflows by itself */
export function drop(wid: Wid[], i: number, c: number, r: number): Wid[] | null {
  const x = wid[i];
  const c2 = Math.max(0, Math.min(c, 4 - x.w));
  const r2 = Math.max(0, Math.min(r, 4 - x.h));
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

/** a new widget at the nearest free place to (c, r) */
export function addWidget(wid: Wid[], k: Kind, size: string, c = 0, r = 0): Wid[] | null {
  const [w, h] = dims(size);
  const b = spot(wid, w, h, -1, c, r);
  return b ? [...wid, { k, c: b[0], r: b[1], w, h }] : null;
}

/** another widget in this one's place */
export function replaceWidget(wid: Wid[], i: number, k: Kind, size: string): Wid[] | null {
  const x = wid[i];
  const [w, h] = dims(size);
  const b = spot(wid, w, h, i, x.c, x.r);
  return b ? wid.map((y, j) => (j === i ? { k, c: b[0], r: b[1], w, h } : y)) : null;
}

export const removeWidget = (wid: Wid[], i: number) => wid.filter((_, j) => j !== i);
