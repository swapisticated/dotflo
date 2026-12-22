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
    expect(seen[2]).toMatchObject({ tag: 'APPS', big: '40', name: 'Apps', num: '40', unit: 'here', small: 'you open maps most' });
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
