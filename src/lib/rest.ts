// what the dock's display shows when nothing is live: its faces at rest.
// the owner chose them from design/rest-2.html (2026-12-23): flat pastel, two or three tones each, small pictures
// drawn dot by dot. he keeps the ones he likes in settings, and they can take turns.
// pure functions: the time and a few facts in, coloured dots out. drawn in ui/Pill.tsx.
// drawn for fine dots since the same day: the strip is ROWS (11) high inside a field of 17, the round display DISC (11)
// square inside 17, so a picture is twice the size in dots that it was and the same size on the glass.
// the faces and the creatures follow what the well-loved small ones do (docs/research/glyph.md, section 8):
//   no head is drawn: two eyes and a mouth, lit on the dark, are the face
//   eyes are 2 wide and taller than wide, at least 2 dots apart, low; the mouth is small with a row free above it
//   a blink shuts the eyes to one row; a look to the side moves the whole face one dot; a second tone is the blush
// why these and not others: docs/research/glyph.md (use the width, the pair, and stay calm at rest).

import { strip, strip3 } from './dots';

/** cream is the text's own tone; the others are the pastels. a face uses cream and at most two more */
export type Tone = 'c' | 'b' | 'p' | 'r' | 'l' | 's' | 'g';
export const TONES: Record<Tone, string> = { c: '#efe6d2', b: '#f0d58a', p: '#f0b59a', r: '#ecaec0', l: '#c3b6e6', s: '#a9c8e6', g: '#a8ccb0' };

export const REST = ['next', 'hour', 'weather', 'day', 'today', 'tape', 'hours', 'ghost', 'plant', 'heart', 'meters', 'planet', 'used', 'night'] as const;
export type RestName = (typeof REST)[number];
/** the words for settings: a name, and one line about it */
export const REST_WORDS: Record<RestName, [string, string]> = {
  next: ['what is next', 'the next alarm or event, and how long until it.'],
  hour: ['a picture for the hour', 'a cup in the morning, the sun by day, the moon at night, with the hour.'],
  weather: ['the weather', 'the sun, a cloud, rain or snow, as it is outside.'],
  day: ['the day as a line', 'the sun on its arc over a line of ground. at night, the moon.'],
  today: ['today in three marks', 'people who wrote, the battery, the next thing.'],
  tape: ['a tape', 'two reels. they turn a step when you come home, and with the music.'],
  hours: ['the hours', 'a mark for every hour of the day, this one in colour.'],
  ghost: ['someone who lives there', 'a small ghost that walks up and down. its face is beside it.'],
  plant: ['a plant', 'a seedling in the morning, a flower by the evening.'],
  heart: ['a heart', 'it beats while someone is waiting for an answer.'],
  meters: ['the meters', 'the bars of a hi-fi with nothing playing.'],
  planet: ['a planet', 'a planet and its moon, and stars going by.'],
  used: ['the hours you have used', 'how long the phone has been on today. needs "usage access", which android asks for once.'],
  night: ['good night', 'a moon, and nothing else.'],
};
export const REST_DEFAULT: RestName[] = ['next', 'hour', 'night'];
/** the faces that use the round display too. the pill is narrower while it is out, so their strip has fewer dots */
export const PAIRED: RestName[] = ['ghost', 'planet', 'night'];

export type Wx = 'clear' | 'cloud' | 'rain' | 'snow';
/** the kind of weather, from its words */
export const wxOf = (text: string): Wx => (/snow|sleet|hail/i.test(text) ? 'snow' : /rain|drizzle|shower|thunder|storm/i.test(text) ? 'rain' : /cloud|overcast|fog|mist|haze/i.test(text) ? 'cloud' : 'clear');

export type RestIn = {
  now: number;
  level: number; // battery, 0 to 100, under 0 when not known
  unread: number;
  nextAt: number; // when the next alarm or event is, 0 for none
  wx: Wx;
  deg?: [number, number, number]; // how warm it is now, today's lowest and highest
  playing: boolean;
  step: number; // how many times the home has come to the front: some faces move one step with it
  used: number; // minutes the phone has been used today, under 0 when not known
};

