import { MARK, mark, tone } from './colour';
import { hsl } from './iconStyle';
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
  mut: '#75736e', // was #93918b: 2.5 to 1 on the surface, too faint for the small labels it is used for
  lab: '#5d5b56',
  mid: '#7a7872',
  dot: '#bcbab4',
};

// sage first, and so the one a new home starts with (the owner, 2026-12-24: flat muted colours, not orange. orange was first until then)
export const ACCENTS = ['#9fb58a', '#e0bfb9', '#6aa9ff', '#f2b01e', '#ff5a1f'];
/** no colour at all: the accent is the ink itself, white on dark and black on light. asked for by the owner as a choice beside the five */
export const INK = 'ink';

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
export type WallColors = { dark: Roles; light: Roles; lum: number; seed?: string }; // seed: the picture's main colour, when android gives it

/**
 * key: a tone above sf, for round keys that sit on a surface or straight on the wallpaper.
 * on:  text and icons on the accent.
 * pic: the wallpaper shows behind the home. dim: how strong the flat layer over it is.
 * note for porting from design/instruments.html: its --mut (the softer text) is `lab` here and its --lab
 * (small faint labels) is `mut` here. the app had the two names before the mock and they stay.
 */
/** over: the ink of what stands straight on the wallpaper (the clock). light on any picture, on the light theme too: the theme says nothing about the picture */
export type Theme = Palette & { acc: string; on: string; key: string; dark: boolean; pic: boolean; dim: number; over: string };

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

/**
 * both sets of tones from one colour of the wallpaper: its hue everywhere, almost grey for the surfaces and the text,
 * more of it for the accent. a grey picture gives greys. lightness by eye from android's own sets, so the look is the same.
 * the two accents are then put at one tone (lib/colour.ts): hsl's lightness is not how light a colour looks, and at the
 * same number a yellow wallpaper gave an accent of 3.2 to 1 on the light theme where a blue one gave 8.4
 */
export function fromSeed(seed: string): { dark: Roles; light: Roles } {
  const n = parseInt(seed.slice(1, 7), 16);
  const [r, g, b] = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const h = d === 0 ? 0 : (60 * (max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) + 360) % 360;
  const l = max - d / 2;
  const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const k = Math.min(1, sat / 0.2); // how much colour the picture has at all
  const c = (s: number, li: number) => hsl(h, s * k, li);
  const a = (s: number, li: number, t: number) => tone(c(s, li), t);
  return {
    dark: { bg: c(10, 7), sf: c(9, 12), key: c(9, 21), ink: c(12, 89), soft: c(10, 78), faint: c(8, 57), pri: a(42, 78, MARK.dark), onpri: c(35, 17), sec: a(16, 77, MARK.dark), onsec: c(16, 17) },
    light: { bg: c(22, 95), sf: c(18, 90), key: c(16, 84), ink: c(14, 10), soft: c(10, 28), faint: c(8, 40), pri: a(45, 36, MARK.light), onpri: c(30, 97), sec: a(16, 38, MARK.light), onsec: c(16, 97) },
  };
}

export function makeTheme(dark: boolean, acc: string, scheme: Scheme = 'fixed', wall: WallColors | null = null, pic = false): Theme {
  const base = dark ? DARK : LIGHT;
  // without the wallpaper's colours, or with the wallpaper hidden and a fixed accent, the app's own two tones
  const r = wall && (scheme !== 'fixed' || pic) ? (dark ? wall.dark : wall.light) : null;
  const p: Palette = r ? { bg: r.bg, sf: r.sf, tray: r.key, ink: r.ink, mut: r.faint, lab: r.soft, mid: r.faint, dot: r.key } : base;
  // a fixed accent was chosen on the dark theme and stays as it is there. on the light one it is the same colour at
  // the tone that reads there (all five were under 3 to 1 on light)
  const fixed = acc === INK ? p.ink : dark ? acc : mark(acc, false);
  const a = !r || scheme === 'fixed' ? fixed : scheme === 'wall' ? r.pri : r.sec;
  const on = !r || scheme === 'fixed' ? onColour(fixed) : scheme === 'wall' ? r.onpri : r.onsec;
  // nothing is laid over the wallpaper: the owner wants the picture as it is (it was darkened by a quarter to a half)
  const dim = 0;
  // light ink with the dark shadow the clock already has under it: that reads on a dark picture and on a bright one.
  // (picking by how bright android says the picture is was tried: its number is for one colour of it, not for the place)
  const over = pic ? (wall ? wall.dark.ink : DARK.ink) : p.ink;
  return { ...p, acc: a, on, key: r ? r.key : base.dot, dark, pic, dim, over };
}

// bundled in android/app/src/main/assets/fonts (OFL). a family name picks <name>.ttf, <name>_bold.ttf, <name>_italic.ttf by weight and style
// SANS is the one family every word is set in. it is not fixed: with "text in dots" it is the launcher's own dot
// letters as a font (the 5 by 7 table of lib/dots.ts, made into font files by design/tools/dot_font.py), and every
// place that says SANS follows. the app is drawn again from the top when it changes (App.tsx).
// doto (google fonts) stood here for an hour: finer and rounder than our own dots, "little curvy" beside them
export let SANS = 'InterTight';
export const setDotText = (on: boolean) => {
  SANS = on ? 'DotfloDots' : 'InterTight';
};
export const SERIF = 'InstrumentSerif';
// the heaviest cut of the sans, its own family: only the cut clock uses it
export const BLACK = 'InterTightBlack';
