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
  ghost: ['someone who lives there', 'it walks up and down, and when it stops it looks about, waves or sits down for a moment. it hops when someone writes, dances to a song, sits down when the battery is low, waits out the rain, and nods off at night.'],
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
  // drawn dot for dot, ten across (the first one was five across with every dot as four: a lump, not a cloud)
  cloud: ['....ccc...', '..ccccccc.', '.ccccccccc', 'cccccccccc', 'cccccccccc', '.cccccccc.'],
  heart: ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'], // the micro:bit's
  heartSmall: ['.....', '.r.r.', '.rrr.', '..r..', '.....'], // the micro:bit's small one
  bolt: ['..bb.', '.bb..', 'bbbbb', '..bb.', '.bb..'],
  bell: ['..p..', '.ppp.', '.ppp.', 'ppppp', '..p..'],
  batt: ['.rrr.', 'r...r', 'r...r', 'rrrrr', 'rrrrr'], // nearly empty
  // pictures drawn dot for dot
  // what grows in the pot, ten across and eight high: two leaves in the morning, a bush by midday, a flower at night
  sprout: ['..........', '..........', '..........', '......gg..', '.....ggg..', '..gg.gg...', '..ggggg...', '....gg....'],
  leaves: ['....gg....', '.gg.gg.gg.', '.gggggggg.', '..gggggg..', 'gg..gg..gg', 'gggggggggg', '..gggggg..', '....gg....'],
  flower: ['....rr....', '..rrrrrr..', '..rr..rr..', '..rrrrrr..', '....rr....', '....gg.gg.', '.gg.gggg..', '..gggg....'],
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

/**
 * the one who lives in the dock. not a face on a display but a small body that does things, the way the small
 * figures in terminal programs are drawn: a block of a few dots with two holes for eyes, and what it is up to is
 * said by how it stands and moves, not by a mouth or cheeks.
 *   walk   two feet that change places
 *   look   it stands; its eyes go to one side
 *   blink  the eyes are half shut for a moment
 *   hop    it is off the ground with its arms out (someone wrote)
 *   sleep  it sits a row lower, no feet, its eyes two slits
 *   dance  it goes up and down on the beat, one arm out and then the other (a song plays)
 *   tired  it sits like one asleep, but its eyes are open and shut slowly (the battery is low)
 * (three faces were drawn here before and thrown out: a smile with a blush, twice, then two robot eyes.)
 */
