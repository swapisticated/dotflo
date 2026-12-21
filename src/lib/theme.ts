export type Palette = {
  bg: string;
  sf: string;
  tray: string;
  ink: string;
  mut: string;
  lab: string;
  mid: string;
  dot: string;
};

export const DARK: Palette = {
  bg: '#0d0d0d',
  sf: '#1b1b1a',
  tray: '#222221',
  ink: '#eeece7',
  mut: '#6f6d68',
  lab: '#a3a19b',
  mid: '#6f6d68',
  dot: '#2b2b29',
};

export const LIGHT: Palette = {
  bg: '#d8d6d1',
  sf: '#e8e6e1',
  tray: '#cac8c2',
  ink: '#111110',
  mut: '#93918b',
  lab: '#5d5b56',
  mid: '#7a7872',
  dot: '#bcbab4',
};

export const ACCENTS = ['#ff5a1f', '#f2b01e', '#9fb58a', '#e0bfb9', '#6aa9ff'];

/**
 * how the home is coloured. the owner's rule: every variant is a choice for the user.
 *   wall:  surfaces and the accent from the wallpaper (android's own material colours, android 12 and later)
 *   quiet: the same surfaces with the wallpaper's second, calmer colour as the accent
 *   fixed: one of the five accents above. with the wallpaper hidden this is the look the app started with
 */
export type Scheme = 'wall' | 'quiet' | 'fixed';
export const SCHEMES: Scheme[] = ['wall', 'quiet', 'fixed'];

/** material roles as android gives them for the wallpaper in use */
export type Roles = {
  bg: string; // background
  sf: string; // surface container
  key: string; // surface container highest
  ink: string; // on surface
  soft: string; // on surface variant
  faint: string; // outline
  pri: string; // primary
  onpri: string;
  sec: string; // secondary
  onsec: string;
};
/** lum: how bright the wallpaper is, 0 to 1. a brighter picture is dimmed more behind the home */
export type WallColors = { dark: Roles; light: Roles; lum: number };

/**
 * key: a tone above sf, for round keys that sit on a surface or straight on the wallpaper.
 * on:  text and icons on the accent.
 * pic: the wallpaper shows behind the home. dim: how strong the flat layer over it is.
 * note for porting from design/instruments.html: its --mut (the softer text) is `lab` here and its --lab
 * (small faint labels) is `mut` here. the app had the two names before the mock and they stay.
 */
export type Theme = Palette & { acc: string; on: string; key: string; dark: boolean; pic: boolean; dim: number };

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1, 7), 16);
  const f = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
};
/** dark or light content on a colour, whichever reads better */
export const onColour = (hex: string) => (/^#[0-9a-f]{6}/i.test(hex) && lum(hex) < 0.18 ? '#ffffff' : '#111110');

const okRoles = (r: unknown): r is Roles =>
  !!r && typeof r === 'object' && ['bg', 'sf', 'key', 'ink', 'soft', 'faint', 'pri', 'onpri', 'sec', 'onsec'].every(k => /^#[0-9a-f]{6}$/i.test(String((r as Record<string, unknown>)[k])));
/** what android sent is checked before it is used: a phone older than android 12 sends nothing */
export const okWall = (w: unknown): w is WallColors => {
  const o = w as WallColors | null;
  return !!o && okRoles(o.dark) && okRoles(o.light) && typeof o.lum === 'number';
};

export function makeTheme(dark: boolean, acc: string, scheme: Scheme = 'fixed', wall: WallColors | null = null, pic = false): Theme {
  const base = dark ? DARK : LIGHT;
  // without the wallpaper's colours, or with the wallpaper hidden and a fixed accent, the app's own two tones
  const r = wall && (scheme !== 'fixed' || pic) ? (dark ? wall.dark : wall.light) : null;
  const p: Palette = r ? { bg: r.bg, sf: r.sf, tray: r.key, ink: r.ink, mut: r.faint, lab: r.soft, mid: r.faint, dot: r.key } : base;
  const a = !r || scheme === 'fixed' ? acc : scheme === 'wall' ? r.pri : r.sec;
  const on = !r || scheme === 'fixed' ? onColour(acc) : scheme === 'wall' ? r.onpri : r.onsec;
  const dim = pic ? Math.min(0.62, 0.24 + (wall?.lum ?? 0.3) * 0.6) : 0;
  return { ...p, acc: a, on, key: r ? r.key : base.dot, dark, pic, dim };
}

// bundled in android/app/src/main/assets/fonts (OFL). a family name picks <name>.ttf, <name>_bold.ttf, <name>_italic.ttf by weight and style
export const SANS = 'InterTight';
export const SERIF = 'InstrumentSerif';
// the heaviest cut of the sans, its own family: only the cut clock uses it
export const BLACK = 'InterTightBlack';
