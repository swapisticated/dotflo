import { calc } from '../src/lib/calc';
import { FACE, W, H, autoFace, digits, type FaceInput } from '../src/lib/faces';
import { sanitize, DEFAULTS } from '../src/lib/store';
import { rank, search, mostUsed, allApps, type AppInfo } from '../src/lib/search';

const app = (name: string, packageName = 'x.' + name): AppInfo => ({
  name,
  packageName,
  className: 'Main',
  updated: 0,
  system: false,
});

const input = (o: Partial<FaceInput> = {}): FaceInput => ({
  now: new Date(2026, 11, 20, 14, 30),
  tasks: [],
  playing: false,
  title: '',
  artist: '',
  progress: 0,
  eq: Array(W).fill(1),
  unread: 0,
  sender: '',
  last: '',
  access: true,
  weather: null,
  ...o,
});

describe('calc', () => {
  test('evaluates sums', () => {
    expect(calc('12*4')).toBe(48);
    expect(calc('(1+2)*3-4/2')).toBe(7);
    expect(calc('2 × 3')).toBe(6);
    expect(calc('-3+5')).toBe(2);
  });
  test('ignores what is not a sum', () => {
    expect(calc('12')).toBeNull();
    expect(calc('chrome')).toBeNull();
    expect(calc('1/0')).toBeNull();
    expect(calc('2**3')).toBeNull();
    expect(calc('alert(1)+1')).toBeNull();
  });
});

describe('faces', () => {
  test('time lights the digits of the minute', () => {
    const f = FACE.time(input());
    expect(f.line1).toBe('Sunday');
    expect(f.line2).toBe('December 20');
    expect(f.on.size).toBe(digits('1430').size);
    [...f.on].forEach(k => expect(k).toBeLessThan(W * H));
  });
  test('day marks the current dot', () => {
    const f = FACE.day(input());
    expect(f.line1).toBe('60% of today');
    expect(f.hot).toEqual([Math.floor((870 / 1440) * W * H)]);
  });
  test('month marks today in four dots', () => {
    const f = FACE.month(input());
    expect(f.hot).toHaveLength(4);
    expect(f.line2).toBe('11 days left');
  });
  test('tasks mark the next one', () => {
    const f = FACE.tasks(input({ tasks: [['a', true], ['fix the bike', false], ['gym', false]] }));
    expect(f.line1).toBe('1 of 3 done');
    expect(f.line2).toBe('next: fix the bike');
    expect(f.hot).toHaveLength(4);
  });
  test('tasks face with nothing to do', () => {
    expect(FACE.tasks(input()).line2).toBe('hold to add one');
  });
  test('message face shows the sender when unread', () => {
    const f = FACE.message(input({ unread: 2, sender: 'maya', last: '7 pm?' }));
    expect([f.line1, f.line2]).toEqual(['maya', '7 pm?']);
    expect(f.hot).toHaveLength(4);
  });
  test('message face asks for access', () => {
    expect(FACE.message(input({ access: false })).line2).toBe('allow access in settings');
  });
  test('music face', () => {
    const f = FACE.music(input({ title: 'song', artist: 'band', playing: true, progress: 0.5 }));
    expect([f.line1, f.line2]).toEqual(['song', 'band']);
    expect(f.hot).toEqual([15 * W + 13]);
    expect(FACE.music(input({ title: 'song', artist: 'band' })).line2).toBe('paused');
  });
  test('weather without data', () => {
    expect(FACE.weather(input()).line1).toBe('No weather');
    expect(FACE.weather(input({ weather: { temp: 26.6, text: 'clear', place: 'Pune' } })).line1).toBe(
      '27° and clear',
    );
  });
  test('automatic face priority', () => {
    expect(autoFace(1, true, true)).toBe('message');
    expect(autoFace(0, true, true)).toBe('music');
    expect(autoFace(0, true, false)).toBe('time');
    expect(autoFace(2, false, false)).toBe('time');
  });
});

