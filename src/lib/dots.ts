// dot displays: one 5 by 7 font, small 3 by 5 digits and small pictures.
// pure functions, shared by the clock, the keys and the live pill. ported from design/instruments.html.

/** what a dot display shows: three sets of dot numbers. everything else is unlit */
export type Frame = { on: Set<number>; mid: Set<number>; hot: Set<number> };
export const frame = (): Frame => ({ on: new Set(), mid: new Set(), hot: new Set() });

// 5 by 7 font: column bytes per glyph as hex, bit j = row j from the top
export const G: Record<string, string> = {
  '0': '3E5149453E', '1': '00427F4000', '2': '4261514946', '3': '2141454B31', '4': '1814127F10',
  '5': '2745454539', '6': '3C4A494930', '7': '0171090503', '8': '3649494936', '9': '064949291E',
  A: '7E1111117E', B: '7F49494936', C: '3E41414122', D: '7F4141221C', E: '7F49494941', F: '7F09090901',
  G: '3E4149497A', H: '7F0808087F', I: '417F41', J: '2040413F01', K: '7F08142241', L: '7F40404040',
  M: '7F020C027F', N: '7F0408107F', O: '3E4141413E', P: '7F09090906', Q: '3E4151215E', R: '7F09192946',
  S: '4649494931', T: '01017F0101', U: '3F4040403F', V: '1F2040201F', W: '3F4038403F', X: '6314081463',
  Y: '0708700807', Z: '6151494543',
  ':': '14', ';': '00', '?': '0201510906', '!': '5F', '.': '60', ',': '5030', '+': '08083E0808', '-': '080808',
  "'": '03', '%': '2313086462', '/': '2010080402', ' ': '0000',
};

// 3 by 5 digits, for a code or a score: row strings of three, top to bottom
export const F3: Record<string, string> = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
  '5': '111100111001111', '6': '111100111101111', '7': '111001001001001', '8': '111101111101111', '9': '111101111001111',
  '/': '001001010100100',
  H: '101101111101101', M: '101111111101101',
};

