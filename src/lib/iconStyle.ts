// how the icon pack looks: shape, colour, fill, dot size, glow. the person picks these, so the
// pack can be calm and mono or colourful per app. nothing here touches the dots themselves.
import { readable } from './colour';
import type { Theme } from './theme';

export type IconStyle = {
  shape: 'circle' | 'squircle' | 'square';
  tone: 'ink' | 'accent' | 'app' | 'custom'; // colour of the dots
  hue: number; // 0 to 359, used when tone is custom
  fill: 'solid' | 'dim' | 'none'; // the tile: lit dots, faint dots, or no tile
  dots: 0 | 1 | 2; // small, medium, large
  glow: 0 | 1 | 2; // none, soft, strong
  ghost: boolean; // the faint unlit dots
};

export const ICON_DEFAULTS: IconStyle = { shape: 'squircle', tone: 'ink', hue: 24, fill: 'solid', dots: 1, glow: 0, ghost: false };

export const SHAPES: IconStyle['shape'][] = ['circle', 'squircle', 'square'];
export const TONES: IconStyle['tone'][] = ['ink', 'accent', 'app', 'custom'];
export const FILLS: IconStyle['fill'][] = ['solid', 'dim', 'none'];
export const HUES = [24, 48, 96, 160, 200, 230, 270, 320];

const pick = <T,>(v: unknown, all: readonly T[], d: T): T => (all.includes(v as T) ? (v as T) : d);
const lvl = (v: unknown, d: 0 | 1 | 2): 0 | 1 | 2 => (v === 0 || v === 1 || v === 2 ? v : d);

/** read a saved style back, field by field: a bad value falls back to the default for that field only */
export function sanitizeStyle(raw: unknown): IconStyle {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const d = ICON_DEFAULTS;
  if (r.fill === 'surface' || r.fill === 'tint') {
    return d; // saved by the first, round-icon pack: start the new look fresh
  }
  return {
    shape: pick(r.shape, SHAPES, d.shape),
    tone: pick(r.tone, TONES, d.tone),
    hue: typeof r.hue === 'number' && r.hue >= 0 && r.hue < 360 ? Math.round(r.hue) : d.hue,
    fill: pick(r.fill, FILLS, d.fill),
    dots: lvl(r.dots, d.dots),
    glow: lvl(r.glow, d.glow),
    ghost: r.ghost === true,
  };
}

// dot radius as a share of the pitch between dots
export const DOT_R: Record<0 | 1 | 2, number> = { 0: 0.3, 1: 0.38, 2: 0.46 };

export const radiusFor = (shape: IconStyle['shape'], d: number) => (shape === 'circle' ? d / 2 : shape === 'squircle' ? d * 0.32 : d * 0.12);

// ---------- colour ----------
const h2 = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');

export function hsl(h: number, s: number, l: number): string {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255;
  };
  return `#${h2(f(0))}${h2(f(8))}${h2(f(4))}`;
}

export const withAlpha = (hex: string, a: number) => hex + h2(a * 255);

/** a colour moved part of the way (0 to 1) towards another */
export function mix(hex: string, to: string, amount: number): string {
  const a = parseInt(hex.slice(1, 7), 16);
  const b = parseInt(to.slice(1, 7), 16);
  const ch = (shift: number) => ((a >> shift) & 255) * (1 - amount) + ((b >> shift) & 255) * amount;
  return `#${h2(ch(16))}${h2(ch(8))}${h2(ch(0))}`;
}

/** black or white, whichever reads on this colour */
export function contrast(hex: string): string {
  const n = parseInt(hex.slice(1, 7), 16);
  const y = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return y > 0.72 ? '#111110' : '#f7f5f0';
}

// brand colours for the apps people use most, matched on package then name. anything else gets a
// steady colour of its own from its package name, so every app keeps the same colour every time.
const BRANDS: [RegExp, string][] = [
  [/whatsapp/, '#25d366'], [/instagram/, '#e1306c'], [/youtube/, '#ff3b30'], [/spotify/, '#1db954'],
  [/telegram/, '#2aabee'], [/gmail|\.gm$/, '#ea4335'], [/chrome/, '#4285f4'], [/maps/, '#1e8e3e'],
  [/facebook|katana/, '#1877f2'], [/messenger/, '#a033ff'], [/amazon/, '#ff9900'], [/zomato/, '#e23744'],
  [/swiggy/, '#fc8019'], [/phonepe/, '#7a3fd1'], [/paytm/, '#00baf2'], [/netflix/, '#e50914'],
  [/snapchat/, '#fffc00'], [/linkedin/, '#0a66c2'], [/reddit/, '#ff4500'], [/discord/, '#5865f2'],
  [/slack/, '#e01e5a'], [/uber/, '#4a4a4a'], [/flipkart/, '#2874f0'], [/photos/, '#f29900'],
  [/calendar/, '#4285f4'], [/camera/, '#5f6368'], [/dialer|phone/, '#1e9e4a'], [/settings/, '#5f6368'],
  [/music|saavn|gaana/, '#f4511e'], [/calculator/, '#e8710a'], [/clock/, '#f29900'], [/notes|keep/, '#f9ab00'],
];

export function brandColor(pkg: string, name: string): string {
  const k = (pkg + ' ' + name).toLowerCase();
  const hit = BRANDS.find(([re]) => re.test(k));
  if (hit) {
    return hit[1];
  }
  let h = 7;
  for (let i = 0; i < pkg.length; i++) {
    h = (h * 31 + pkg.charCodeAt(i)) % 360;
  }
  return hsl(h, 52, 46);
}

export type Look = { tile: string; glyph: string; ghost: string; dotR: number; glow: 0 | 1 | 2; shape: IconStyle['shape']; radius: number; bg: string };

/** everything one icon needs to draw: colour of the tile dots, of the glyph dots, of the dots outside the tile */
export function lookFor(style: IconStyle, t: Theme, pkg: string, name: string, d: number): Look {
  // a colour that is not the theme's own (a hue the user picked, an app's own colour) is moved only as far as it
  // must be to read on this theme's surface: whatsapp's green was 1.5 to 1 on light, uber's grey 1.9 on dark
  const base =
    style.tone === 'ink' ? t.ink : style.tone === 'accent' ? t.acc : readable(style.tone === 'custom' ? hsl(style.hue, 62, 50) : brandColor(pkg, name), t.dark);
  let tile = withAlpha(base, 0.24);
  let glyph = base;
  if (style.fill === 'solid') {
    tile = base;
    glyph = style.tone === 'ink' ? t.bg : contrast(base);
  } else if (style.fill === 'none') {
    tile = 'transparent';
  }
  return { tile, glyph, ghost: style.ghost ? t.dot : 'transparent', dotR: DOT_R[style.dots], glow: style.glow, shape: style.shape, radius: radiusFor(style.shape, d), bg: 'transparent' };
}
