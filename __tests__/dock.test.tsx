// every picture the dock can show, on the real field of dots: none of its lit dots may be cut off by the pill's round
// ends or the circle's rim. written after the owner found three such by eye in one evening (a line of one dot in the
// pill's corner, a note cut by the circle, a battery at the left edge)
import { CONTROLS, NOTE, cellsOf, cut, spots, type FieldIn } from '../src/lib/field';
import { PC, kinds, minimal, show, type PillIn } from '../src/lib/pill';

type Live = PillIn['lives'][number];
import { DISC, PAIRED, REST, ROWS, face, power, type RestIn } from '../src/lib/rest';
import { PILL_DEFAULTS } from '../src/lib/store';

type Case = { name: string; cells: Map<number, string>; f: FieldIn };
const at = (h: number, m = 30) => new Date(2026, 11, 23, h, m).getTime();

function cases(): Case[] {
  const out: Case[] = [];
  // ---- the faces at rest: each at five times of day, with little and with much of everything
  const facts: Partial<RestIn>[] = [
    { level: 3, unread: 0, nextAt: 0, wx: 'clear', deg: [-3, -11, 2], used: -1, step: 0 },
    { level: 64, unread: 2, nextAt: 40, wx: 'rain', deg: [24, 18, 31], used: 130, step: 1 },
    { level: 100, unread: 120, nextAt: 5, wx: 'snow', deg: [-12, -20, -5], used: 5, step: 2 },
    { level: 45, unread: 9, nextAt: 300, wx: 'cloud', deg: [108, 90, 110], used: 900, step: 3, playing: true },
  ];
  for (const n of REST) {
    const cols = PAIRED.includes(n) ? 30 : 36;
    const w = PAIRED.includes(n) ? 114 : 136;
    for (const h of [3, 8, 13, 20, 23]) {
      facts.forEach((x, k) => {
        const now = at(h);
        const i = { now, playing: false, ...x, nextAt: x.nextAt ? now + x.nextAt * 60000 : 0 } as RestIn;
        const fc = face(n, i, cols);
        out.push({ name: `rest ${n} ${h}h #${k}`, cells: fc.strip, f: { cols, rows: ROWS, w, h: 60 } });
        fc.disc && out.push({ name: `rest ${n} ${h}h #${k} round`, cells: fc.disc, f: { cols: DISC, rows: DISC, w: 60, h: 60, round: true } });
      });
    }
  }
  // ---- the battery
  for (const level of [0, 6, 19, 45, 80, 100]) {
    for (const [cols, w] of [[30, 114], [36, 136]]) {
      out.push({ name: `charging ${level} on ${w}`, cells: power(level, false, cols), f: { cols, rows: ROWS, w, h: 60 } });
      out.push({ name: `low ${level} on ${w}`, cells: power(level, true, cols), f: { cols, rows: ROWS, w, h: 60 } });
    }
  }
  // ---- everything live, on the pill alone, on the pill beside the round display, and on the round display
  const now = at(13);
  const live = (o: Partial<Live>): Live => ({ key: 'k' + o.kind, pkg: 'p', kind: 'progress', title: 'browser', text: 'report.pdf', short: '', progress: 0.5, base: 0, down: false, actions: [], ...o });
  const base: PillIn = { now, otp: null, tick: null, msg: null, unread: 0, low: 0, level: 84, charging: false, timerEnd: 0, alarm: 0, torch: false, song: null, lives: [], eq: Array(26).fill(3) };
  const sets: PillIn[] = [
    { ...base, otp: { code: '482913', from: 'bank', until: now + 9000 }, msg: { from: 'Maya', text: 'are we still on for 7?' }, unread: 2, timerEnd: now + 299000, alarm: now + 12 * 60000, torch: true, song: { title: 'Night Drive', artist: 'Lowfi Radio', playing: true, frac: 0.38 }, lives: [live({ kind: 'call', base: now - 7000 }), live({ kind: 'nav', title: '300 m', text: 'turn left' }), live({ kind: 'live', short: '24 min', progress: 0.4 }), live({ kind: 'clock', base: now - 3000 }), live({})] },
    { ...base, msg: { from: 'A very long name indeed', text: 'x' }, unread: 14, timerEnd: now + 99 * 60000, alarm: now + 60000, lives: [live({ kind: 'call', base: now - 3 * 3600000 }), live({ kind: 'nav', title: '12.5 km', text: 'continue straight' }), live({ kind: 'live', short: '1 hr 24 min', progress: 1 }), live({ kind: 'clock', base: now - 2 * 3600000 }), live({ progress: 0 })] },
  ];
  sets.forEach((i, k) => {
    for (const x of kinds(i, PILL_DEFAULTS)) {
      if (x.kind === 'charge' || x.kind === 'low' || x.kind === 'music') {
        continue; // drawn their own way, above and below
      }
      for (const w of [136, 114]) {
        out.push({ name: `live ${x.kind} #${k} on ${w}`, cells: cellsOf(show(x, i, 'words', false)), f: { cols: PC, rows: 7, w, h: 60 } });
      }
      out.push({ name: `live ${x.kind} #${k} round`, cells: cellsOf(minimal(x, i)), f: { cols: 7, rows: 7, w: 60, h: 60, round: true, k: 2 } });
    }
  });
  // ---- a song
  out.push({ name: 'song round', cells: NOTE, f: { cols: DISC, rows: DISC, w: 60, h: 60, round: true } });
  for (const p of ['true', 'false'] as const) {
    out.push({ name: `song keys playing=${p}`, cells: CONTROLS[p], f: { cols: 52, rows: 5, w: 180, h: 60 } });
  }
  return out;
}

test('no lit dot of anything the dock shows is cut off', () => {
  const all = cases();
  const dump = (globalThis as any).process?.env?.DOCK_DUMP; // set it to a path to get every picture as dots, for a contact sheet
  if (dump) {
    require('fs').writeFileSync(dump, JSON.stringify(all.map(c => ({ name: c.name, w: c.f.w, h: c.f.h, round: !!c.f.round, cut: cut(c.cells, c.f), dots: spots(c.f).list.map(s => [+s.cx.toFixed(1), +s.cy.toFixed(1), s.cell >= 0 ? c.cells.get(s.cell) ?? '' : '']) }))));
  }
  expect(all.filter(c => cut(c.cells, c.f) > 0).map(c => `${c.name}: ${cut(c.cells, c.f)}`)).toEqual([]);
});
