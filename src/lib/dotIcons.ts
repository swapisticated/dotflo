// the dot-matrix icon pack. every icon is a tile of dots on a 19 by 19 grid, like a real app icon:
// the tile shape is cut from the grid, and a bold glyph is lit on top. glyphs are drawn as simple
// shapes on a 0 to 100 square and turned into dots when the file loads, so they stay crisp and
// every glyph uses the same weight. apps with no drawing of their own get their first letter.

export const GRID = 19;

export type GlyphName =
  | 'phone' | 'camera' | 'chat' | 'mail' | 'browser' | 'maps' | 'music' | 'photos' | 'calendar'
  | 'clock' | 'calculator' | 'settings' | 'files' | 'video' | 'notes' | 'store' | 'contacts'
  | 'instagram' | 'spotify' | 'telegram' | 'x' | 'facebook' | 'pay' | 'cart' | 'food' | 'ride' | 'game'
  | 'news' | 'health' | 'weather' | 'book' | 'social' | 'lock' | 'ai' | 'code' | 'shield' | 'tools';

type Shape =
  | ['r', number, number, number, number, number] // x, y, w, h, corner radius
  | ['c', number, number, number] // centre x, y, radius
  | ['o', number, number, number, number] // ring: centre x, y, radius, thickness
  | ['a', number, number, number, number, number, number] // arc: centre x, y, radius, thickness, from deg, to deg
  | ['p', ...number[]] // polygon: x1, y1, x2, y2, ...
  | ['l', number, number, number, number, number]; // capsule line: x1, y1, x2, y2, width
type Op = { add: boolean; s: Shape };
const A = (s: Shape): Op => ({ add: true, s });
const C = (s: Shape): Op => ({ add: false, s }); // cut a hole

const segDist = (px: number, py: number, x1: number, y1: number, x2: number, y2: number) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
};

const inside = (sh: Shape, x: number, y: number): boolean => {
  switch (sh[0]) {
    case 'r': {
      const [, rx, ry, w, h, r] = sh;
      const cx = Math.max(rx + r, Math.min(x, rx + w - r));
      const cy = Math.max(ry + r, Math.min(y, ry + h - r));
      return x >= rx && x <= rx + w && y >= ry && y <= ry + h && Math.hypot(x - cx, y - cy) <= r + 0.001;
    }
    case 'c':
      return Math.hypot(x - sh[1], y - sh[2]) <= sh[3];
    case 'o': {
      const d = Math.hypot(x - sh[1], y - sh[2]);
      return d <= sh[3] && d >= sh[3] - sh[4];
    }
    case 'a': {
      const d = Math.hypot(x - sh[1], y - sh[2]);
      if (d > sh[3] || d < sh[3] - sh[4]) {
        return false;
      }
      let ang = (Math.atan2(y - sh[2], x - sh[1]) * 180) / Math.PI;
      if (ang < 0) {
        ang += 360;
      }
      return ang >= sh[5] && ang <= sh[6];
    }
    case 'p': {
      let c = false;
      const n = (sh.length - 1) / 2;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = sh[1 + i * 2] as number;
        const yi = sh[2 + i * 2] as number;
        const xj = sh[1 + j * 2] as number;
        const yj = sh[2 + j * 2] as number;
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
          c = !c;
        }
      }
      return c;
    }
    default:
      return segDist(x, y, sh[1], sh[2], sh[3], sh[4]) <= sh[5] / 2;
  }
};

const SCALE = 1.06;
const raster = (ops: Op[]): string[] => {
  const rows: string[] = [];
  for (let j = 0; j < GRID; j++) {
    let line = '';
    for (let i = 0; i < GRID; i++) {
      // glyphs are drawn small on a 100 square and scaled up about the centre to fill the tile
      const x = 50 + (((i + 0.5) / GRID) * 100 - 50) / SCALE;
      const y = 50 + (((j + 0.5) / GRID) * 100 - 50) / SCALE;
      let on = false;
      for (const o of ops) {
        if (inside(o.s, x, y)) {
          on = o.add;
        }
      }
      line += on ? '#' : '.';
    }
    rows.push(line);
  }
  return rows;
};