describe('store.sanitize', () => {
  test('rejects unknown versions and junk', () => {
    expect(sanitize(null)).toBeNull();
    expect(sanitize({ v: 2 })).toBeNull();
    expect(sanitize([])).toBeNull();
  });
  test('keeps valid parts, drops bad ones', () => {
    const s = sanitize({
      v: 1,
      done: true,
      dark: false,
      acc: 'javascript:1',
      tray: ['a.b', null, 'c.d', null],
      dock: ['bad slot with spaces', null],
      names: { 'a.b': 'mail', 'c.d': 'NOT OK!' },
      use: { 'a.b': 4, 'c.d': -1 },
      tasks: [['read', true], ['', false]],
    })!;
    expect(s.done).toBe(true);
    expect(s.dark).toBe(false);
    expect(s.acc).toBe(DEFAULTS.acc);
    expect(s.tray).toEqual(['a.b', null, 'c.d', null, ...Array(12).fill(null)]); // an old four-app list grows to sixteen places
    expect(s.dock).toEqual(DEFAULTS.dock);
    expect(s.names).toEqual({ 'a.b': 'mail' });
    expect(s.use).toEqual({ 'a.b': 4 });
    expect(s.tasks).toEqual(DEFAULTS.tasks);
  });
  test('accepts a task list', () => {
    expect(sanitize({ v: 1, tasks: [['read', true]] })!.tasks).toEqual([['read', true]]);
  });
});

describe('search', () => {
  const apps = [app('Chrome'), app('Calculator'), app('Camera'), app('Maps'), app('WhatsApp')];
  const c = { apps, hidden: new Set<string>(), names: {}, use: { 'x.Camera': 5, 'x.Maps': 2 } };
  test('starts-with first, then most used', () => {
    expect(search('c', c).map(h => h.label)).toEqual(['camera', 'calculator', 'chrome']);
  });
  test('substring matches rank after prefix matches', () => {
    expect(search('ma', c).map(h => h.label)).toEqual(['maps']);
    // how well a name fits: whole, start, start of a later word, first letters of words, inside, letters in order
    expect(['maps', 'map', 'store', 'ps', 'lay', 'pst', 'xyz'].map(q => rank(q === 'maps' || q === 'map' ? 'maps' : 'play store', q))).toEqual([0, 1, 2, 3, 4, 5, -1]);
    expect(rank('whatsapp', 'wtsp')).toBe(5);
    expect(rank('whatsapp', 'ap')).toBe(4);
    expect(rank('chrome', 'hrm')).toBe(-1);
    expect(search('p', c).map(h => h.label)).toEqual(['maps', 'whatsapp']);
  });
  test('hidden apps are left out, renamed apps match the new name', () => {
    const h = { ...c, hidden: new Set(['x.Camera']), names: { 'x.Maps': 'atlas' } };
    expect(search('ca', h).map(x => x.label)).toEqual(['calculator']);
    expect(search('atl', h).map(x => x.label)).toEqual(['atlas']);
  });
  test('sum and people', () => {
    const r = search('12*4', c);
    expect(r[0]).toMatchObject({ kind: 'sum', label: '= 48' });
    const p = search('ma', c, [{ name: 'Maya', number: '555' }]);
    expect(p.at(-1)).toMatchObject({ kind: 'person', label: 'maya' });
  });
  test('most used and all', () => {
    expect(mostUsed(c).map(a => a.name)).toEqual(['Camera', 'Maps']);
    expect(allApps(c).map(a => a.name)).toEqual(['Calculator', 'Camera', 'Chrome', 'Maps', 'WhatsApp']);
  });
});