/** dots that are lit: place (row * cols + column) to tone */
export type Cells = Map<number, Tone>;
export type Face = { strip: Cells; disc?: Cells; ms: number }; // ms: when it changes next, 0 for not by itself
export const ROWS = 11; // the strip's picture
export const DISC = 11; // the round display's picture, square

// pictures, 5 by 5: drawn twice the size on the strip (one of these dots is four of the display's)
const S: Record<string, string[]> = {
  cup: ['.c.c.', 'ppp..', 'ppppp', 'ppp.p', 'pppp.'], // a mug: its handle at the right, steam over it
  sun: ['b.b.b', '.bbb.', 'bbbbb', '.bbb.', 'b.b.b'],
  moon: ['.ccc.', 'cc...', 'cc...', 'cc...', '.ccc.'],
  cloud: ['.....', '.cc..', 'cccc.', 'ccccc', '.....'],
  heart: ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'], // the micro:bit's
  heartSmall: ['.....', '.r.r.', '.rrr.', '..r..', '.....'], // the micro:bit's small one
  bolt: ['..bb.', '.bb..', 'bbbbb', '..bb.', '.bb..'],
  bell: ['..p..', '.ppp.', '.ppp.', 'ppppp', '..p..'],
  batt: ['.rrr.', 'r...r', 'r...r', 'rrrrr', 'rrrrr'], // nearly empty
  // pictures drawn dot for dot
  ghost: ['.lll.', 'l.l.l', 'lllll', 'lllll'], // the micro:bit's ghost (the rounded one), without its hem: that is drawn as feet that move
  sprout: ['.....', '.....', '..g..', '.gg..', '..g..'],
  leaves: ['..g..', 'g.g.g', '.ggg.', '..g..', '..g..'],
  flower: ['.r.r.', 'rr.rr', '.r.r.', '..g..', '.gg..'],
};

/** a surface of dots to draw on */
function board(cols: number, rows: number) {
  const m: Cells = new Map();
  const set = (x: number, y: number, t: Tone) => {
    const X = Math.round(x);
    const Y = Math.round(y);
    if (X >= 0 && Y >= 0 && X < cols && Y < rows) {
      m.set(Y * cols + X, t);
    }
  };
  /** words in the launcher's own 5 by 7 letters. returns how wide they came out */
  const text = (s: string, x0: number, y0: number, t: Tone = 'c') => {
    const c = strip([[s, false]]);
    c.forEach(([bits], x) => {
      for (let j = 0; j < 7; j++) {
        if ((bits >> j) & 1) {
          set(x0 + x, y0 + j, t);
        }
      }
    });
    return c.length;
  };
  /** a picture, at its own size or (k = 2) with each of its dots as four */
  const sprite = (name: string, x0: number, y0: number, k = 1) =>
    S[name].forEach((r, y) =>
      [...r].forEach((ch, x) => {
        if (ch !== '.') {
          for (let a = 0; a < k; a++) {
            for (let b = 0; b < k; b++) {
              set(x0 + x * k + a, y0 + y * k + b, ch as Tone);
            }
          }
        }
      }),
    );
  /** small digits, 3 by 5. returns how wide they came out */
  const small = (s: string, x0: number, y0: number, t: Tone) => {
    const c = strip3(s);
    c.forEach(([bits], x) => {
      for (let j = 1; j < 6; j++) {
        (bits >> j) & 1 && set(x0 + x, y0 + j - 1, t);
      }
    });
    return c.length;
  };
  /**
   * a line along the foot that says how much: n of its dots are whole, the rest of the way is every second dot.
   * it keeps clear of the pill's round ends. (a bare line was one stray dot in the corner when there was little)
   */
  const gauge = (n: number, tone: (k: number) => Tone, high = 1) => {
    const len = cols - 4;
    for (let k = 0; k < len; k++) {
      for (let y = 0; y < high; y++) {
        (k < Math.min(len, n) || (k % 2 === 0 && y === 0)) && set(2 + k, rows - 1 - y, tone(k));
      }
    }
  };
  return { m, set, text, sprite, small, gauge };
}
const wide = (s: string) => strip([[s, false]]).length;
const MIN = 60000;
const HOUR = 60 * MIN;
const hourOf = (now: number) => {
  const d = new Date(now);
  return d.getHours() + d.getMinutes() / 60;
};
/** late: from ten at night to six in the morning */
export const late = (now: number) => {
  const h = hourOf(now);
  return h >= 22 || h < 6;
};
const hourWord = (now: number) => {
  const h = new Date(now).getHours();
  return h === 0 ? '12AM' : h === 12 ? 'NOON' : h < 12 ? `${h}AM` : `${h - 12}PM`;
};