const DRAW: Record<GlyphName, Op[]> = {
  phone: [A(['a', 68, 32, 32, 15, 90, 180]), A(['c', 37, 32, 9]), A(['c', 68, 63, 9])],
  camera: [A(['r', 20, 34, 60, 40, 9]), A(['r', 36, 26, 28, 12, 4]), C(['c', 50, 54, 13]), A(['c', 50, 54, 7])],
  chat: [A(['r', 20, 24, 60, 44, 15]), A(['p', 28, 62, 28, 82, 50, 66]), C(['c', 36, 46, 4.4]), C(['c', 50, 46, 4.4]), C(['c', 64, 46, 4.4])],
  mail: [A(['r', 20, 28, 60, 44, 8]), C(['l', 26, 36, 50, 54, 6]), C(['l', 50, 54, 74, 36, 6])],
  browser: [A(['c', 50, 50, 31]), C(['l', 18, 50, 82, 50, 4]), C(['l', 50, 18, 50, 82, 4]), C(['o', 50, 50, 18, 4])],
  maps: [A(['c', 50, 42, 21]), A(['p', 32, 50, 68, 50, 50, 80]), C(['c', 50, 42, 8])],
  music: [A(['l', 62, 28, 62, 64, 8]), A(['c', 50, 66, 12]), A(['p', 62, 28, 78, 38, 78, 50, 62, 40])],
  photos: [A(['r', 20, 22, 60, 56, 11]), C(['r', 27, 29, 46, 42, 6]), A(['c', 60, 42, 5.5]), A(['p', 27, 71, 27, 64, 40, 50, 50, 62, 58, 54, 73, 68, 73, 71])],
  calendar: [A(['r', 22, 26, 56, 52, 10]), C(['r', 29, 41, 42, 30, 4]), A(['r', 34, 17, 8, 16, 4]), A(['r', 58, 17, 8, 16, 4]), A(['r', 33, 46, 9, 9, 2]), A(['r', 45.5, 46, 9, 9, 2]), A(['r', 58, 46, 9, 9, 2]), A(['r', 33, 58, 9, 9, 2]), A(['r', 45.5, 58, 9, 9, 2])],
  clock: [A(['c', 50, 50, 30]), C(['c', 50, 50, 22]), A(['l', 50, 50, 50, 33, 7]), A(['l', 50, 50, 63, 58, 7])],
  calculator: [A(['r', 26, 20, 48, 60, 9]), C(['r', 33, 27, 34, 13, 2]), C(['c', 38, 54, 4.5]), C(['c', 50, 54, 4.5]), C(['c', 62, 54, 4.5]), C(['c', 38, 67, 4.5]), C(['c', 50, 67, 4.5]), C(['c', 62, 67, 4.5])],
  settings: [A(['c', 50, 50, 22]), A(['l', 50, 50, 50, 23, 12]), A(['l', 50, 50, 50, 77, 12]), A(['l', 50, 50, 23, 50, 12]), A(['l', 50, 50, 77, 50, 12]), A(['l', 50, 50, 31, 31, 12]), A(['l', 50, 50, 69, 69, 12]), A(['l', 50, 50, 69, 31, 12]), A(['l', 50, 50, 31, 69, 12]), C(['c', 50, 50, 10])],
  files: [A(['r', 20, 34, 60, 42, 8]), A(['r', 20, 24, 28, 18, 5]), C(['l', 28, 50, 72, 50, 4])],
  video: [A(['r', 18, 28, 64, 44, 13]), C(['p', 42, 37, 64, 50, 42, 63])],
  notes: [A(['r', 26, 20, 48, 60, 9]), C(['l', 35, 36, 65, 36, 4.5]), C(['l', 35, 49, 65, 49, 4.5]), C(['l', 35, 62, 52, 62, 4.5])],
  store: [A(['r', 24, 38, 52, 40, 9]), A(['a', 50, 38, 17, 8, 180, 360]), C(['a', 50, 50, 13, 5, 25, 155])],
  contacts: [A(['c', 50, 36, 14]), A(['r', 26, 56, 48, 24, 12])],
  instagram: [A(['r', 20, 20, 60, 60, 18]), C(['r', 28, 28, 44, 44, 11]), A(['o', 50, 50, 14, 7]), A(['c', 66, 34, 4.5])],
  spotify: [A(['c', 50, 50, 30]), C(['a', 50, 66, 26, 7, 215, 325]), C(['a', 50, 66, 18, 6, 215, 325]), C(['a', 50, 66, 11, 5, 215, 325])],
  telegram: [A(['p', 20, 47, 80, 22, 68, 78, 47, 62, 37, 74, 36, 58]), C(['l', 36, 58, 66, 38, 3])],
  x: [A(['l', 28, 28, 72, 72, 10]), A(['l', 72, 28, 28, 72, 10])],
  facebook: [A(['l', 54, 78, 54, 42, 10]), A(['l', 40, 50, 68, 50, 8]), A(['a', 68, 44, 18, 9, 180, 270]), A(['l', 54, 42, 54, 40, 10])],
  pay: [A(['r', 20, 28, 60, 44, 11]), C(['r', 20, 40, 60, 9, 0]), C(['r', 28, 58, 16, 6, 2])],
  cart: [A(['l', 20, 26, 30, 26, 7]), A(['l', 30, 26, 38, 60, 7]), A(['p', 34, 38, 80, 38, 72, 60, 38, 60]), A(['c', 42, 72, 6]), A(['c', 68, 72, 6])],
  food: [A(['l', 36, 22, 36, 78, 8]), A(['l', 28, 22, 28, 40, 5]), A(['l', 44, 22, 44, 40, 5]), A(['r', 28, 34, 16, 12, 6]), A(['p', 62, 22, 72, 30, 72, 52, 62, 52]), A(['l', 64, 40, 64, 78, 8])],
  ride: [A(['r', 18, 46, 64, 24, 9]), A(['p', 30, 48, 40, 28, 62, 28, 72, 48]), C(['p', 38, 46, 44, 34, 49, 34, 49, 46]), C(['p', 54, 46, 54, 34, 59, 34, 66, 46]), A(['c', 34, 70, 9]), A(['c', 66, 70, 9]), C(['c', 34, 70, 3.5]), C(['c', 66, 70, 3.5])],
  game: [A(['r', 14, 34, 72, 36, 17]), C(['r', 26, 50, 20, 5, 1]), C(['r', 33.5, 42.5, 5, 20, 1]), C(['c', 62, 48, 4.5]), C(['c', 71, 57, 4.5])],
  news: [A(['r', 22, 24, 56, 52, 7]), C(['r', 30, 32, 18, 18, 1]), C(['l', 56, 34, 70, 34, 4]), C(['l', 56, 44, 70, 44, 4]), C(['l', 30, 58, 70, 58, 4]), C(['l', 30, 67, 62, 67, 4])],
  health: [A(['c', 38, 40, 15]), A(['c', 62, 40, 15]), A(['p', 24, 48, 76, 48, 50, 78])],
  weather: [A(['c', 64, 34, 11]), C(['c', 50, 56, 22]), A(['c', 38, 58, 12]), A(['c', 54, 52, 15]), A(['r', 24, 58, 54, 18, 9])],
  book: [A(['p', 20, 30, 48, 36, 48, 78, 20, 72]), A(['p', 80, 30, 52, 36, 52, 78, 80, 72])],
  social: [A(['c', 38, 38, 11]), A(['c', 64, 42, 9]), A(['r', 22, 54, 34, 24, 12]), A(['r', 54, 56, 26, 22, 10])],
  lock: [A(['r', 26, 46, 48, 34, 8]), A(['a', 50, 46, 17, 8, 180, 360]), A(['l', 33, 46, 33, 38, 8]), A(['l', 67, 46, 67, 38, 8]), C(['c', 50, 60, 5]), C(['l', 50, 60, 50, 70, 4])],
  ai: [A(['p', 50, 18, 59, 41, 82, 50, 59, 59, 50, 82, 41, 59, 18, 50, 41, 41])],
  code: [A(['l', 38, 32, 22, 50, 8]), A(['l', 22, 50, 38, 68, 8]), A(['l', 62, 32, 78, 50, 8]), A(['l', 78, 50, 62, 68, 8]), A(['l', 55, 28, 45, 72, 5])],
  shield: [A(['p', 50, 18, 78, 28, 78, 52, 50, 82, 22, 52, 22, 28]), C(['l', 38, 50, 47, 60, 6]), C(['l', 47, 60, 64, 40, 6])],
  tools: [A(['l', 34, 66, 62, 38, 10]), A(['c', 66, 34, 15]), C(['p', 66, 34, 76, 16, 86, 26]), A(['c', 32, 68, 6])],
};