// small pictures, 5 dots wide and 7 high. in the pill one stands on the left and says what the thing is
export const GL = {
  timer: ['#####', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#####'],
  bolt: ['...#.', '..#..', '.##..', '#####', '..##.', '..#..', '.#...'],
  bag: ['.###.', '.#.#.', '#####', '#...#', '#...#', '#...#', '#####'],
  home: ['..#..', '.###.', '#####', '#...#', '#.#.#', '#.#.#', '#####'],
  key: ['.###.', '#...#', '#...#', '.###.', '..#..', '..##.', '..#..'],
  phone: ['##...', '###..', '.#...', '.#...', '..#..', '..###', '...##'],
  turn: ['..#..', '.#...', '#####', '.#..#', '..#.#', '....#', '....#'],
  down: ['..#..', '..#..', '..#..', '#.#.#', '.###.', '..#..', '#####'],
  bell: ['..#..', '.###.', '.###.', '.###.', '#####', '.....', '..#..'],
  torch: ['#####', '#####', '.###.', '.###.', '.#.#.', '.###.', '.###.'],
  rec: ['.....', '.###.', '#####', '#####', '#####', '.###.', '.....'],
  batt: ['.###.', '#...#', '#...#', '#...#', '#...#', '#####', '#####'],
  dot: ['.....', '.....', '.###.', '.###.', '.###.', '.....', '.....'],
} as const;
export type Pic = keyof typeof GL;

/** one column of a line of dots: its bits (bit j = row j from the top) and whether it is in the accent */
export type Col = [number, boolean];

/** text to columns, one empty column between letters. parts: [[text, accent], ...]. unknown letters are a gap */
export function strip(parts: [string, boolean][]): Col[] {
  const o: Col[] = [];
  for (const [text, hot] of parts) {
    for (const ch of text.toUpperCase()) {
      const g = G[ch] ?? G[' '];
      for (let i = 0; i < g.length / 2; i++) {
        o.push([parseInt(g.substr(i * 2, 2), 16), hot]);
      }
      o.push([0, hot]);
    }
  }
  o.pop();
  return o;
}

/** the small digits as columns, one row down so they sit in the middle of seven rows */
export function strip3(text: string, hot = false): Col[] {
  const o: Col[] = [];
  for (const ch of text) {
    const g = F3[ch];
    if (!g) {
      continue;
    }
    for (let i = 0; i < 3; i++) {
      let b = 0;
      for (let j = 0; j < 5; j++) {
        if (g[j * 3 + i] === '1') {
          b |= 1 << (j + 1);
        }
      }
      o.push([b, hot]);
    }
    o.push([0, hot]);
  }
  o.pop();
  return o;
}

/** a picture as five columns */
export const pic = (name: Pic, hot = true): Col[] =>
  [0, 1, 2, 3, 4].map(i => [GL[name].reduce((b, row, j) => b | (row[i] === '#' ? 1 << j : 0), 0), hot] as Col);

/** light the columns in a display W dots wide and 7 high, the first column at x0. columns outside are dropped */
export function put(cols: Col[], x0: number, f: Frame, W: number): Frame {
  for (let x = Math.max(0, x0); x < W; x++) {
    const k = cols[x - x0];
    if (!k) {
      continue;
    }
    for (let j = 0; j < 7; j++) {
      if ((k[0] >> j) & 1) {
        (k[1] ? f.hot : f.on).add(j * W + x);
      }
    }
  }
  return f;
}

export const centre = (cols: Col[], f: Frame, W: number) => put(cols, (W - cols.length) >> 1, f, W);

/** a picture in the accent, two columns of air, then the value */
export const lead = (name: Pic, text: string): Col[] => [...pic(name), [0, false], [0, false], ...strip([[text, false]])];

/** one dot as a path: a circle of radius r */
export const dot = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

/** a frame as four paths (unlit, mid, on, accent) for a display of cols by rows dots at the given pitch */
export function framePaths(f: Frame, cols: number, rows: number, pitch: number, radius: [number, number, number, number]): string[] {
  const d = ['', '', '', ''];
  for (let k = 0; k < cols * rows; k++) {
    const st = f.hot.has(k) ? 3 : f.on.has(k) ? 2 : f.mid.has(k) ? 1 : 0;
    d[st] += dot((k % cols) * pitch + pitch / 2, ((k / cols) | 0) * pitch + pitch / 2, radius[st]);
  }
  return d;
}

/** text set in dots without a display behind it (the clock, a count, a first letter): one path per letter */
export function dotText(text: string, pitch: number, r: number): { paths: string[]; width: number; height: number } {
  const paths: string[] = [];
  let x = 0;
  for (const ch of text.toUpperCase()) {
    const g = G[ch] ?? G[' '];
    const n = g.length / 2;
    let p = '';
    for (let i = 0; i < n; i++) {
      const b = parseInt(g.substr(i * 2, 2), 16);
      for (let j = 0; j < 7; j++) {
        if ((b >> j) & 1) {
          p += dot(x + i * pitch + r, j * pitch + r, r);
        }
      }
    }
    paths.push(p);
    x += (n + 1) * pitch;
  }
  return { paths, width: Math.max(0, x - 2 * pitch + 2 * r), height: 6 * pitch + 2 * r };
}

/**
 * a name for a line of dots `room` units wide, drawn `pitch` from dot to dot. a name that does not fit is first drawn
 * finer, down to seven tenths; if it is still too long whole words are left off its end, and only a first word too
 * long by itself is cut. (it was cut after twelve letters whatever they were: ROYAL BROTHE, SHAKE IT ALA.)
 */
export function fitName(label: string, pitch: number, room: number): { text: string; pitch: number } {
  const clean = label.replace(/[^a-z0-9 :.%+\-/]/gi, ' ').replace(/\s+/g, ' ').trim();
  const cols = (t: string) => Math.max(1, strip([[t, false]]).length);
  if (cols(clean) * pitch <= room) {
    return { text: clean, pitch };
  }
  const fine = pitch * 0.7;
  const words = clean.split(' ');
  let text = clean;
  while (words.length > 1 && cols(text) * fine > room) {
    words.pop();
    text = words.join(' ');
  }
  while (text.length > 1 && cols(text) * fine > room) {
    text = text.slice(0, -1);
  }
  return { text, pitch: Math.max(fine, Math.min(pitch, room / cols(text))) };
}