/**
 * a face on the round display: two eyes and a mouth, no head. `mood` is how the eyes and the mouth are; it blinks by
 * itself every few seconds and now and then looks to one side (the whole face moves a dot, as the small ones do).
 */
export function looks(mood: 'awake' | 'asleep' | 'glad', now: number): Cells {
  const d = board(DISC, DISC);
  const t = now / 1000;
  const blink = mood === 'awake' && Math.floor(t / 0.4) % 11 === 0;
  const dx = mood === 'awake' ? [0, 0, 0, 1, 0, 0, -1, 0][Math.floor(t / 2.4) % 8] : 0;
  const eye = (x: number) => {
    if (mood === 'asleep') {
      // asleep: a lid that curves down, three wide. (it was the blink's two dots in a row, and with a single dot for
      // a mouth the whole face was five specks: "find a better face for this")
      const m = x > 5 ? 8 : 2; // the two lids the same distance from the middle
      d.set(m - 1, 3, 'c');
      d.set(m, 4, 'c');
      d.set(m + 1, 3, 'c');
    } else if (blink) {
      d.set(x + dx, 4, 'c'); // shut: one row
      d.set(x + 1 + dx, 4, 'c');
    } else if (mood === 'glad') {
      d.set(x + dx, 4, 'c'); // an arch
      d.set(x + 1 + dx, 3, 'c');
      d.set(x + 2 + dx, 4, 'c');
    } else {
      for (let y = 2; y < 5; y++) {
        d.set(x + dx, y, 'c'); // open: two wide, three high
        d.set(x + 1 + dx, y, 'c');
      }
    }
  };
  eye(mood === 'glad' ? 1 : 2);
  eye(7);
  // the blush, under the outer corners
  const low = 6;
  [1, 2, 8, 9].forEach(x => d.set(x + dx, low, 'r'));
  if (mood === 'asleep' && Math.floor(t / 1.2) % 4 === 3) {
    // now and then a breath: the mouth goes round
    d.set(5, 7, 'c');
    d.set(4, 8, 'c');
    d.set(6, 8, 'c');
    d.set(5, 9, 'c');
  } else if (mood === 'asleep') {
    d.set(4, 7, 'c'); // the same small smile as awake
    d.set(5, 8, 'c');
    d.set(6, 7, 'c');
  } else {
    d.set(4 + dx, 7, 'c'); // a small smile, a row free above it
    d.set(5 + dx, 8, 'c');
    d.set(6 + dx, 7, 'c');
  }
  return d.m;
}

/**
 * the battery while it charges, or when it is low. not a face at rest but drawn the same way, so it is as fine and
 * has the same tones (it was an outline of a battery at the left edge and a number, all in one tone: "you cannot
 * tell whether it charges, the colour is not smart, the space is odd").
 * charging: a yellow bolt and the percent. the number's tone says how far it is: rose under 20, green from 80.
 * low: a battery with a little left in it and the percent, both in rose.
 * (a line along the foot as long as the charge was tried: at 6 percent it was one dot in the pill's corner.)
 */
export function power(level: number, low: boolean, cols: number): Cells {
  const b = board(cols, ROWS);
  const w = `${Math.max(0, Math.min(100, Math.round(level)))}`;
  const x0 = Math.floor((cols - (10 + 3 + wide(w))) / 2);
  b.sprite(low ? 'batt' : 'bolt', x0, 0, 2);
  b.text(w, x0 + 13, 2, low || level < 20 ? 'r' : level >= 80 ? 'g' : 'c');
  return b.m;
}