describe('what the head of the app list says', () => {
  const { between } = require('../src/lib/between');
  const now = new Date(2026, 11, 22, 18, 0);
  const base = { now, timerEnd: 0, cal: true, events: [], access: true, unread: 0, sender: '', level: 80, charging: false, words: '', weather: null };
  test('what needs attention comes first, the most pressing first', () => {
    expect(between({ ...base, timerEnd: now.getTime() + 90000, unread: 2 }, 0, 40, 'maps')).toMatchObject({ tag: 'TIMER', big: '1:30', sub: 'LEFT', tone: 'go' });
    expect(between({ ...base, events: [{ t: now.getTime() + 12 * 60000, end: 0, name: 'Call Mom', allDay: false }], unread: 2 }, 0, 40, 'maps')).toMatchObject({ tag: 'NEXT', big: '12 MIN', sub: '18:12', small: 'call mom', tone: 'hot' });
    expect(between({ ...base, unread: 2, sender: 'Maya' }, 0, 40, 'maps')).toMatchObject({ tag: 'NEW', big: '2', sub: 'MSGS', tone: 'hot' });
    expect(between({ ...base, level: 15 }, 0, 40, 'maps')).toMatchObject({ tag: 'LOW', big: '15%', tone: 'hot', bar: 0.15 });
  });
  test('with nothing pressing each opening says the next thing', () => {
    const seen = [0, 1, 2, 3, 4, 5, 6, 7].map(n => between(base, n, 40, 'maps'));
    expect(seen[0]).toMatchObject({ tag: 'DAY', big: '356', sub: 'OF 365', tone: 'calm' });
    expect(seen[2]).toMatchObject({ tag: 'APPS', big: '40', name: 'Apps', num: '40', unit: 'apps', small: 'you open maps most' });
    expect(seen.every((b: { tone: string }) => b.tone === 'calm')).toBe(true);
    expect(between({ ...base, words: 'slow is smooth' }, 1, 40, '')).toMatchObject({ tag: 'YOU', name: 'Slow is smooth', small: '' });
    expect(seen[0]).toMatchObject({ name: 'Day', num: '356', unit: 'of 365', small: '9 left in 2026' });
  });
});

describe('the small thing said in the dark', () => {
  const { ASIDES, PICS, aside, lit } = require('../src/lib/aside');
  test('every line has a moving picture of the right size, and the turns go round', () => {
    for (const a of ASIDES) {
      const p = PICS[a.pic];
      expect(p.frames.length).toBeGreaterThanOrEqual(2);
      expect(p.frames.length).toBeLessThanOrEqual(4);
      expect(p.ms).toHaveLength(p.frames.length);
      for (const f of p.frames) {
        expect(f).toHaveLength(7);
        expect(f.every((r: string) => r.length === 11)).toBe(true);
        expect(lit(f).length).toBeGreaterThan(3);
      }
      expect(a.line).toBe(a.line.toLowerCase());
    }
    expect(aside(0)).toBe(ASIDES[0]);
    expect(aside(ASIDES.length + 1)).toBe(ASIDES[1]);
    expect(aside(-1)).toBe(ASIDES[ASIDES.length - 1]);
  });
});

test('the year in dots: every day once, today alone', () => {
  const { yearDots, moon, moonLit, moonDots, PIPS, ENDS } = require('../src/lib/foot');
  const y = yearDots(new Date(2026, 11, 22));
  expect([y.gone.length, y.come.length, y.today]).toEqual([355, 9, [25, 17]]); // december 2026 starts on a tuesday: the 22nd is in the fourth week
  expect(yearDots(new Date(2028, 0, 1)).come.length).toBe(365);
  // the full moon of 24 december 2026: two days before it the moon is nearly whole and lit from the right
  const p = moon(new Date(Date.UTC(2026, 11, 22, 18)));
  expect(p).toBeGreaterThan(0.42);
  expect(p).toBeLessThan(0.5);
  expect(moonLit(p)).toBeGreaterThan(90);
  expect(moonDots(0).lit.length).toBe(0);
  expect(moonDots(0.5).dark.length).toBe(0);
  expect(moonDots(0.25).lit.every(([c]: number[]) => c >= 8)).toBe(true);
  const all = [...y.gone, ...y.come, y.today];
  expect(new Set(all.map(String)).size).toBe(365);
  expect(all.every(([c, r]: number[]) => c >= 0 && c < 31 && r >= 0 && r < 20)).toBe(true);
  expect(PIPS.map((f: unknown[]) => f.length)).toEqual([1, 2, 3, 4, 5, 6]);
  expect(ENDS.every((e: { line: string }) => e.line.length <= 18)).toBe(true);
});

