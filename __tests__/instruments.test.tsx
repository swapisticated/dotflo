import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { centre, dotText, frame, lead, pic, put, strip, strip3 } from '../src/lib/dots';
import { busy, bx, coming, dayAt, dayXY, monthInfo, nextToday, sig, skyRows, slideOf, station, tempFrac, todays, tuneAt, type Data, type Ev } from '../src/lib/instr';
import { PC, calm, findCode, keys, kinds, label, minimal, show, span, tickFrame, timerEnds, type PillIn } from '../src/lib/pill';
import type { Live } from '../src/lib/native';
import { DEFAULTS, PILL_DEFAULTS, sanitize, sanitizePill } from '../src/lib/store';
import { fromSeed, makeTheme, okWall, onColour, type WallColors } from '../src/lib/theme';
import { parseWeather, wmo } from '../src/lib/weather';
import { KIND, KINDS, SETS, dims, type Wid } from '../src/lib/widgets';
import { Hero } from '../src/ui/Clock';
import { Instrument, Thumb, faderAt } from '../src/ui/Instruments';
import { LayoutCtx, ThemeCtx } from '../src/ui/kit';
import { Gallery, HomeMenu } from '../src/ui/Gallery';
import { Prefs } from '../src/ui/Prefs';
import { LivePill } from '../src/ui/Pill';

