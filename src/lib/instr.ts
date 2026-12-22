// what the instruments show: one data object for the whole home, and the small pure functions each instrument needs.
// ported from design/instruments.html, where the numbers (pixels, steps, limits) were tried. no react in here.
import type { Task } from './faces';
import { sz, type Wid } from './widgets';

/** a calendar event. an all-day one starts at midnight of its day, in the phone's own time */
export type Ev = { t: number; end: number; name: string; allDay: boolean };
export type Sky = 'clear' | 'cloud' | 'rain' | 'snow';
export type Day = { lo: number; hi: number; text: string; sky: Sky };
export type Wx = Day & { temp: number; tomorrow: Day | null };
/** one of the four people on keys */
export type Fav = { name: string; number: string };
export type Song = { title: string; artist: string; playing: boolean; duration: number; position: number; age: number; speed: number; at: number; art?: string };

export type Data = {
  now: Date;
  events: Ev[]; // sorted by start, from the first of this month to a few days ahead
  cal: boolean; // the calendar may be read
  weather: Wx | null;
  loc: boolean;
  tasks: Task[];
  access: boolean; // notification access, with messages and music switched on
  unread: number;
  sender: string; // who wrote last. kept after it is read, so the line never goes empty
  last: string; // what they wrote
  when: number; // when it came, 0 for never
  media: Song | null;
  torch: boolean;
  timerEnd: number; // 0 when no timer runs
  tmin: number; // minutes a tap on the timer key starts
  level: number; // battery in percent, -1 while not known
  charging: boolean;
  alarm: number; // when the next alarm rings, 0 for none
  volume: number; // media volume 0 to 1, -1 while not known
  set: string;
  clock: string; // which clock is drawn
  line: string; // what stands under it: the date, the user's own words, or a short notice
  marks: string[]; // small signs under the line: an alarm is set, a timer runs, the torch is on, the phone charges
  words: string;
  fav: (Fav | null)[];
  favNew: number[]; // unread messages per person
};