/** one face, as it is now. cols: how many dots the strip's picture may be across; it is ROWS high */
export function face(name: RestName, i: RestIn, cols = 36): Face {
  const b = board(cols, ROWS);
  const t = i.now / 1000;
  const h = hourOf(i.now);
  const mid = (w: number) => Math.floor((cols - w) / 2);
  const foot = ROWS - 1;
  switch (name) {
    case 'next': {
      const left = Math.max(0, Math.ceil((i.nextAt - i.now) / MIN));
      const w = left >= 60 ? `${Math.floor(left / 60)}H` : `${left}M`;
      const x0 = mid(10 + 3 + wide(w));
      b.sprite('bell', x0, 0, 2);
      b.text(w, x0 + 13, 1);
      b.gauge(Math.round(Math.min(1, left / 180) * (cols - 4)), () => 'g');
      return { strip: b.m, ms: MIN - (i.now % MIN) + 50 };
    }
    case 'hour': {
      const w = hourWord(i.now);
      const x0 = mid(10 + 2 + wide(w));
      b.sprite(h < 6 || h >= 19 ? 'moon' : h < 11 ? 'cup' : 'sun', x0, 0, 2);
      b.text(w, x0 + 12, 2);
      return { strip: b.m, ms: HOUR - (i.now % HOUR) + 50 };
    }
    case 'weather': {
      // the picture, then how warm it is now. (today's highest and lowest stood beside it in small digits: taken out
      // again, the owner's call)
      const now = i.deg ? `${Math.round(i.deg[0])}` : '';
      const x0 = mid(10 + (i.deg ? 3 + wide(now) : 0));
      i.deg && b.text(now, x0 + 13, 2);
      if (i.wx === 'clear') {
        b.sprite(late(i.now) ? 'moon' : 'sun', x0, 0, 2);
        return { strip: b.m, ms: 0 };
      }
      // a cloud alone stands on the number's own bottom line (it sat two rows higher, where it only belongs with
      // rain or snow falling under it)
      b.sprite('cloud', x0, i.wx === 'cloud' ? 1 : -1, 2);
      if (i.wx === 'rain' || i.wx === 'snow') {
        for (let k = 0; k < 4; k++) {
          const y = 8 + Math.floor((t * 2 + k * 1.5) % 3);
          b.set(x0 + 1 + k * 2 - (i.wx === 'rain' ? y - 8 : 0), y, i.wx === 'rain' ? 's' : 'c');
        }
      }
      return { strip: b.m, ms: i.wx === 'cloud' ? 0 : 520 };
    }
    case 'day': {
      for (let x = 0; x < cols; x++) {
        b.set(x, foot, 'g');
      }
      const dot2 = (x: number, y: number, tone: Tone) => [0, 1].forEach(a => [0, 1].forEach(c => b.set(Math.round(x) + a, Math.round(y) + c, tone)));
      if (h > 6 && h < 18) {
        const u = (h - 6) / 12;
        dot2(u * (cols - 2), 7 - Math.sin(u * Math.PI) * 7, 'b');
      } else {
        const u = ((h + 6) % 24) / 12;
        dot2(u * (cols - 2), 6 - Math.sin(u * Math.PI) * 4, 'c');
      }
      return { strip: b.m, ms: 10 * MIN };
    }
    case 'today': {
      const left = i.nextAt > i.now ? (i.nextAt - i.now) / HOUR : -1;
      // a small picture and under it its number, in the picture's tone: how many wrote, the battery in percent, how
      // long until the next thing (40M, 3H). it was a line of dots as long as the amount, which nobody could read
      const marks = ([
        ['heart', 'r', `${Math.min(99, i.unread)}`],
        ['bolt', 'b', i.level < 0 ? '' : `${Math.round(i.level)}`],
        ['bell', 'p', left < 0 ? '' : left < 1 ? `${Math.max(1, Math.round(left * 60))}M` : `${Math.min(99, Math.round(left))}H`],
      ] as [string, Tone, string][]).filter(k => k[2]);
      const ws = marks.map(k => Math.max(5, strip3(k[2]).length));
      let x = mid(ws.reduce((a, w) => a + w, 0) + 3 * (marks.length - 1));
      marks.forEach(([n, tone, num], k) => {
        b.sprite(n, x + Math.floor((ws[k] - 5) / 2), 0);
        b.small(num, x + Math.floor((ws[k] - strip3(num).length) / 2), 6, tone);
        x += ws[k] + 3;
      });
      return { strip: b.m, ms: MIN };
    }
    case 'tape': {
      const a = (i.playing ? Math.floor(t * 3) : i.step) % 4;
      const l = 6;
      const r = cols - 7;
      for (const cx of [l, r]) {
        // a whole ring, and one spoke that goes round
        for (let k = 0; k < 20; k++) {
          const an = (k / 20) * 2 * Math.PI;
          b.set(cx + Math.cos(an) * 4.4, 5 + Math.sin(an) * 4.4, 'c');
        }
        const sp = (a / 4) * Math.PI;
        [1.2, 2.6].forEach(r => {
          b.set(cx + Math.cos(sp) * r, 5 + Math.sin(sp) * r, 'c');
          b.set(cx - Math.cos(sp) * r, 5 - Math.sin(sp) * r, 'c');
        });
      }
      for (let x = l + 7; x < r - 5; x++) {
        for (let y = 3; y < 7; y++) {
          b.set(x, y, 'p');
        }
      }
      return { strip: b.m, ms: i.playing ? 340 : 0 };
    }
    case 'hours': {
      const now = Math.min(cols - 1, Math.floor((h / 24) * cols));
      for (let x = 0; x < cols; x++) {
        const hr = (x / cols) * 24;
        const tall = [6, 12, 18].some(k => Math.abs(hr - k) < 12 / cols);
        if (x <= now) {
          for (let y = tall ? 2 : 6; y < foot; y++) {
            b.set(x, y, x === now ? 'r' : 'c');
          }
        } else if (x % 2 === 0) {
          b.set(x, foot - 1, 'c');
        }
      }
      return { strip: b.m, ms: 15 * MIN };
    }
    case 'ghost': {
      const span = cols - 10;
      const p = Math.abs(((t * 2) % (span * 2)) - span);
      const x0 = Math.round(p);
      b.sprite('ghost', x0, 0, 2);
      // its hem: three feet, each two dots wide, that change places as it goes
      const step = Math.floor(t * 2.5) % 2;
      [0, 4, 8].forEach(x => {
        b.set(x0 + x + step, 8, 'l');
        b.set(x0 + x + 1 + step, 8, 'l');
        b.set(x0 + x + step, 9, 'l');
        b.set(x0 + x + 1 + step, 9, 'l');
      });
      return { strip: b.m, disc: looks(late(i.now) ? 'asleep' : 'awake', i.now), ms: 400 };
    }
    case 'plant': {
      // alone in the middle: a pot in peach, and what has grown out of it since the morning
      const x0 = mid(10);
      b.sprite(h < 11 ? 'sprout' : h < 17 ? 'leaves' : 'flower', x0, -2, 2);
      for (let x = 1; x < 9; x++) {
        b.set(x0 + x, 8, 'p');
        b.set(x0 + x, 9, 'p');
      }
      for (let x = 2; x < 8; x++) {
        b.set(x0 + x, 10, 'p');
      }
      return { strip: b.m, ms: HOUR - (i.now % HOUR) + 50 };
    }
    case 'heart': {
      const big = i.unread > 0 && Math.floor(t / 0.6) % 2 === 0;
      const w = i.unread > 0 ? String(Math.min(99, i.unread)) : '';
      const x0 = mid(10 + (w ? 3 + wide(w) : 0));
      b.sprite(big || i.unread === 0 ? 'heart' : 'heartSmall', x0, 0, 2);
      if (w) {
        b.text(w, x0 + 13, 2);
      }
      return { strip: b.m, ms: i.unread > 0 ? 600 : 0 };
    }
    case 'meters': {
      for (let x = 0; x < cols; x += 2) {
        const v = Math.max(1, Math.min(8, Math.round(3.6 + 2 * Math.sin(t * 1.2 + x * 0.3) + 1.6 * Math.sin(t * 0.7 + x * 0.85))));
        for (let k = 0; k < v; k++) {
          b.set(x, foot - k, 'g');
        }
        b.set(x, foot - v - (Math.sin(t * 0.9 + x) > 0.5 ? 2 : 1), 'c');
      }
      return { strip: b.m, ms: 520 };
    }
    case 'planet': {
      for (let k = 0; k < 14; k++) {
        const sp = [0.6, 1.3, 2.4][k % 3];
        // the stars keep clear of the round ends, where one was cut off
        b.set(3 + ((((k * 7.3 - t * sp) % (cols - 6)) + (cols - 6)) % (cols - 6)), (k * 5) % ROWS, 'c');
      }
      const cm = (t * 6) % 70;
      if (cm < cols + 3) {
        [0, 1, 2].forEach(a => cols - cm + a >= 3 && cols - cm + a < cols - 3 && b.set(cols - cm + a, 3, 'b'));
      }
      const d = board(DISC, DISC);
      for (let y = 0; y < DISC; y++) {
        for (let x = 0; x < DISC; x++) {
          if (Math.hypot(x - 5, y - 5) < 3.3) {
            d.set(x, y, 'l');
          }
        }
      }
      const an = t * 0.9;
      if (Math.sin(an) > -0.3 || Math.abs(Math.cos(an)) > 0.7) {
        d.set(5 + Math.cos(an) * 5, 5 + Math.sin(an) * 1.8, 'c');
      }
      return { strip: b.m, disc: d.m, ms: 520 };
    }
    case 'used': {
      // the number in cream, and under it a bar: sage up to four hours, peach beyond. ten minutes a dot
      const u = Math.max(0, i.used);
      const w = `${Math.floor(u / 60)}H${String(Math.floor(u % 60)).padStart(2, '0')}`;
      b.text(w, mid(wide(w)), 0);
      b.gauge(Math.round(u / 10), k => (k < 24 ? 'g' : 'p'), 2);
      return { strip: b.m, ms: 5 * MIN };
    }
    case 'night': {
      const x0 = mid(10 + 4 + 12);
      b.sprite('moon', x0, 0, 2);
      const y = Math.floor(t / 1.2) % 2;
      b.text('Z', x0 + 14, 3 - y, 's');
      b.text('Z', x0 + 21, 1 - y, 's');
      return { strip: b.m, disc: looks('asleep', i.now), ms: 1200 };
    }
  }
}

