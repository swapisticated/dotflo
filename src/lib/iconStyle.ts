// how the icon pack looks: shape, colour, fill, dot size, glow. the person picks these, so the
// pack can be calm and mono or colourful per app. nothing here touches the dots themselves.
import type { Theme } from './theme';

export type IconStyle = {
  shape: 'circle' | 'squircle' | 'square';
  tone: 'ink' | 'accent' | 'app' | 'custom'; // colour of the dots
  hue: number; // 0 to 359, used when tone is custom
  fill: 'surface' | 'tint' | 'solid' | 'none'; // what sits behind the dots
  dots: 0 | 1 | 2; // small, medium, large
  glow: 0 | 1 | 2; // none, soft, strong
  ghost: boolean; // the faint unlit dots
};

export const ICON_DEFAULTS: IconStyle = { shape: 'circle', tone: 'ink', hue: 24, fill: 'surface', dots: 1, glow: 0, ghost: true };

export const SHAPES: IconStyle['shape'][] = ['circle', 'squircle', 'square'];
export const TONES: IconStyle['tone'][] = ['ink', 'accent', 'app', 'custom'];
export const FILLS: IconStyle['fill'][] = ['surface', 'tint', 'solid', 'none'];
export const HUES = [24, 48, 96, 160, 200, 230, 270, 320];

const pick = <T,>(v: unknown, all: readonly T[], d: T): T => (all.includes(v as T) ? (v as T) : d);
const lvl = (v: unknown, d: 0 | 1 | 2): 0 | 1 | 2 => (v === 0 || v === 1 || v === 2 ? v : d);

/** read a saved style back, field by field: a bad value falls back to the default for that field only */
export function sanitizeStyle(raw: unknown): IconStyle {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const d = ICON_DEFAULTS;
  return {
    shape: pick(r.shape, SHAPES, d.shape),
    tone: pick(r.tone, TONES, d.tone),
    hue: typeof r.hue === 'number' && r.hue >= 0 && r.hue < 360 ? Math.round(r.hue) : d.hue,
    fill: pick(r.fill, FILLS, d.fill),
    dots: lvl(r.dots, d.dots),
    glow: lvl(r.glow, d.glow),
    ghost: r.ghost !== false,
  };
}

export const DOT_R: Record<0 | 1 | 2, number> = { 0: 2.6, 1: 3.4, 2: 4.2 };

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

/** black or white, whichever reads on this colour */
export function contrast(hex: string): string {
  const n = parseInt(hex.slice(1, 7), 16);
  const y = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return y > 0.6 ? '#111110' : '#f4f2ed';
}

// brand colours for the apps people use most, matched on package then name. anything else gets a
// steady colour of its own from its package name, so every app keeps the same colour every time.
const BRANDS: [RegExp, string][] = [
  [/whatsapp/, '#25d366'], [/instagram/, '#e1306c'], [/youtube/, '#ff3b30'], [/spotify/, '#1ed760'],
  [/telegram/, '#2aabee'], [/gmail|\.gm$/, '#ea4335'], [/chrome/, '#4285f4'], [/maps/, '#34a853'],
  [/facebook|katana/, '#1877f2'], [/messenger/, '#a033ff'], [/amazon/, '#ff9900'], [/zomato/, '#e23744'],
  [/swiggy/, '#fc8019'], [/phonepe/, '#7a3fd1'], [/paytm/, '#00baf2'], [/netflix/, '#e50914'],
  [/snapchat/, '#fffc00'], [/linkedin/, '#0a66c2'], [/reddit/, '#ff4500'], [/discord/, '#5865f2'],
  [/slack/, '#e01e5a'], [/uber/, '#e7e7e7'], [/flipkart/, '#2874f0'], [/photos/, '#fbbc04'],
  [/calendar/, '#4285f4'], [/camera/, '#9aa0a6'], [/dialer|phone/, '#34c759'], [/settings/, '#9aa0a6'],
  [/music|saavn|gaana/, '#ff6a3d'], [/calculator/, '#ff9f0a'], [/clock/, '#ffb340'], [/notes|keep/, '#ffcc00'],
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
  return hsl(h, 55, 64);
}

export type Look = { bg: string; fg: string; ghost: string; radius: number; dotR: number; glow: 0 | 1 | 2 };

/** everything one icon needs to draw: its tile, dot colour, faint-dot colour, corner radius */
export function lookFor(style: IconStyle, t: Theme, pkg: string, name: string, d: number): Look {
  const base =
    style.tone === 'ink' ? t.ink : style.tone === 'accent' ? t.acc : style.tone === 'custom' ? hsl(style.hue, 70, t.dark ? 62 : 45) : brandColor(pkg, name);
  let bg = t.sf;
  let fg = base;
  if (style.fill === 'tint') {
    bg = withAlpha(base, 0.16);
  } else if (style.fill === 'solid') {
    bg = base;
    fg = style.tone === 'ink' ? t.bg : contrast(base);
  } else if (style.fill === 'none') {
    bg = 'transparent';
  }
  const ghost = !style.ghost ? 'transparent' : style.fill === 'surface' || style.fill === 'none' ? t.dot : withAlpha(fg, 0.2);
  return { bg, fg, ghost, radius: radiusFor(style.shape, d), dotR: DOT_R[style.dots], glow: style.glow };
}