export const two = (n: number) => String(n).padStart(2, '0');
export const hm = (min: number) => two(Math.floor(min / 60) % 24) + ':' + two(Math.floor(min % 60));
export const clockOf = (t: number | Date) => {
  const d = new Date(t);
  return two(d.getHours()) + ':' + two(d.getMinutes());
};
export const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(s / 60) + ':' + two(s % 60);
};
export const dayMin = (d: Date) => d.getHours() * 60 + d.getMinutes();
export const dayStart = (d: Date | number) => {
  const x = new Date(d);
  return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
};
const DAY = 86400000;
export const WEEK = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
export const dateLine = (d: Date) => d.toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' }).toLowerCase();
/** the date for the line in dots under the clock: short, so the dots can stay large. "mon 22 dec" */
export const dateShort = (d: Date) => `${WEEK[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;

// ---------- the day ----------
/** today's timed events as [minute of the day, name] */
export function todays(ev: Ev[], now: Date): [number, string][] {
  const a = dayStart(now);
  return ev.filter(e => !e.allDay && e.t >= a && e.t < a + DAY).map(e => [Math.round((e.t - a) / 60000), e.name]);
}
/** the next timed thing today, for the line above the scale */
export function nextToday(ev: Ev[], now: Date): [number, string] | null {
  const m = dayMin(now);
  return todays(ev, now).find(([t]) => t > m) ?? null;
}

// the band: the whole day on 320 of the 328 units
export const bx = (min: number) => 4 + (min / 1440) * 320;
export const tuneAt = (x: number) => Math.max(0, Math.min(1439, ((x - 4) / 320) * 1440));
/** while tuning, the needle locks onto an event that is close */
export const station = (list: [number, string][], min: number, within: number) => list.find(([m]) => Math.abs(m - min) <= within) ?? null;

// the bands: the needle's place, and units per minute for the hours, days and months scales
export const NX = 124;
export const HP = 41 / 60;
export const DP = 112 / 1440;
export const MP = 150 / (31 * 1440);
/** how far the scales are slid, in minutes: back six hours at most, ahead eighteen. it locks onto an event within 18 minutes */
export function slideOf(dx: number, list: [number, string][], nowMin: number): number {
  const s = Math.max(-360, Math.min(1080, -dx / HP)) || 0;
  const hit = station(list, nowMin + s, 18);
  return hit ? hit[0] - nowMin : s;
}

// ---------- coming up ----------
export type Coming = { key: string; time: string; name: string; until: string };
/** the next n things from now on, with how long until each */
export function coming(ev: Ev[], now: Date, n: number): Coming[] {
  const t0 = now.getTime();
  const d0 = dayStart(now);
  return ev
    .filter(e => (e.allDay ? e.t >= d0 + DAY : e.t > t0))
    .slice(0, n)
    .map(e => {
      const days = Math.round((dayStart(e.t) - d0) / DAY);
      const min = Math.max(1, Math.round((e.t - t0) / 60000));
      const until = days === 0 ? (min < 60 ? `in ${min} min` : `in ${Math.floor(min / 60)} h${min % 60 ? ' ' + (min % 60) : ''}`) : days === 1 ? 'tomorrow' : days < 7 ? WEEK[new Date(e.t).getDay()] : `${new Date(e.t).getDate()} ${MONTHS[new Date(e.t).getMonth()]}`;
      return { key: `${e.t}${e.name}`, time: e.allDay ? 'all day' : clockOf(e.t), name: e.name, until };
    });
}

// ---------- the month ----------
/** days in this month, and where the first one sits in a week that starts on monday */
export function monthInfo(now: Date) {
  const n = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const first = (new Date(now.getFullYear(), now.getMonth(), 1).getDay() + 6) % 7;
  return { n, first, rows: Math.ceil((first + n) / 7) };
}
/** where a day's dot is in the 160-unit square */
export function dayXY(day: number, first: number, rows: number): [number, number] {
  const p = first + day - 1;
  return [23 + (p % 7) * 19, 45 + Math.floor(p / 7) * (rows > 5 ? 14.6 : 17.5)];
}
/** the day under a tap, or 0 */
export function dayAt(x: number, y: number, now: Date): number {
  const { n, first, rows } = monthInfo(now);
  const pitch = rows > 5 ? 14.6 : 17.5;
  const c = Math.round((x - 23) / 19);
  const r = Math.round((y - 45) / pitch);
  const day = r * 7 + c - first + 1;
  return c >= 0 && c < 7 && r >= 0 && r < rows && day >= 1 && day <= n ? day : 0;
}
/** how many things are on each day of this month */
export function busy(ev: Ev[], now: Date): Map<number, number> {
  const a = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const b = new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime();
  const o = new Map<number, number>();
  for (const e of ev) {
    if (e.t >= a && e.t < b) {
      const d = new Date(e.t).getDate();
      o.set(d, (o.get(d) ?? 0) + 1);
    }
  }
  return o;
}

// ---------- weather ----------
/** where now sits between today's low and high, 0 to 1 */
export const tempFrac = (w: { temp: number; lo: number; hi: number }) => (w.hi > w.lo ? Math.max(0, Math.min(1, (w.temp - w.lo) / (w.hi - w.lo))) : 0.5);

// weather pictures, 11 by 7 dots, drawn as outlines. the cloud drifts one dot; rain falls one row per step
const CLOUD = ['...###....', '..#...#...', '.#.....##.', '#.......#.', '#........#', '.########.', '..........'];
const TOP = ['..####....', '.#....##..', '#.......#.', '.#######..'];
const DROPS = ['.#..#..#...', '..#..#..#..', '...#..#..#.'];
const FLAKES = ['.#....#....', '....#....#.', '..#....#...'];
const SUN = ['.....#.....', '..#.....#..', '....###....', '#...###...#', '....###....', '..#.....#..', '.....#.....'];
export function skyRows(sky: Sky, step: number): string[] {
  if (sky === 'clear') {
    return SUN;
  }
  if (sky === 'rain' || sky === 'snow') {
    const fall = sky === 'rain' ? DROPS : FLAKES;
    return TOP.map(r => r + '.').concat([0, 1, 2].map(r => fall[(((step - r) % 3) + 3) % 3]));
  }
  return CLOUD.map(r => (step % 2 ? '.' + r : r + '.'));
}

// ---------- the wind-up timer ----------
/** where on the ring a point is, 0 at the top, going clockwise, 0 to 1. the ring is centred in a 160-unit square */
export const polar = (x: number, y: number) => ((Math.atan2(y - 80, x - 80) + Math.PI / 2) / (2 * Math.PI) + 1) % 1;
// ---------- music ----------
/** where the song is now, 0 to 1 */
export function songFrac(m: Song | null, now: number): number {
  if (!m || m.duration <= 0) {
    return 0;
  }
  const p = m.position + (m.playing ? (m.age + (now - m.at)) * m.speed : 0);
  return Math.max(0, Math.min(1, p / m.duration));
}

// ---------- when a widget has to be drawn again ----------
/** everything a widget shows, as one string. a widget redraws only when this changes */
export function sig(x: Wid, d: Data): string {
  const min = Math.floor(d.now.getTime() / 60000);
  switch (x.k) {
    case 'clock':
      return [min, d.clock, d.line, d.marks.join()].join('|');
    case 'day':
      return [min, d.cal, todays(d.events, d.now).join(';')].join('|');
    case 'board':
      return [d.cal, coming(d.events, d.now, 4).map(c => c.key + c.until).join(';')].join('|');
    case 'music':
      return [d.access, d.media?.title, d.media?.artist, d.media?.playing, d.media?.at].join('|');
    case 'weather':
      return [d.loc, JSON.stringify(d.weather)].join('|');
    case 'torch':
      return String(d.torch);
    case 'timer':
      return d.timerEnd ? `${d.timerEnd}|${Math.ceil((d.timerEnd - d.now.getTime()) / 1000)}` : `0|${d.tmin}`;
    case 'message':
      return [d.access, d.unread, d.sender, d.last, d.when].join('|');
    case 'month':
      return [dayStart(d.now), sz(x) === '2x2' ? [...busy(d.events, d.now)].join(';') : ''].join('|');
    case 'tasks':
      return JSON.stringify(d.tasks);
    case 'battery':
      return `${d.level}|${d.charging}`;
    case 'alarm':
      return `${min}|${d.alarm}`;
    case 'volume':
      return String(d.volume);
    case 'sets':
      return d.set;
    case 'words':
      return d.words;
    case 'person':
      return `${d.fav[x.l ?? 0]?.name ?? ''}|${d.favNew[x.l ?? 0] ?? 0}`;
  }
}