describe('the dock at rest', () => {
  const { REST, ROWS, face, pick, wxOf, late, DISC } = require('../src/lib/rest');
  const noon = new Date(2026, 11, 23, 12, 30).getTime();
  const night = new Date(2026, 11, 23, 23, 30).getTime();
  const base = { now: noon, level: 64, unread: 2, nextAt: 0, wx: 'clear', playing: false, step: 0, used: 130 };
  test('every face draws inside the strip and the disc, in its tones', () => {
    for (const n of REST) {
      for (const now of [noon, night]) {
        const f = face(n, { ...base, now, nextAt: now + 40 * 60000 }, 30);
        expect(f.strip.size).toBeGreaterThan(0);
        expect([...f.strip.keys()].every((k: number) => k >= 0 && k < 30 * ROWS)).toBe(true);
        expect(new Set(f.strip.values()).size).toBeLessThanOrEqual(3);
        if (f.disc) {
          expect([...f.disc.keys()].every((k: number) => k >= 0 && k < DISC * DISC)).toBe(true);
        }
      }
    }
  });
  test('the one who lives in the dock does what the phone is doing', () => {
    const { face, REST } = require('../src/lib/rest');
    const { cut } = require('../src/lib/field');
    const base = { now: new Date(2026, 11, 24, 14, 0, 0).getTime(), level: 60, unread: 0, nextAt: 0, wx: 'clear', playing: false, step: 0, used: 0 };
    const sig = (o: object) => [...face('ghost', { ...base, ...o }, 30).disc.keys()].sort().join();
    expect(REST).toContain('ghost');
    const kinds = [sig({}), sig({ playing: true }), sig({ level: 9 }), sig({ wx: 'rain' }), sig({ unread: 1 })];
    expect(new Set(kinds).size).toBe(5); // each says something else on the round display
    expect(sig({ level: 9, playing: true })).toBe(sig({ level: 9 })); // a low battery comes before the dance
    expect(sig({ level: -1 })).toBe(sig({})); // not known is not low
    // at two in the night it still walks, and nods off (a Z beside it) when it stops; a song comes first
    const night = new Date(2026, 11, 24, 2, 0, 0).getTime();
    const nights = new Set(Array.from({ length: 30 }, (_, k) => sig({ now: night + k * 400 })));
    expect(nights.size).toBeGreaterThan(1);
    expect(sig({ now: night, playing: true })).toBe(sig({ playing: true }));
    const disc = (o: object) => [...face('night', { ...base, now: night, ...o }, 30).disc.keys()].sort().join();
    expect(disc({ playing: true })).not.toBe(disc({}));
    for (let k = 0; k < 20; k++) {
      expect(cut(face('night', { ...base, now: night + k * 400, playing: true }, 30).disc, { cols: 11, rows: 11, w: 60, h: 60, round: true })).toBe(0);
    }
    // and no lit dot of any of it is cut off at the pill's round ends or the circle's rim, at any moment
    for (const o of [{}, { playing: true }, { level: 9 }, { wx: 'rain' }, { unread: 1 }, { now: night }]) {
      // long enough for every one of the seven things it does when it stops
      for (let k = 0; k < 200; k++) {
        const f = face('ghost', { ...base, ...o, now: base.now + k * 400 }, 30);
        expect([JSON.stringify(o), k, cut(f.strip, { cols: 30, rows: 11, w: 114, h: 60 }), cut(f.disc, { cols: 11, rows: 11, w: 60, h: 60, round: true })]).toEqual([JSON.stringify(o), k, 0, 0]);
      }
    }
  });
  test('the one who lives in the dock: holes for eyes, feet that move, and it sits on the ground asleep', () => {
    const { pip } = require('../src/lib/rest');
    const draw = (mood: string, f: number) => {
      const m = new Set<string>();
      pip((x: number, y: number) => m.add(`${x},${y}`), 1, 0, mood, f);
      return m;
    };
    const walk = draw('walk', 0);
    expect(walk.has('3,2') || walk.has('7,3')).toBe(false); // the eyes are holes
    expect(walk.has('5,2')).toBe(true); // with the body between them
    const feet = (m: Set<string>) => [...m].filter(k => k.endsWith(',9')).sort().join();
    expect(feet(draw('walk', 1))).not.toBe(feet(walk)); // the feet change places
    expect(draw('blink', 0).size).toBe(walk.size + 4); // half shut: the upper row of each eye is closed
    const sleep = draw('sleep', 0);
    expect([...sleep].some(k => k.endsWith(',0') || k.endsWith(',1'))).toBe(false); // two rows lower
    expect(sleep.size).toBe(draw('blink', 0).size - 12); // and no feet
    expect(draw('hop', 1).has('0,2')).toBe(true); // an arm out, off the ground
    expect(draw('look', 0).has('3,2')).not.toBe(draw('look', 4).has('3,2')); // its eyes go from one side to the other
  });
  test('what cannot wait comes first, then the ones switched on take turns', () => {
    const kept = ['next', 'hour', 'tape', 'night'];
    expect(pick(kept, { ...base, nextAt: noon + 60 * 60000 })).toBe('next');
    expect(pick(kept, { ...base, nextAt: noon + 5 * 3600000 })).toBe('hour');
    expect(pick(kept, { ...base, now: night })).toBe('night');
    expect(pick(kept, { ...base, now: night }, ['night'])).not.toBe('night'); // swiped away: one of the others
    expect(pick(kept, { ...base, step: 1 })).toBe('tape');
    expect(pick(kept, { ...base, step: 2 })).toBe('hour');
    expect(pick(['next', 'weather'], { ...base, step: 5 })).toBe('weather'); // one that takes turns: always that one
    expect(pick([], base)).toBe(null);
    expect(pick(['used'], { ...base, used: -1 })).toBe(null);
  });
  test('the weather from its words, and when it is late', () => {
    expect(wxOf('Light rain')).toBe('rain');
    expect(wxOf('Partly cloudy')).toBe('cloud');
    expect(wxOf('Mostly clear')).toBe('clear');
    expect(late(night)).toBe(true);
    expect(late(noon)).toBe(false);
  });
});