/**
 * which face shows now. first what cannot wait: something within three hours (when "what is next" is kept), then
 * the night (when "good night" is kept and it is late). otherwise one of the others that are kept: a different one
 * each time the home comes to the front when they take turns, else one for the whole day.
 * null: nothing is kept and they do not take turns: the display is its plain field.
 */
/** the two that come by themselves when it is their time, ahead of the others */
export const TIMED: RestName[] = ['next', 'night'];

/**
 * which face now. one rule, the one settings says in words: the ones switched on take turns, one step each time the
 * home comes to the front (or the display is swiped). one on: always that one. none: nothing.
 * (there was a second switch, "a different one each time", with a hidden rule: on with none kept meant all of them,
 * off meant one a day. the owner had one face kept and that switch on and waited for the face to change.)
 */
export function pick(kept: RestName[], i: RestIn): RestName | null {
  if (kept.includes('next') && i.nextAt > i.now && i.nextAt - i.now <= 3 * HOUR) {
    return 'next';
  }
  if (kept.includes('night') && late(i.now)) {
    return 'night';
  }
  // the hours used are left out while android has not been allowed to tell them
  const rest = kept.filter(n => !TIMED.includes(n) && (n !== 'used' || i.used >= 0));
  return rest.length ? rest[i.step % rest.length] : null;
}