export const GLYPHS = Object.fromEntries(Object.entries(DRAW).map(([k, v]) => [k, raster(v)])) as Record<GlyphName, string[]>;

// which glyph an app gets, by its package name and its name. first match wins
const RULES: [GlyphName, RegExp][] = [
  ['camera', /camera/],
  ['contacts', /contacts?\b/],
  ['phone', /dialer|incallui|telecom|^phone$|\.phone$/],
  ['instagram', /instagram/],
  ['telegram', /telegram/],
  ['x', /^x$|twitter|\bx\.android/],
  ['facebook', /facebook|messenger|\.katana/],
  ['spotify', /spotify/],
  ['ai', /\bai\b|chatgpt|gemini|claude|copilot|perplexity|openai|assistant/],
  ['chat', /whatsapp|messag|\bsms\b|\bmms\b|signal|slack|discord|chat|conversations/],
  ['mail', /mail|outlook/],
  ['browser', /chrome|browser|firefox|brave|opera|duckduckgo|vivaldi/],
  ['maps', /maps|navigation|waze/],
  ['music', /music|audio|sound|podcast|radio|jiosaavn|gaana/],
  ['photos', /photo|gallery|image|picture/],
  ['calendar', /calendar/],
  ['clock', /clock|alarm|stopwatch|timer/],
  ['calculator', /calculator|calc\b/],
  ['settings', /settings/],
  ['files', /files?\b|filemanager|documents|drive|folder/],
  ['video', /video|youtube|netflix|prime|hotstar|player|\btv\b|movies/],
  ['notes', /\bnotes?\b|keep|memo|notepad/],
  ['store', /\bstore\b|market|play\.store|vending|appgallery/],
  ['pay', /\bpay\b|gpay|bank|wallet|upi|phonepe|paytm|\bcred\b|money|financ|invest|zerodha|groww|\bsbi\b|hdfc|icici|axis/],
  ['food', /zomato|swiggy|food|pizza|domino|mcdonald|restaurant|recipe|kitchen|cafe|coffee/],
  ['cart', /amazon|flipkart|shop|myntra|meesho|cart|blinkit|zepto|nykaa|ajio|bigbasket|grocer|deliver/],
  ['ride', /uber|\bola\b|rapido|taxi|\bcab\b|lyft|\bride\b|irctc|train|flight|makemytrip|\bbus\b|indigo|travel|redbus/],
  ['game', /game|pubg|bgmi|chess|ludo|puzzle|clash|minecraft|roblox|candy|\bplay games/],
  ['weather', /weather|climate|\brain\b/],
  ['health', /health|\bfit|yoga|sleep|medit|\bsteps?\b|pharm|medic|doctor|gym|workout|period/],
  ['book', /\bbooks?\b|kindle|library|dictionary|duolingo|course|udemy|coursera|study|school|learn/],
  ['news', /news|times of|hindu|medium|magazine|\bpapers?\b/],
  ['social', /linkedin|snapchat|reddit|pinterest|tinder|bumble|threads|social|community|\bkoo\b|sharechat/],
  ['lock', /password|vault|authenticator|bitwarden|1password|keepass|private|\block\b|authy/],
  ['shield', /\bvpn\b|secur|antivirus|guard|proton|nord|firewall/],
  ['code', /github|termux|vscode|terminal|\bcode\b|developer|\bssh\b/],
  ['tools', /\btools?\b|cleaner|boost|manager|utility|scanner|speedtest|compass|torch|flashlight|ruler/],
];