test('an app carried over another: the others make room', () => {
  const { goes } = require('../src/lib/carry');
  const occ = [1, 1, 1, 1, 0, 0, 0, 0];
  // from place 0 to place 2: the two between move up by one, the rest stay
  expect([0, 1, 2, 3].map(i => goes(i, 0, 2, occ, 8))).toEqual([0, 0, 1, 3]);
  // from place 3 to place 1: the two between move down by one
  expect([0, 1, 2, 3].map(i => goes(i, 3, 1, occ, 8))).toEqual([0, 2, 3, 3]);
  // over an empty place nothing else moves
  expect([0, 1, 2, 3].map(i => goes(i, 0, 5, occ, 8))).toEqual([0, 1, 2, 3]);
  // from the app list onto place 1: it and the ones after it move on to the first empty place
  expect([0, 1, 2, 3].map(i => goes(i, -1, 1, occ, 8))).toEqual([0, 2, 3, 4]);
  // a full row and no place after it: the ones before move back, if there is a place; else no room
  expect(goes(1, -1, 1, [0, 1, 1, 1], 4)).toBe(0);
  expect(goes(1, -1, 1, [1, 1, 1, 1], 4)).toBe(-1);
});

describe('a name too long for its line', () => {
  const { fitName } = require('../src/lib/dots');
  it('is drawn finer before any of it is dropped', () => {
    const f = fitName('royal brothers', 3, 216);
    expect(f.text).toBe('royal brothers');
    expect(f.pitch).toBeLessThan(3);
    expect(f.pitch).toBeGreaterThanOrEqual(2.1);
  });
  it('then loses whole words, never half of one', () => {
    expect(fitName('shake it alarm clock for heavy sleepers', 3, 216).text).toBe('shake it alarm');
  });
  it('is left alone when it fits', () => {
    expect(fitName('maps', 3, 216)).toEqual({ text: 'maps', pitch: 3 });
  });
});
