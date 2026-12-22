// the field of fine dots a dock display is drawn on: which dots there are, and which dot of the picture each one shows.
// kept apart from the drawing (ui/Pill.tsx) so that a test can ask the question the owner had to ask by eye on
// 2026-12-23: is any lit dot of any face cut off at the pill's round ends or at the circle's rim?
import type { Frame } from './dots';

export const FINE = 3.4; // from one dot to the next, in units
export const FINE_DISC = 17; // the circle is this many dots across
export const fineCols = (w: number) => Math.floor(w / FINE);

export type Spot = { cx: number; cy: number; cell: number }; // cell: the picture's dot shown here, -1 for none
export type FieldIn = { cols: number; rows: number; w: number; h: number; round?: boolean; k?: number };

/** every dot of the field that is wholly inside the shape. pitch: from one dot to the next */
export function spots({ cols, rows, w, h, round, k = 1 }: FieldIn): { pitch: number; list: Spot[] } {
  // a picture with an even number of dots across cannot stand in the middle of 17: it sat half a dot up and to the
  // left and lost its corner at the rim (the phone, the hourglass, the torch). for those the circle is 18 across
  const disc = (cols * k) % 2 ? FINE_DISC : FINE_DISC + 1;
  const fx = round ? disc : fineCols(w);
  const fy = round ? disc : Math.floor(h / FINE);
  const pitch = round ? w / disc : FINE;
  const x0 = (w - fx * pitch) / 2;
  const y0 = (h - fy * pitch) / 2;
  const ox = Math.floor((fx - cols * k) / 2); // where the picture stands in the field
  const oy = Math.floor((fy - rows * k) / 2);
  const R = h / 2;
  const list: Spot[] = [];
  for (let y = 0; y < fy; y++) {
    for (let x = 0; x < fx; x++) {
      const cx = x0 + x * pitch + pitch / 2;
      const cy = y0 + y * pitch + pitch / 2;
      // all of the dot inside the shape: a circle, or a pill with round ends
      const ex = round ? w / 2 : cx < R ? R : cx > w - R ? w - R : cx;
      if (Math.hypot(cx - ex, cy - R) + pitch * 0.37 > R) {
        continue;
      }
      const ax = Math.floor((x - ox) / k);
      const ay = Math.floor((y - oy) / k);
      list.push({ cx, cy, cell: x >= ox && y >= oy && ax < cols && ay < rows ? ay * cols + ax : -1 });
    }
  }
  return { pitch, list };
}

/** how many of the picture's lit dots do not show whole: cut by the shape, or outside the field */
export function cut(cells: Map<number, string>, f: FieldIn): number {
  const k = f.k ?? 1;
  const shown = new Map<number, number>();
  spots(f).list.forEach(s => s.cell >= 0 && shown.set(s.cell, (shown.get(s.cell) ?? 0) + 1));
  return [...cells.keys()].filter(c => (shown.get(c) ?? 0) < k * k).length;
}

// ---- marks drawn straight onto the field ----
// ---- a song alone on the dock: the pill takes all the room between the two keys (180 across, 6 from each key) and
// is three keys itself: the one before, pause or play, the next (the owner, 2026-12-23: "full next pause, back",
// "as long as the room that was left between the keys"). one mark stands in the middle of each third
export const LONG = 180;
export const LCOLS = Math.floor(LONG / FINE); // 52
export const LROWS = 5; // was 9 high, then 7: still too heavy in a pill of 17 rows
const tri = (y: number) => 3 - Math.abs(y - 2); // a triangle 5 high and 3 wide: how many dots in row y
const controls = (playing: boolean) => {
  const m = new Map<number, string>();
  const put = (x: number, y: number) => m.set(y * LCOLS + x, 'i');
  for (let y = 0; y < LROWS; y++) {
    for (let x = 0; x < 5; x++) {
      // the one before: a bar, then a triangle that points left
      (x < 1 || (x >= 2 && x - 2 >= 3 - tri(y))) && put(6 + x, y);
      // the next: its mirror
      (x > 3 || (x < 3 && x < tri(y))) && put(41 + x, y);
      // the middle: two bars while it plays, a triangle when it is paused
      (playing ? x !== 2 : x >= 1 && x - 1 < tri(y)) && put(23 + x, y);
    }
  }
  return m;
};
export const CONTROLS = { true: controls(true), false: controls(false) };
// a song on the round display: one note, drawn for the circle's own 11 by 11 so that nothing of it is cut off at
// the rim (two notes on a beam, 7 by 7 and doubled, reached into the corners and lost them)
export const NOTE = new Map<number, string>();
['...........', '.....###...', '.....####..', '.....##.##.', '.....##..#.', '.....##....', '.....##....', '..#####....', '.######....', '.######....', '..####.....'].forEach((r, y) =>
  [...r].forEach((ch, x) => ch === '#' && NOTE.set(y * 11 + x, 'i')),
);
export const cellsOf = (f: Frame): Map<number, string> => {
  const m = new Map<number, string>();
  f.mid.forEach(k => m.set(k, 'm'));
  f.on.forEach(k => m.set(k, 'i'));
  f.hot.forEach(k => m.set(k, 'a'));
  return m;
};
