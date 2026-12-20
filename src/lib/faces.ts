// the seven faces of the dot field. each face is a pure function: state in, dots and words out.
export const W = 27;
export const H = 18;
export const N = W * H;

export type FaceName = 'time' | 'weather' | 'day' | 'month' | 'tasks' | 'music' | 'message';
export const FACES: FaceName[] = ['time', 'weather', 'day', 'month', 'tasks', 'music', 'message'];

export type Task = [string, boolean];

export type Face = {
  on: Set<number>;
  mid: Set<number>;
  hot: number[];
  line1: string;
  line2: string;
};

export type Weather = { temp: number; text: string; place: string };

export type FaceInput = {
  now: Date;
  tasks: Task[];
  playing: boolean;
  title: string;
  artist: string;
  progress: number; // 0..1
  eq: number[]; // 27 bar heights
  unread: number;
  sender: string;
  last: string;
  access: boolean;
  weather: Weather | null;
};

const G: Record<string, string> = {
  '0': '3E5149453E',
  '1': '00427F4000',
  '2': '4261514946',
  '3': '2141454B31',
  '4': '1814127F10',
  '5': '2745454539',
  '6': '3C4A494930',
  '7': '0171090503',
  '8': '3649494936',
  '9': '064949291E',
};

const two = (n: number) => String(n).padStart(2, '0');
const range = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i);

export const digits = (s: string): Set<number> => {
  const o = new Set<number>();
  [...s].forEach((d, n) => {
    const c0 = 8 + (n % 2) * 6;
    const r0 = 1 + (n >> 1) * 9;
    for (let i = 0; i < 5; i++) {
      const b = parseInt(G[d].substr(i * 2, 2), 16);
      for (let j = 0; j < 7; j++) {
        if ((b >> j) & 1) {
          o.add((r0 + j) * W + c0 + i);
        }
      }
    }
  });
  return o;
};

const sun = (() => {
  const o = new Set<number>();
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      if (Math.hypot(i - 13, j - 8.5) < 3.4) {
        o.add(j * W + i);
      }
    }
  }
  for (let k = 0; k < 8; k++) {
    for (const r of [5.6, 6.8]) {
      const t = (k * Math.PI) / 4;
      o.add(Math.round(8.5 + Math.sin(t) * r) * W + Math.round(13 + Math.cos(t) * r));
    }
  }
  return o;
})();

export const barLen = (t: string) => Math.max(3, Math.min(19, Math.round(t.length * 0.7)));

const EMPTY = new Set<number>();
const long = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en', o);