export const glyphFor = (pkg: string, name: string): GlyphName | null => {
  // the name is what the person sees, so it wins over the package ("Phone" lives in com.android.contacts)
  const byName = RULES.find(([, re]) => re.test(name.toLowerCase()));
  const hit = byName ?? RULES.find(([, re]) => re.test(pkg.toLowerCase()));
  return hit ? hit[0] : null;
};

// 5 by 7 dot font: five columns, bit 0 is the top row
const FONT: Record<string, string> = {
  a: '7E1111117E', b: '7F49494936', c: '3E41414122', d: '7F4141221C', e: '7F49494941', f: '7F09090901',
  g: '3E4149497A', h: '7F0808087F', i: '00417F4100', j: '2040413F01', k: '7F08142241', l: '7F40404040',
  m: '7F020C027F', n: '7F0408107F', o: '3E4141413E', p: '7F09090906', q: '3E4151215E', r: '7F09192946',
  s: '4649494931', t: '01017F0101', u: '3F4040403F', v: '1F2040201F', w: '3F4038403F',
  x: '6314081463', y: '0708700807', z: '6151494543',
  '0': '3E5149453E', '1': '00427F4000', '2': '4261514946', '3': '2141454B31', '4': '1814127F10',
  '5': '2745454539', '6': '3C4A494930', '7': '0171090503', '8': '3649494936', '9': '064949291E',
};

