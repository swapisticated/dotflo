import { DEFAULT_WID, free, glyphs, render, sanitizeWid, spot, type WInput, type Wid } from '../src/lib/widgets';

const base: WInput = {
  now: new Date(2026, 11, 20, 17, 2),
  h24: true,
  unit: 'C',
  weather: null,
  loc: false,
  tasks: [],
  access: true,
  unread: 0,
  senders: 0,
  sender: '',
  playing: false,
  torch: false,
  timerLeft: 0,
  tmin: 5,
};
const find = (k: string) => DEFAULT_WID.find(x => x.k === k)!;

describe('the grid', () => {
  test('the default home fills all 16 cells without overlap', () => {
    const cells = DEFAULT_WID.reduce((n, x) => n + x.w * x.h, 0);
    expect(cells).toBe(16);
    expect(sanitizeWid(DEFAULT_WID)).toEqual(DEFAULT_WID);
  });

  test('a saved layout loses only what is wrong', () => {
    const bad = [
      { k: 'time', c: 0, r: 0, w: 2, h: 2 },
      { k: 'time', c: 1, r: 1, w: 2, h: 2 }, // overlaps the first
      { k: 'radio', c: 2, r: 0, w: 1, h: 1 }, // unknown kind
      { k: 'month', c: 2, r: 2, w: 1, h: 1 }, // a size month cannot take
      { k: 'torch', c: 3, r: 3, w: 1, h: 1, l: 9 }, // level out of range is dropped, widget kept
    ];
    expect(sanitizeWid(bad)).toEqual([
      { k: 'time', c: 0, r: 0, w: 2, h: 2 },
      { k: 'torch', c: 3, r: 3, w: 1, h: 1 },
    ]);
    expect(sanitizeWid('nope')).toBeNull();
  });

  test('a place is found near where it was asked for, or not at all', () => {
    const two: Wid[] = [{ k: 'time', c: 0, r: 0, w: 4, h: 2 }];
    expect(spot(two, 2, 2, -1, 2, 3)).toEqual([2, 2]);
    expect(spot(DEFAULT_WID, 1, 1)).toBeNull();
    expect(free(DEFAULT_WID, 2, 3, 1, 1, 4)).toBe(true); // the torch's own cell, ignoring the torch
  });
});

describe('what widgets show', () => {
  test('a readout is centred in its field', () => {
    const o = glyphs('22:10', 27, 9);
    const cols = [...o].map(k => k % 27);
    expect(Math.min(...cols)).toBe(1);
    expect(Math.max(...cols)).toBe(25);
  });

  test('the time is drawn in dots', () => {
    expect(render(find('time'), base).on.size).toBeGreaterThan(20);
    expect(render({ k: 'time', c: 0, r: 0, w: 4, h: 2 }, base).on.size).toBeGreaterThan(30);
  });

  test('weather without a location says so instead of inventing a number', () => {
    const o = render(find('weather'), base);
    expect(o.on.size).toBe(0);
    expect(o.label).toBe('location is off');
    expect(render(find('weather'), { ...base, loc: true, weather: { temp: 27, text: 'Clear' } }).label).toBe('27° clear');
  });

  test('the wide day widget has four rows and one accent dot', () => {
    const o = render({ k: 'day', c: 0, r: 0, w: 4, h: 2 }, base);
    expect(o.t).toHaveLength(8);
    expect(o.t![0]).toBe('2026');
    expect(o.hot.size).toBe(1);
  });

  test('unread messages are accent dots in the pill', () => {
    const none = render(find('message'), base);
    expect(none.label).toBe('nothing new');
    const two = render(find('message'), { ...base, unread: 3, senders: 2, sender: 'Maya' });
    expect(two.hot.size).toBeGreaterThan(5);
    expect(two.label).toBe('maya +1');
    expect(render(find('message'), { ...base, access: false }).label).toBe('access is off');
  });

  test('the timer: an icon when idle, accent digits while it runs', () => {
    expect(render(find('timer'), base).icon).toBe('timer');
    const run = render(find('timer'), { ...base, timerLeft: 272 });
    expect(run.icon).toBeUndefined();
    expect(run.hot.size).toBeGreaterThan(5);
  });

  test('the torch fills its shape while on', () => {
    expect(render(find('torch'), base).lit).toBe(false);
    expect(render(find('torch'), { ...base, torch: true }).lit).toBe(true);
  });
});
