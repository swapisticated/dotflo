// the dot-matrix icon pack: every app icon is drawn on a 9 by 9 grid of dots, in the same
// style as the display. apps with no drawing of their own get their first letter in the
// display's 5 by 7 dot font, so nothing ever falls back to a coloured system icon.

export const GRID = 9;

const art = (rows: string[]): string[] => {
  const pad = Math.max(0, GRID - rows.length);
  const top = Math.floor(pad / 2);
  return [...Array(top).fill('.'.repeat(GRID)), ...rows, ...Array(pad - top).fill('.'.repeat(GRID))].map(r =>
    r.padEnd(GRID, '.').slice(0, GRID),
  );
};

export type GlyphName =
  | 'phone' | 'camera' | 'chat' | 'mail' | 'browser' | 'maps' | 'music' | 'photos' | 'calendar'
  | 'clock' | 'calculator' | 'settings' | 'files' | 'video' | 'notes' | 'store' | 'contacts'
  | 'instagram' | 'spotify' | 'telegram' | 'x' | 'facebook' | 'pay' | 'cart' | 'food' | 'ride' | 'game'
  | 'news' | 'health' | 'weather' | 'book' | 'social' | 'lock' | 'ai' | 'code' | 'shield' | 'tools';

export const GLYPHS: Record<GlyphName, string[]> = {
  phone: art(['##.......', '###......', '###......', '.##......', '..##.....', '...###...', '.....###.', '......###', '.......##']),
  camera: art(['..####...', '#########', '#.......#', '#..###..#', '#..#.#..#', '#..###..#', '#.......#', '#########']),
  chat: art(['.#######.', '#.......#', '#.......#', '#.......#', '#.......#', '.#######.', '..##.....', '...#.....']),
  mail: art(['#########', '##.....##', '#.#...#.#', '#..#.#..#', '#...#...#', '#.......#', '#.......#', '#########']),
  browser: art(['..#####..', '.#..#..#.', '#...#...#', '#...#...#', '#########', '#...#...#', '#...#...#', '.#..#..#.', '..#####..']),
  maps: art(['...###...', '..#...#..', '.#..#..#.', '.#.....#.', '..#...#..', '..#...#..', '...#.#...', '...#.#...', '....#....']),
  music: art(['...######', '...#....#', '...#....#', '...#....#', '...#....#', '.###..###', '.###..###']),
  photos: art(['#########', '#.......#', '#...#...#', '#..###..#', '#.#####.#', '###...###', '#########']),
  calendar: art(['.#.....#.', '#########', '#.......#', '#.#.#.#.#', '#.......#', '#.#.#.#.#', '#.......#', '#.#.#.#.#', '#########']),
  clock: art(['..#####..', '.#..#..#.', '#...#...#', '#...#...#', '#...###.#', '#.......#', '#.......#', '.#.....#.', '..#####..']),
  calculator: art(['.#######.', '.#.....#.', '.#.###.#.', '.#.....#.', '.#.#.#.#.', '.#.....#.', '.#.#.#.#.', '.#.....#.', '.#######.']),
  settings: art(['#########', '..###....', '#########', '.........', '#########', '.....###.', '#########']),
  files: art(['###......', '#########', '#.......#', '#.......#', '#.......#', '#.......#', '#########']),
  video: art(['#########', '#.......#', '#.#.....#', '#.##....#', '#.###...#', '#.##....#', '#.#.....#', '#.......#', '#########']),
  notes: art(['.#######.', '.#.....#.', '.#.###.#.', '.#.....#.', '.#.###.#.', '.#.....#.', '.#.##..#.', '.#.....#.', '.#######.']),
  store: art(['...###...', '..#...#..', '#########', '#.......#', '#.......#', '#.......#', '#.......#', '#.......#', '#########']),
  contacts: art(['...###...', '..#...#..', '..#...#..', '...###...', '.........', '.#######.', '#.......#', '#.......#', '#.......#']),
  instagram: art(['.#######.', '#.......#', '#..###..#', '#.#...#.#', '#.#...#.#', '#.#...#.#', '#..###.##', '#.......#', '.#######.']),
  spotify: art(['..#####..', '.#.....#.', '#.#####.#', '#.......#', '#..###..#', '#.......#', '.#.###.#.', '..#####..']),
  telegram: art(['........#', '......###', '....#####', '..#######', '###..####', '....####.', '.....###.', '.....#.#.', '......#..']),
  x: art(['##.....##', '###...###', '.###.###.', '..#####..', '...###...', '..#####..', '.###.###.', '###...###', '##.....##']),
  facebook: art(['..#####..', '.#.....#.', '#..###..#', '#..#....#', '#.####..#', '#..#....#', '#..#....#', '.#.#...#.', '..#####..']),
  pay: art(['#########', '#.......#', '#########', '#.......#', '#.##....#', '#.......#', '#.......#', '#########']),
  cart: art(['#........', '.#.......', '.#######.', '.#.....#.', '.#.....#.', '..#####..', '..#...#..', '..#...#..', '...#.#...']),
  food: art(['.#.#.#.#.', '.#.#.#.#.', '.#######.', '..#...#..', '..#...#..', '..#...#..', '..#...#..', '..#...#..', '..#...#..']),
  ride: art(['...####..', '..#....#.', '.#######.', '#########', '#########', '#.#...#.#', '.##...##.']),
  game: art(['.#######.', '#.......#', '#.#...#.#', '###...#.#', '#.#.....#', '#.......#', '.#######.']),
  news: art(['#########', '#.......#', '#.###.#.#', '#.....#.#', '#.###.#.#', '#.....#.#', '#.###.#.#', '#.......#', '#########']),
  health: art(['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....']),
  weather: art(['....#....', '.#..#..#.', '..#####..', '.#######.', '..#####..', '.#..#..#.', '....#....']),
  book: art(['.#######.', '##.....##', '#.#...#.#', '#.#...#.#', '#.#...#.#', '#.#...#.#', '#.#...#.#', '##.###.##', '.#######.']),
  social: art(['.##...##.', '#..#.#..#', '#..#.#..#', '.##...##.', '.........', '#########', '#.......#', '#.......#']),
  lock: art(['..#####..', '.#.....#.', '.#.....#.', '#########', '#.......#', '#...#...#', '#...#...#', '#.......#', '#########']),
  ai: art(['....#....', '....#....', '...###...', '##.###.##', '#########', '##.###.##', '...###...', '....#....', '....#....']),
  code: art(['...#...#.', '..#.....#', '.#.......', '#........', '.#.......', '..#.....#', '...#...#.']),
  shield: art(['#########', '#.......#', '#.......#', '#...#...#', '#..###..#', '.#.....#.', '..#...#..', '...###...', '....#....']),
  tools: art(['..###....', '.#...#...', '.#..##...', '..###....', '...#.....', '....#....', '.....#...', '......##.', '.......##']),
};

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
  const rows: string[] = [];
  for (let r = 0; r < 7; r++) {
    let line = '..'; // two empty columns on the left centre five columns in nine
    for (let c = 0; c < 5; c++) {
      line += (parseInt(cols.substr(c * 2, 2), 16) >> r) & 1 ? '#' : '.';
    }
    rows.push(line + '..');
  }
  return art(rows);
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

/** svg path data for the lit dots and the dim ones, on a GRID by GRID box of `pitch` units */
export function dotPaths(rows: string[], pitch: number, rOn: number, rOff: number): { on: string; off: string } {
  const c = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  let on = '';
  let off = '';
  rows.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      const x = i * pitch + pitch / 2;
      const y = j * pitch + pitch / 2;
      if (ch === '#') {
        on += c(x, y, rOn);
      } else {
        off += c(x, y, rOff);
      }
    }),
  );
  return { on, off };
}