// the animation library's own mock does not load here (it wants its native half). the home uses a small part of it:
// a view, values, and a few ways to move them. here a value just holds what it was given
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  const same = (v: unknown) => v;
  return {
    __esModule: true,
    default: { View },
    useSharedValue: (v: unknown) => ({ value: v }),
    useAnimatedStyle: (f: () => object) => f(),
    withRepeat: same,
    withSequence: same,
    withTiming: same,
    withDelay: (_ms: number, v: unknown) => v,
    withSpring: same,
    cancelAnimation: () => {},
    Easing: { linear: same, ease: same, inOut: () => same, bezier: () => same },
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

// sunday 20 december 2026, 21:42. the same moment as design/instruments.html
const NOW = new Date(2026, 11, 20, 21, 42);
const at = (day: number, h: number, m = 0) => new Date(2026, 11, day, h, m).getTime();
const ev = (day: number, h: number, m: number, name: string): Ev => ({ t: at(day, h, m), end: at(day, h, m) + 3600000, name, allDay: false });
const EVENTS: Ev[] = [ev(3, 9, 0, 'dentist'), ev(20, 7, 0, 'gym'), ev(20, 10, 30, 'standup'), ev(20, 13, 0, 'lunch with arjun'), ev(20, 18, 0, 'groceries'), ev(20, 22, 30, 'call mom'), ev(21, 7, 0, 'gym'), ev(21, 10, 30, 'standup')];
const data = (o: Partial<Data> = {}): Data => ({
  now: NOW, events: EVENTS, cal: true, weather: { temp: 21, lo: 12, hi: 25, text: 'partly cloudy', sky: 'cloud', tomorrow: { lo: 11, hi: 23, text: 'rain', sky: 'rain' } }, loc: true,
  tasks: [['water the plants', false], ['pay rent', true], ['book the train', false]], access: true, unread: 2, sender: 'Maya', last: 'are we still on for 7?', when: at(20, 21, 31),
  media: { title: 'Night Drive', artist: 'Lowfi Radio', playing: true, duration: 180000, position: 60000, age: 0, speed: 1, at: Date.now() }, torch: false, timerEnd: 0, tmin: 5,
  level: 84, charging: false, alarm: at(21, 7), volume: 0.62, set: 'radio', clock: 'dots', line: 'tue 22 dec', marks: [], words: 'slow is smooth, smooth is fast.', fav: [{ name: 'Maya', number: '1' }, { name: 'Mom', number: '2' }, null, null], favNew: [2, 0, 0, 0], ...o,
});

describe('dots', () => {
  test('text becomes columns with one empty column between letters', () => {
    expect(strip([['12', false]]).length).toBe(11);
    expect(strip3('142/3').length).toBe(19);
    expect(lead('timer', '4:59').length).toBeLessThanOrEqual(PC);
    expect(pic('bolt')).toHaveLength(5);
  });
  test('columns are lit on a display, and what falls outside is dropped', () => {
    const f = centre(strip([['ON', true]]), frame(), PC);
    expect(f.hot.size).toBeGreaterThan(20);
    expect(Math.max(...f.hot)).toBeLessThan(PC * 7);
    expect(put(strip([['HELLO WORLD', false]]), -20, frame(), PC).on.size).toBeGreaterThan(0);
  });
  test('the clock in dots: five groups, the colon in the middle', () => {
    const d = dotText('21:42', 12, 3.6);
    expect(d.paths).toHaveLength(5);
    expect(Math.round(d.height)).toBe(79);
  });
});

describe('the day', () => {
  test('today in minutes, and what is next', () => {
    expect(todays(EVENTS, NOW).map(e => e[0])).toEqual([420, 630, 780, 1080, 1350]);
    expect(nextToday(EVENTS, NOW)).toEqual([1350, 'call mom']);
    expect(nextToday(EVENTS, new Date(2026, 11, 20, 23, 0))).toBeNull();
  });
  test('the band: a minute has a place, tuning reads it back and locks onto an event', () => {
    expect(bx(0)).toBe(4);
    expect(bx(1440)).toBe(324);
    expect(Math.round(tuneAt(bx(780)))).toBe(780);
    expect(station(todays(EVENTS, NOW), 800, 40)).toEqual([780, 'lunch with arjun']);
    expect(station(todays(EVENTS, NOW), 900, 40)).toBeNull();
  });
  test('the bands: a drag to the left looks ahead and locks onto the next event', () => {
    const list = todays(EVENTS, NOW);
    expect(slideOf(-36, list, 1302)).toBe(48); // 22:30 is 48 minutes ahead
    expect(slideOf(0, list, 1302)).toBe(0);
    expect(slideOf(9999, list, 1302)).toBe(-360);
  });
  test('coming up: the next things with how long until', () => {
    expect(coming(EVENTS, NOW, 3).map(c => [c.time, c.name, c.until])).toEqual([['22:30', 'call mom', 'in 48 min'], ['07:00', 'gym', 'tomorrow'], ['10:30', 'standup', 'tomorrow']]);
  });
});

describe('the month', () => {
  test('december 2026 starts on a tuesday and takes five rows', () => {
    expect(monthInfo(NOW)).toEqual({ n: 31, first: 1, rows: 5 });
    const [x, y] = dayXY(20, 1, 5);
    expect(dayAt(x, y, NOW)).toBe(20);
    expect(dayAt(23, 45, NOW)).toBe(0); // the monday before the 1st
  });
  test('days with something on them', () => {
    const b = busy(EVENTS, NOW);
    expect(b.get(20)).toBe(5);
    expect(b.get(3)).toBe(1);
    expect(b.has(4)).toBe(false);
  });
});

describe('weather', () => {
  test('codes become words and one of four pictures', () => {
    expect(wmo(0)).toEqual({ text: 'clear', sky: 'clear' });
    expect(wmo(63).sky).toBe('rain');
    expect(wmo(75).sky).toBe('snow');
    expect(wmo(3).text).toBe('overcast');
  });
  test('an answer is read piece by piece, and anything missing gives nothing', () => {
    const j = { current: { temperature_2m: 20.6, weather_code: 2 }, daily: { temperature_2m_max: [25.2, 23], temperature_2m_min: [12.4, 11], weather_code: [2, 61] } };
    expect(parseWeather(j)).toEqual({ temp: 21, lo: 12, hi: 25, text: 'partly cloudy', sky: 'cloud', tomorrow: { hi: 23, lo: 11, text: 'rain', sky: 'rain' } });
    expect(parseWeather({ current: { temperature_2m: 31, weather_code: 0 }, daily: { temperature_2m_max: [29], temperature_2m_min: [20] } })).toMatchObject({ hi: 31, tomorrow: null });
    expect(parseWeather({})).toBeNull();
    expect(parseWeather(null)).toBeNull();
  });
  test('the needle stays on its scale, and the pictures are 11 by 7', () => {
    expect(tempFrac({ temp: 21, lo: 12, hi: 25 })).toBeCloseTo(9 / 13);
    expect(tempFrac({ temp: 5, lo: 5, hi: 5 })).toBe(0.5);
    for (const sky of ['clear', 'cloud', 'rain', 'snow'] as const) {
      for (const step of [0, 1, 2, 3]) {
        const rows = skyRows(sky, step);
        expect(rows).toHaveLength(7);
        expect(rows.every(r => r.length === 11)).toBe(true);
      }
    }
  });
});

describe('the pill', () => {
  const base: PillIn = { now: 1000000, otp: null, tick: null, msg: null, unread: 0, low: 0, level: 84, charging: false, timerEnd: 0, alarm: 0, torch: false, song: null, lives: [], eq: Array(26).fill(3) };
  const live = (o: Partial<Live>): Live => ({ key: 'k', pkg: 'p', kind: 'progress', title: 'browser', text: 'report.pdf', short: '', progress: 0.5, base: 0, down: false, actions: [], ...o });

  test('an unanswered message stays on the display for half an hour, then lets go', () => {
    const waits = { ...base, unread: 1, msg: { from: 'maya', text: 'are we still on for 7?', at: base.now - 5 * 60000 } };
    expect(kinds(waits, PILL_DEFAULTS).map(x => x.kind)).toEqual(['ticker']);
    expect(show(kinds(waits, PILL_DEFAULTS)[0], waits, 'words', false).on.size).toBeGreaterThan(8);
    expect(kinds({ ...waits, unread: 0 }, PILL_DEFAULTS)).toEqual([]);
    expect(kinds({ ...waits, msg: { ...waits.msg, at: base.now - 31 * 60000 } }, PILL_DEFAULTS)).toEqual([]);
    expect(kinds({ ...waits, torch: true }, PILL_DEFAULTS).map(x => x.kind)).toEqual(['torch', 'ticker']);
  });
  test('the clock app\'s countdown and our timer are one thing, with the clock app\'s buttons', () => {
    const note = { key: 'k', pkg: 'clock', kind: 'clock' as const, title: 'Timer', text: '', short: '', progress: -1, base: base.now + 90000, down: true, actions: ['Pause', 'Add 1 min', 'Cancel'] };
    const both = kinds({ ...base, timerEnd: base.now + 60000, lives: [note] }, PILL_DEFAULTS);
    expect(both.map(x => x.kind)).toEqual(['timer']);
    expect(keys(both[0], { ...base, lives: [note] }).map(k => k.label)).toEqual(['pause', 'add 1 min', 'cancel', 'clock']);
    expect(timerEnds(both[0], base)).toBe(base.now + 90000);
    // started in the clock app, not here: still a timer
    expect(kinds({ ...base, lives: [note] }, PILL_DEFAULTS).map(x => x.kind)).toEqual(['timer']);
    // a stopwatch counts up: it stays its own thing
    expect(kinds({ ...base, lives: [{ ...note, down: false, base: base.now - 5000 }] }, PILL_DEFAULTS).map(x => x.kind)).toEqual(['clock']);
  });
  test('nothing live: a quiet grille with unread messages as accent dots', () => {
    expect(kinds(base, PILL_DEFAULTS)).toEqual([]);
    expect(calm(2).hot.size).toBe(2);
    expect(calm(0).hot.size).toBe(0);
  });
  test('the most pressing thing comes first, and a switch keeps a kind out', () => {
    const i: PillIn = { ...base, torch: true, timerEnd: base.now + 60000, song: { title: 'a', artist: 'b', playing: true, frac: 0.3 }, otp: { code: '482913', from: 'bank', until: base.now + 5000 }, lives: [live({ kind: 'call', base: base.now - 7000 })] };
    expect(kinds(i, PILL_DEFAULTS).map(x => x.kind)).toEqual(['otp', 'call', 'timer', 'torch', 'music']);
    expect(kinds(i, { ...PILL_DEFAULTS, show: { ...PILL_DEFAULTS.show, codes: false, music: false } }).map(x => x.kind)).toEqual(['call', 'timer', 'torch']);
    expect(kinds({ ...i, otp: { code: '1', from: 'x', until: base.now - 1 } }, PILL_DEFAULTS)[0].kind).toBe('call'); // a code is gone when its time is up
  });
  test('an alarm shows only when it is close, low battery only for a moment', () => {
    expect(kinds({ ...base, alarm: base.now + 10 * 60000 }, PILL_DEFAULTS).map(x => x.kind)).toEqual(['alarm']);
    expect(kinds({ ...base, alarm: base.now + 60 * 60000 }, PILL_DEFAULTS)).toEqual([]);
    expect(kinds({ ...base, low: base.now - 1000, level: 15 }, PILL_DEFAULTS).map(x => x.kind)).toEqual(['low']);
    expect(kinds({ ...base, low: base.now - 9000, level: 15 }, PILL_DEFAULTS)).toEqual([]);
  });
  test('every kind draws inside the display, small, opened, and in the small round one', () => {
    const lives: Live[] = [live({ kind: 'call', base: base.now - 7000 }), live({ kind: 'nav', title: '300 m', text: 'turn left' }), live({ kind: 'live', short: '24 min', progress: 0.4 }), live({ kind: 'clock', base: base.now - 3000 }), live({})];
    const i: PillIn = { ...base, otp: { code: '482913', from: 'bank', until: base.now + 9000 }, tick: { from: 'maya', text: 'are we still on for 7?', t0: base.now - 100 }, msg: { from: 'Maya', text: 'are we still on for 7?' }, unread: 2, low: base.now - 500, charging: true, timerEnd: base.now + 299000, alarm: base.now + 12 * 60000, torch: true, song: { title: 'Night Drive', artist: 'Lowfi Radio', playing: true, frac: 0.38 }, lives };
    const all = kinds(i, PILL_DEFAULTS);
    expect(all.map(x => x.kind)).toEqual(['otp', 'call', 'ticker', 'low', 'nav', 'live', 'timer', 'alarm', 'clock', 'progress', 'torch', 'charge', 'music']);
    for (const x of all) {
      for (const open of [false, true]) {
        const f = show(x, i, 'words', open);
        const lit = [...f.on, ...f.mid, ...f.hot];
        expect(lit.length).toBeGreaterThan(0);
        expect(Math.max(...lit)).toBeLessThan(PC * 7);
        expect(Math.min(...lit)).toBeGreaterThanOrEqual(0);
      }
      const m = minimal(x, i);
      expect(Math.max(...m.on, ...m.mid, ...m.hot, 0)).toBeLessThan(49);
      expect(typeof label(x, i)).toBe('string');
      expect(keys(x, i).length).toBeLessThanOrEqual(3);
    }
    expect(label(all[0], i)).toBe('code from bank · 9 s left');
    expect(keys(all.find(x => x.kind === 'music')!, i).map(k => k.act)).toEqual(['prev', 'toggle', 'next']);
  });
  test('a message: word by word with the sender first in the accent, or as a running line', () => {
    const t = { from: 'maya', text: 'are we still on for 7?', t0: 0 };
    const first = tickFrame(t, 100, 'words', PC);
    expect(first.hot.size).toBeGreaterThan(10);
    expect(first.on.size).toBe(0);
    const later = tickFrame(t, 1200, 'words', PC);
    expect(later.hot.size).toBe(0);
    expect(later.on.size).toBeGreaterThan(5);
    expect(span(t, 'words')).toBeGreaterThan(2000);
    expect(span(t, 'wide')).toBeGreaterThan(span(t, 'scroll') / 2);
    expect(tickFrame(t, 1700, 'scroll', PC)).not.toEqual(tickFrame(t, 2500, 'scroll', PC));
    expect(kinds({ ...base, tick: t, now: span(t, 'words') + 1 }, PILL_DEFAULTS)).toEqual([]); // shown once, then gone
  });
  test('a code is found only where the message reads like one', () => {
    expect(findCode('Your OTP is 482913. Do not share it.')).toBe('482913');
    expect(findCode('482913 is your verification code')).toBe('482913');
    expect(findCode('see you at 1830 near gate 4')).toBeNull();
    expect(findCode('call me on 9876543210 about the code')).toBeNull();
  });
});

describe('choices that are saved', () => {
  test('an older saved state gets the first set and the defaults of every new choice', () => {
    const old = sanitize({ v: 1, done: true, wid: [{ k: 'time', c: 0, r: 0, w: 2, h: 2 }] })!;
    expect(old.wid).toEqual(SETS.base);
    expect([old.clock, old.scheme, old.wall, old.line, old.cal]).toEqual(['dots', 'wall', true, 'date', false]);
    expect(old.pill).toEqual(PILL_DEFAULTS);
    expect(DEFAULTS.names).toEqual({});
  });
  test('what was chosen is read back, and nonsense is dropped', () => {
    const s = sanitize({ v: 1, home: 3, wid: SETS.desk, own: SETS.board, clock: 'flap', scheme: 'quiet', wall: false, line: 'own', words: 'x'.repeat(200), fav: [{ name: 'Maya', number: '1' }, { name: '', number: '2' }, 7, null], cal: true, pill: { show: { music: false, bogus: false }, msg: 'wide', split: false } })!;
    expect(s.wid).toEqual(SETS.desk);
    expect(s.own).toEqual(SETS.board);
    expect([s.clock, s.scheme, s.wall, s.line, s.cal]).toEqual(['flap', 'quiet', false, 'own', true]);
    expect(s.words).toHaveLength(80);
    // a layout from before the clock was a widget gets the clock on top, and the rest moves under it
    expect(sanitize({ v: 1, home: 2, wid: [{ k: 'music', c: 0, r: 0, w: 2, h: 2 }] })!.wid).toEqual([{ k: 'clock', c: 0, r: 0, w: 4, h: 2 }, { k: 'music', c: 0, r: 2, w: 2, h: 2 }]);
    expect(s.fav).toEqual([{ name: 'Maya', number: '1' }, null, null, null]);
    expect(s.pill).toEqual({ ...PILL_DEFAULTS, show: { ...PILL_DEFAULTS.show, music: false }, msg: 'wide', split: false });
    expect(sanitizePill('no')).toEqual(PILL_DEFAULTS);
    expect(sanitize({ v: 1, home: 2, clock: 'sundial', scheme: 'neon' })).toMatchObject({ clock: 'dots', scheme: 'wall' });
  });
});

describe('colours', () => {
  const roles = (pri: string) => ({ bg: '#141318', sf: '#201f25', key: '#35343a', ink: '#e5e1e9', soft: '#c9c5d0', faint: '#928f99', pri, onpri: '#2f295f', sec: '#c9c4d6', onsec: '#312f3c' });
  const wall: WallColors = { dark: roles('#c7bfff'), light: roles('#5b52a3'), lum: 0.5 };
  test('the wallpaper gives the surfaces and the accent, or only the surfaces', () => {
    expect(makeTheme(true, '#ff5a1f', 'wall', wall, true)).toMatchObject({ bg: '#141318', sf: '#201f25', key: '#35343a', acc: '#c7bfff', on: '#2f295f', lab: '#c9c5d0', mut: '#928f99', pic: true });
    expect(makeTheme(true, '#ff5a1f', 'quiet', wall, true).acc).toBe('#c9c4d6');
    expect(makeTheme(true, '#ff5a1f', 'fixed', wall, true)).toMatchObject({ bg: '#141318', acc: '#ff5a1f', on: '#111110' });
  });
  test('without the wallpaper, or on an older phone, the app keeps its own two tones', () => {
    expect(makeTheme(true, '#ff5a1f', 'fixed', wall, false)).toMatchObject({ bg: '#0d0d0d', acc: '#ff5a1f', pic: false, dim: 0 });
    expect(makeTheme(true, '#ff5a1f', 'wall', null, true)).toMatchObject({ bg: '#0d0d0d', acc: '#ff5a1f' });
    expect(makeTheme(true, '#ff5a1f', 'wall', wall, true).dim).toBe(0); // nothing is laid over the wallpaper
    // what stands on the picture is light, on the light theme too
    expect(makeTheme(false, '#ff5a1f', 'wall', wall, true).over).toBe(wall.dark.ink);
    expect(makeTheme(false, '#ff5a1f').over).toBe(makeTheme(false, '#ff5a1f').ink);
  });
  test('the tones made from one colour of the wallpaper: its hue, valid, and greys for a grey picture', () => {
    const green = fromSeed('#3f7a5c');
    expect(okWall({ ...green, lum: 0.3 })).toBe(true);
    const [r, g, b] = [1, 3, 5].map(i => parseInt(green.dark.pri.slice(i, i + 2), 16));
    expect(g).toBeGreaterThan(r);
    expect(g).toBeGreaterThan(b);
    const grey = fromSeed('#808080').dark.pri;
    expect(grey.slice(1, 3)).toBe(grey.slice(3, 5));
    expect(fromSeed('#3f7a5c').dark.bg).not.toBe(fromSeed('#7a3f5c').dark.bg);
  });
  test('what android sends is checked before it is used', () => {
    expect(okWall(wall)).toBe(true);
    expect(okWall({ ...wall, dark: { ...wall.dark, pri: 'red' } })).toBe(false);
    expect(okWall(null)).toBe(false);
    expect(onColour('#101010')).toBe('#ffffff');
    expect(onColour('#ff5a1f')).toBe('#111110');
  });
});

describe('what is drawn', () => {
  const theme = makeTheme(true, '#ff5a1f');
  const wrap = (el: React.ReactElement) => (
    <ThemeCtx.Provider value={theme}>
      <LayoutCtx.Provider value={{ s: 1, w: 360, h: 800, top: 0, bottom: 0, dy: 0 }}>{el}</LayoutCtx.Provider>
    </ThemeCtx.Provider>
  );
  const draw = async (el: React.ReactElement) => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      r = ReactTestRenderer.create(wrap(el));
    });
    return r;
  };
  const gone = (r: ReactTestRenderer.ReactTestRenderer) => ReactTestRenderer.act(async () => r.unmount());
  const texts = (r: ReactTestRenderer.ReactTestRenderer) => r.root.findAll(n => (n.type as unknown) === 'Text').map(n => [n.props.children].flat(9).filter(x => typeof x === 'string' || typeof x === 'number').join(''));
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('every kind at every size draws, with everything on and with nothing known', async () => {
    const empty = data({ events: [], cal: false, weather: null, loc: false, tasks: [], access: false, unread: 0, sender: '', last: '', when: 0, media: null, level: -1, alarm: 0, volume: -1, set: 'own', words: '', fav: [null, null, null, null], favNew: [0, 0, 0, 0] });
    for (const k of KINDS) {
      for (const size of KIND[k]) {
        const [w, h] = dims(size);
        const x: Wid = { k, c: 0, r: 0, w, h, l: 0 };
        for (const d of [data(), empty, data({ torch: true, timerEnd: NOW.getTime() + 272000, charging: true })]) {
          const r = await draw(<Instrument x={x} d={d} drag={null} tap={null} />);
          expect(r.toJSON()).not.toBeNull();
          expect(typeof sig(x, d)).toBe('string');
          await gone(r);
        }
      }
    }
  });
  test('instruments that are dragged draw while dragged', async () => {
    for (const [k, w, h] of [['day', 4, 1], ['day', 4, 2], ['music', 2, 2], ['timer', 2, 2], ['volume', 1, 2]] as [Wid['k'], number, number][]) {
      const r = await draw(<Instrument x={{ k, c: 0, r: 0, w, h }} d={data()} drag={{ x: 120, y: 30, x0: 150, y0: 12 }} tap={null} />);
      expect(r.toJSON()).not.toBeNull();
      await gone(r);
    }
    expect(faderAt(26)).toBe(1);
    expect(faderAt(126)).toBe(0);
    expect(faderAt(76)).toBeCloseTo(0.5);
  });
  test('the board says what is coming, the line says who wrote', async () => {
    const board = texts(await draw(<Instrument x={{ k: 'board', c: 0, r: 0, w: 4, h: 2 }} d={data()} drag={null} tap={null} />));
    expect(board).toEqual(expect.arrayContaining(['22:30', 'call mom', 'in 48 min', 'tomorrow']));
    const msg = texts(await draw(<Instrument x={{ k: 'message', c: 0, r: 0, w: 3, h: 1 }} d={data()} drag={null} tap={null} />));
    expect(msg).toEqual(expect.arrayContaining(['maya', '2 new · 21:31', 'are we still on for 7?']));
  });
  test('the clocks, with the date or the user\'s own words', async () => {
    for (const kind of ['dots', 'flap'] as const) {
      const r = await draw(<Hero kind={kind} now={NOW} line="sunday, december 20" marks={['alarm', 'timer', 'torch', 'charging']} tall={false} />);
      expect(r.root.findAll(n => n.props.accessibilityLabel === '21:42, sunday, december 20').length).toBeGreaterThan(0);
      await gone(r);
    }
  });
  test('the pill: quiet, live, split and opened', async () => {
    const input = { otp: null, tick: null, msg: null, unread: 2, low: 0, level: 84, charging: false, timerEnd: 0, alarm: 0, torch: false, lives: [] };
    const media = data().media;
    const props = { opt: PILL_DEFAULTS, fx: 0, active: true, open: false, onOpen: jest.fn(), onCalm: jest.fn(), onHold: jest.fn(), onKey: jest.fn(), bottom: 30 };
    const quiet = await draw(<LivePill {...props} input={input} media={null} />);
    expect(quiet.root.findAll(n => n.props.accessibilityLabel === 'search').length).toBeGreaterThan(0);
    const two = await draw(<LivePill {...props} input={{ ...input, torch: true }} media={media} />);
    expect(two.root.findAll(n => n.props.accessibilityLabel === 'torch, open').length).toBeGreaterThan(0);
    expect(two.root.findAll(n => n.props.accessibilityLabel === 'music, open').length).toBeGreaterThan(0);
    const whole = await draw(<LivePill {...props} opt={{ ...PILL_DEFAULTS, split: false }} input={{ ...input, torch: true }} media={media} />);
    expect(whole.root.findAll(n => n.props.accessibilityLabel === 'music, open').length).toBe(0);
  });
  test('settings: the first page, a part, and search', async () => {
    const props = { open: true, start: null, kb: 0, d: data(), layout: 'radio' as const, own: null, wallColours: { wall: '#c7bfff', quiet: '#c9c4d6' }, msgAllowed: false, onClose: jest.fn(), onLayout: jest.fn(), onEdit: jest.fn(), onWallpaper: jest.fn(), onSetup: jest.fn(), onMsg: jest.fn(), onPeople: jest.fn(), onCal: jest.fn(), onLoc: jest.fn() };
    const first = texts(await draw(<Prefs {...props} />));
    expect(first).toEqual(expect.arrayContaining(['settings', 'home screen', 'look', 'icons', 'app list', 'dock', 'access']));
    const home = await draw(<Prefs {...props} start="home" />);
    expect(texts(home)).toEqual(expect.arrayContaining(['home screen', 'style of the clock', 'dots', 'flip', 'apps in a row', 'ready-made layouts', 'rearrange the home screen']));
    expect(home.root.findAll(n => typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.startsWith('layout: ') && typeof n.props.onPress === 'function').length).toBeGreaterThan(0);
    const dock = texts(await draw(<Prefs {...props} start="dock" />));
    expect(dock).toEqual(expect.arrayContaining(['messages', 'one-time codes', 'activity from other apps', 'two things at once']));
    // every setting is in the list once
    const look = texts(await draw(<Prefs {...props} start="look" />));
    expect(look.filter(x => x === 'dark or light').length).toBe(1); // every setting is there once
    expect(look).toEqual(expect.arrayContaining(['picture', 'muted', 'mine', 'show the wallpaper', 'change the wallpaper']));
    // the bar a hold brings up, and the gallery where every widget is drawn
    const menu = await draw(<HomeMenu open onPick={jest.fn()} onClose={jest.fn()} />);
    expect(texts(menu)).toEqual(['widgets', 'wallpaper', 'settings']);
    const gal = await draw(<Gallery open wid={SETS.radio} d={data()} onPick={jest.fn()} onClose={jest.fn()} />);
    expect(texts(gal).join(' ')).toContain('tap one to add it');
    // the drawings go in a moment after the sheet has come up
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(200);
    });
    expect(gal.root.findAll(n => n.props.accessibilityLabel === 'add day' && n.props.disabled === true).length).toBeGreaterThan(0);
    const drawn = await draw(<Thumb wid={SETS.pocket} on t={theme} />);
    expect(drawn.toJSON()).not.toBeNull();
  });
});

test('a message that has arrived and only waits asks for no redraw', () => {
  const { wait, span } = require('../src/lib/pill');
  const tick = { from: 'maya', text: 'are we still on for 7?', t0: 0 };
  const i = { now: Math.max(span(tick, 'words'), span(tick, 'scroll')) + 5000, tick, msg: { from: 'Maya', text: 'x' }, unread: 1 } as any;
  expect(wait({ kind: 'ticker' }, i, 'words', false)).toBe(0);
  expect(wait({ kind: 'ticker' }, i, 'scroll', false)).toBe(0);
  expect(wait({ kind: 'ticker' }, { ...i, now: 100 }, 'words', false)).toBeGreaterThan(0);
});