export const FACE: Record<FaceName, (i: FaceInput) => Face> = {
  time: ({ now: d }) => ({
    on: digits(two(d.getHours()) + two(d.getMinutes())),
    mid: EMPTY,
    hot: [],
    line1: long(d, { weekday: 'long' }),
    line2: long(d, { day: 'numeric', month: 'long' }),
  }),
  weather: ({ weather: w }) => ({
    on: sun,
    mid: EMPTY,
    hot: [],
    line1: w ? `${Math.round(w.temp)}° and ${w.text}` : 'No weather',
    line2: w ? 'in ' + w.place : 'allow location in settings',
  }),
  day: ({ now: d }) => {
    const m = d.getHours() * 60 + d.getMinutes();
    const k = Math.floor((m / 1440) * N);
    const l = 1440 - m;
    return {
      on: new Set(range(0, k)),
      mid: EMPTY,
      hot: [k],
      line1: Math.round(m / 14.4) + '% of today',
      line2: `${(l / 60) | 0} h ${l % 60} min left`,
    };
  },
  month: ({ now: d }) => {
    const on = new Set<number>();
    const mid = new Set<number>();
    const hot: number[] = [];
    const n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const f = (new Date(d.getFullYear(), d.getMonth(), 1).getDay() + 6) % 7;
    for (let x = 1; x <= n; x++) {
      const c = 3 + ((f + x - 1) % 7) * 3;
      const r = (((f + x - 1) / 7) | 0) * 3;
      const b = [r * W + c, r * W + c + 1, (r + 1) * W + c, (r + 1) * W + c + 1];
      if (x < d.getDate()) {
        b.forEach(k => on.add(k));
      } else if (x === d.getDate()) {
        hot.push(...b);
      } else {
        b.forEach(k => mid.add(k));
      }
    }
    return {
      on,
      mid,
      hot,
      line1: long(d, { month: 'long' }),
      line2: n - d.getDate() + ' days left',
    };
  },
  tasks: ({ tasks }) => {
    const on = new Set<number>();
    const mid = new Set<number>();
    const hot: number[] = [];
    const nx = tasks.findIndex(t => !t[1]);
    tasks.forEach(([t, dn], n) => {
      const l = barLen(t);
      for (const r of [2 + n * 3, 3 + n * 3]) {
        for (const c of [2, 3]) {
          const k = r * W + c;
          if (dn) {
            on.add(k);
          } else if (n === nx) {
            hot.push(k);
          } else {
            mid.add(k);
          }
        }
        for (let c = 6; c < 6 + l; c++) {
          (dn ? on : mid).add(r * W + c);
        }
      }
    });
    const done = tasks.filter(t => t[1]).length;
    return {
      on,
      mid,
      hot,
      line1: tasks.length ? `${done} of ${tasks.length} done` : 'No tasks',
      line2: !tasks.length ? 'hold to add one' : nx < 0 ? 'nothing left' : 'next: ' + tasks[nx][0],
    };
  },
  music: ({ playing, title, artist, progress, eq }) => {
    const on = new Set<number>();
    const mid = new Set<number>();
    eq.forEach((h, c) => {
      for (let j = 0; j < h; j++) {
        on.add((12 - j) * W + c);
      }
    });
    const pp = Math.max(0, Math.min(W - 1, Math.floor(progress * W)));
    for (let c = 0; c < W; c++) {
      if (c < pp) {
        on.add(15 * W + c);
      } else if (c > pp) {
        mid.add(15 * W + c);
      }
    }
    return {
      on,
      mid,
      hot: [15 * W + pp],
      line1: title || 'Nothing playing',
      line2: !title ? 'start a song' : playing ? artist : 'paused',
    };
  },
  message: ({ unread, sender, last, access }) => {
    const on = new Set<number>();
    for (let c = 6; c <= 20; c++) {
      on.add(4 * W + c);
      on.add(13 * W + c);
    }
    for (let r = 4; r <= 13; r++) {
      on.add(r * W + 6);
      on.add(r * W + 20);
    }
    for (let i = 1; i <= 7; i++) {
      on.add((4 + i) * W + 6 + i);
      on.add((4 + i) * W + 20 - i);
    }
    return {
      on,
      mid: EMPTY,
      hot: unread ? [2 * W + 21, 2 * W + 22, 3 * W + 21, 3 * W + 22] : [],
      line1: unread ? sender : 'Messages',
      line2: !access ? 'allow access in settings' : unread ? last : 'nothing new',
    };
  },
};

/** the faces the user can swipe through. weather is left out until there is some */
export const facesFor = (hasWeather: boolean): FaceName[] =>
  FACES.filter(f => f !== 'weather' || hasWeather);

/** the face the field moves to by itself: message, then music, then time */
export const autoFace = (unread: number, playing: boolean, access: boolean): FaceName =>
  unread && access ? 'message' : playing && access ? 'music' : 'time';

/** setup only: three rows of people, the first one marked */
export const peopleFace = (): Face => {
  const on = new Set<number>();
  const mid = new Set<number>();
  const hot: number[] = [];
  [7, 5, 9].forEach((len, n) => {
    for (const r of [2 + n * 3, 3 + n * 3]) {
      for (const c of [2, 3]) {
        if (n === 0) {
          hot.push(r * W + c);
        } else {
          on.add(r * W + c);
        }
      }
      for (let c = 6; c < 6 + len; c++) {
        (n === 0 ? on : mid).add(r * W + c);
      }
    }
  });
  return { on, mid, hot, line1: 'maya', line2: 'mom, arjun' };
};

/** made-up state, so setup can show what each face looks like */
export const sampleInput = (now: Date): FaceInput => ({
  now,
  tasks: [],
  playing: true,
  title: 'a song',
  artist: 'an artist',
  progress: 0.4,
  eq: [3, 6, 4, 8, 5, 9, 4, 7, 3, 6, 8, 5, 2, 6, 9, 4, 7, 5, 3, 8, 6, 4, 7, 2, 5, 3, 4],
  unread: 1,
  sender: 'maya',
  last: '7 pm?',
  access: true,
  weather: { temp: 27, text: 'clear', place: 'where you are' },
});