const letterRows = (ch: string): string[] => {
  const cols = FONT[ch.toLowerCase()] ?? FONT.o;
  // the 5 by 7 letter is stretched to 9 columns by 11 rows and centred on the grid
  const rows: string[] = [];
  for (let j = 0; j < GRID; j++) {
    let line = '';
    for (let i = 0; i < GRID; i++) {
      const c = Math.floor(((i - 5) / 9) * 5);
      const r = Math.floor(((j - 4) / 11) * 7);
      const on = i >= 5 && i < 14 && j >= 4 && j < 15 && c >= 0 && c < 5 && r >= 0 && r < 7 && (parseInt(cols.substr(c * 2, 2), 16) >> r) & 1;
      line += on ? '#' : '.';
    }
    rows.push(line);
  }
  return rows;
};

export type DotArt = { rows: string[]; kind: 'glyph' | 'letter' };

export const dotArt = (pkg: string, name: string): DotArt => {
  const g = glyphFor(pkg, name);
  if (g) {
    return { rows: GLYPHS[g], kind: 'glyph' };
  }
  const ch = (name.trim().match(/[a-z0-9]/i) ?? ['o'])[0];
  return { rows: letterRows(ch), kind: 'letter' };
};

// ---------- the tile ----------
export type TileShape = 'circle' | 'squircle' | 'square';
const EXP: Record<TileShape, number> = { circle: 2, squircle: 4, square: 9 };

/** is the dot at column i, row j inside the tile? a superellipse cut from the grid */
export const inTile = (i: number, j: number, shape: TileShape): boolean => {
  const c = (GRID - 1) / 2;
  const x = Math.abs(i - c) / (c + 0.6);
  const y = Math.abs(j - c) / (c + 0.6);
  return Math.pow(x, EXP[shape]) + Math.pow(y, EXP[shape]) <= 1;
};

/** a run of dots on one row as a single line: draw it with a round-capped dashed stroke, one dot per `pitch` */
const run = (x1: number, x2: number, y: number) => `M${x1} ${y}H${x2 + 0.02}`; // a lone dot still has a hair of length

export type IconPaths = { glyph: string; tile: string; ghost: string; halo: string };

/**
 * svg path data for one icon on a GRID by GRID box of `pitch` units. each kind of dot is drawn as
 * horizontal runs, so an icon is a few dozen short lines instead of hundreds of circles: the
 * caller strokes them with a round cap and the dash pattern [0, pitch]
 */
export function iconPaths(rows: string[], shape: TileShape, pitch: number): IconPaths {
  const out: IconPaths = { glyph: '', tile: '', ghost: '', halo: '' };
  rows.forEach((row, j) => {
    const y = j * pitch + pitch / 2;
    let kind: keyof IconPaths | '' = '';
    let start = 0;
    const flush = (end: number) => {
      if (kind) {
        out[kind] += run(start * pitch + pitch / 2, end * pitch + pitch / 2, y);
        if (kind === 'glyph') {
          out.halo += run(start * pitch + pitch / 2, end * pitch + pitch / 2, y);
        }
      }
    };
    for (let i = 0; i < GRID; i++) {
      const k: keyof IconPaths = !inTile(i, j, shape) ? 'ghost' : row[i] === '#' ? 'glyph' : 'tile';
      if (k !== kind) {
        flush(i - 1);
        kind = k;
        start = i;
      }
    }
    flush(GRID - 1);
  });
  return out;
}