export type Mood = 'walk' | 'look' | 'blink' | 'hop' | 'sleep' | 'dance' | 'tired';
/** drawn large: every dot of the figure is four of the display's (ten across, eight high, and two more for its feet). its eyes are finer than that, which is what lets them blink and look */
/** arms: off on the round display, where there is no room beside it for them */
export function pip(set: (x: number, y: number, t: Tone) => void, x0: number, y0: number, mood: Mood, f: number, tone: Tone = 'l', arms = true) {
  const up = mood === 'hop' && f % 2 === 1;
  const sat = mood === 'sleep' || mood === 'tired';
  const shut = mood === 'blink' || mood === 'sleep' || (mood === 'tired' && f % 6 > 2);
  const oy = y0 + (sat ? 2 : up ? -1 : mood === 'dance' ? f % 2 : 0); // sitting it has no feet and is on the ground
  const side = mood === 'look' ? (Math.floor(f / 4) % 2 ? 1 : -1) : 0;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 10; x++) {
      const round = y < 2 && (x < 2 || x > 7);
      // an eye is two dots wide: both rows open, or the lower one alone when it blinks or sleeps
      const inEye = (x - side === 2 || x - side === 3 || x - side === 6 || x - side === 7) && (shut ? y === 3 : y === 2 || y === 3);
      !round && !inEye && set(x0 + x, oy + y, tone);
    }
  }
  if (up) {
    [3, 4].forEach(y => (set(x0 - 1, oy + y, tone), set(x0 + 10, oy + y, tone))); // arms out
  }
  if (mood === 'dance' && arms) {
    // one arm out, then the other, two beats each
    const ax = Math.floor(f / 2) % 2 ? x0 + 10 : x0 - 1;
    [2, 3].forEach(y => set(ax, oy + y, tone));
  }
  // its hem: three feet, each two dots wide, that change places as it walks
  const step = mood === 'walk' ? f % 2 : 0;
  (sat || up ? [] : [0, 4, 8]).forEach(x => [0, 1].forEach(a => [8, 9].forEach(y => x + a + step < 10 && set(x0 + x + a + step, oy + y, tone))));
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
      b.sprite('cloud', x0, i.wx === 'cloud' ? 3 : 1);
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
      const f = Math.floor(t * 2.5);
      const d = board(DISC, DISC);
      if (i.unread > 0) {
        // someone wrote: it hops on the spot, and says so
        pip(b.set, mid(10), 1, 'hop', f);
        d.text('!', 5, 2, 'p');
        return { strip: b.m, disc: d.m, ms: 400 };
      }
      if (i.level >= 0 && i.level <= 15) {
        // the battery is low: it sits down, worn out. beside it a battery with one part left
        pip(b.set, mid(10), 0, 'tired', Math.floor(t));
        for (let x = 2; x <= 8; x++) {
          d.set(x, 3, 'c');
          d.set(x, 7, 'c');
        }
        [4, 5, 6].forEach(y => (d.set(2, y, 'c'), d.set(8, y, 'c'), d.set(3, y, 'p')));
        [4, 5, 6].forEach(y => d.set(9, y, 'c'));
        return { strip: b.m, disc: d.m, ms: 1000 };
      }
      if (i.playing) {
        // a song plays (and was put away from the dock): it dances on the spot, a note beside it
        pip(b.set, mid(10), 0, 'dance', f);
        [[6, 2], [7, 2], [8, 3], [6, 3], [6, 4], [6, 5], [6, 6], [4, 6], [5, 6], [3, 7], [4, 7], [5, 7], [6, 7], [4, 8], [5, 8]].forEach(([x, y]) => d.set(x, y - (f % 4 < 2 ? 0 : 1), 'l'));
        return { strip: b.m, disc: d.m, ms: 400 };
      }
      if (i.wx === 'rain') {
        // it rains: it stays where it is and looks about, and the drops fall on both sides of it. beside it, an umbrella
        const x0 = mid(10);
        pip(b.set, x0, 0, f % 7 === 0 ? 'blink' : 'look', f);
        for (let k = 0; k < 6; k++) {
          const x = k < 3 ? 1 + k * 3 : cols - 2 - (k - 3) * 3;
          (x < x0 - 2 || x > x0 + 11) && b.set(x, (f + k * 4) % ROWS, 's');
        }
        for (let x = 2; x <= 8; x++) {
          d.set(x, 4, 's');
          x > 2 && x < 8 && d.set(x, 3, 's');
          x > 3 && x < 7 && d.set(x, 2, 's');
        }
        [5, 6, 7, 8].forEach(y => d.set(5, y, 'c'));
        d.set(4, 8, 'c');
        return { strip: b.m, disc: d.m, ms: 400 };
      }
      // it walks up and down. every eleven seconds it stops for two and a half, looks about and blinks.
      // the walking is counted without the standing, so it goes on from where it stood
      const turn = t % 11;
      const stood = Math.floor(t / 11) * 2.5 + Math.min(2.5, Math.max(0, turn - 8.5));
      const span = cols - 10;
      const x0 = Math.round(Math.abs((((t - stood) * 2) % (span * 2)) - span));
      // what it does when it stops is not the same every time: it looks about, waves, sits down for a moment, or hops
      // late at night it is tired: every time it stops it nods off, a Z beside it, and then walks on. (it used to
      // sleep the whole night through; someone looking at the phone at two in the morning saw nothing happen)
      const act = late(i.now) ? 'doze' : ['look', 'wave', 'look', 'sit', 'hop', 'look', 'wave'][Math.floor(t / 11) % 7];
      const stands = turn > 8.5;
      if (stands && act === 'doze') {
        pip(b.set, x0, 0, 'sleep', f);
        d.text('Z', 3, 2 - (Math.floor(t / 1.2) % 2), 's');
        return { strip: b.m, disc: d.m, ms: 400 };
      }
      if (stands && act === 'sit') {
        pip(b.set, x0, 0, 'tired', f);
      } else if (stands && act === 'hop') {
        pip(b.set, x0, 1, 'hop', f);
      } else {
        pip(b.set, x0, 0, stands ? (f % 5 === 0 ? 'blink' : 'look') : f % 9 === 0 ? 'blink' : 'walk', f);
        if (stands && act === 'wave') {
          // one arm, up and down, on the side where there is room for it
          const ax = x0 + 10 < cols - 2 ? x0 + 10 : x0 - 1;
          [f % 2 ? 1 : 2, f % 2 ? 2 : 3].forEach(y => b.set(ax, y, 'l'));
        }
      }
      // beside it, what is on its mind: one dot, two, three, and again
      const n = 1 + (Math.floor(t / 0.8) % 3);
      for (let k = 0; k < n; k++) {
        d.set(3 + k * 2, 5, 'c');
        d.set(4 + k * 2, 5, 'c'); // each a dot two wide, so it reads on the round display
        d.set(3 + k * 2, 6, 'c');
        d.set(4 + k * 2, 6, 'c');
      }
      return { strip: b.m, disc: d.m, ms: 400 };
    }
    case 'plant': {
      // alone in the middle: a pot in peach, and what has grown out of it since the morning
      const x0 = mid(10);
      b.sprite(h < 11 ? 'sprout' : h < 17 ? 'leaves' : 'flower', x0, 0);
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
      // the sky it hangs in: a few stars that drift slowly, and now and then one that falls across
      for (let k = 0; k < 9; k++) {
        const sp = [0.25, 0.5, 0.9][k % 3];
        // the stars keep clear of the round ends, where one was cut off
        b.set(3 + ((((k * 7.3 - t * sp) % (cols - 6)) + (cols - 6)) % (cols - 6)), (k * 5 + 1) % ROWS, k % 4 === 0 && Math.floor(t / 1.5 + k) % 3 === 0 ? 'b' : 'c');
      }
      const cm = (t * 6) % 70;
      if (cm < cols + 3) {
        [0, 1, 2].forEach(a => cols - cm + a >= 3 && cols - cm + a < cols - 3 && b.set(cols - cm + a, 3 + Math.floor((cm - a) / 9), 'b'));
      }
      // the planet itself, with a ring across it that sticks out at both sides. a dark line above and under the
      // ring keeps the two apart (it was a plain round blob with a dot going round)
      const d = board(DISC, DISC);
      const ringY = (x: number) => 5 - Math.round((x - 5) * 0.4);
      for (let y = 0; y < DISC; y++) {
        for (let x = 0; x < DISC; x++) {
          const body = Math.hypot(x - 5, y - 5) < 3.4;
          if (x >= 1 && x <= 9 && y === ringY(x)) {
            d.set(x, y, 'c');
          } else if (body && Math.abs(y - ringY(x)) !== 1) {
            d.set(x, y, 'l');
          }
        }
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
      const d = board(DISC, DISC);
      if (i.playing) {
        // a song plays: nobody sleeps. where the Zs were, two notes that go up and down in turn, and the one who
        // lives here is up and dancing
        const f = Math.floor(t * 2.5);
        const note = (nx: number, ny: number) => ['..###', '..#.#', '..#..', '..#..', '.##..', '###..', '.#...'].forEach((r, yy) => [...r].forEach((ch, xx) => ch === '#' && b.set(nx + xx, ny + yy, 's')));
        note(x0 + 14, 3 - (f % 2));
        note(x0 + 21, 1 + (f % 2));
        pip(d.set, 1, 0, 'dance', f, 'l', false);
        return { strip: b.m, disc: d.m, ms: 400 };
      }
      const y = Math.floor(t / 1.2) % 2;
      b.text('Z', x0 + 14, 3 - y, 's');
      b.text('Z', x0 + 21, 1 - y, 's');
      // on the round display the one who lives here, asleep
      pip(d.set, 1, 0, 'sleep', 0);
      return { strip: b.m, disc: d.m, ms: 1200 };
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
/** skip: the two that come by themselves can be swiped away like any other; they are then left out for a while */
export function pick(kept: RestName[], i: RestIn, skip: RestName[] = []): RestName | null {
  if (kept.includes('next') && !skip.includes('next') && i.nextAt > i.now && i.nextAt - i.now <= 3 * HOUR) {
    return 'next';
  }
  if (kept.includes('night') && !skip.includes('night') && late(i.now)) {
    return 'night';
  }
  // the hours used are left out while android has not been allowed to tell them
  const rest = kept.filter(n => !TIMED.includes(n) && (n !== 'used' || i.used >= 0));
  return rest.length ? rest[i.step % rest.length] : null;
}
