// one way of making a colour that reads (docs/research/palette.md). a colour is which colour it is (hue), how much of
// it there is (chroma) and how light it is (tone, 0 black to 100 white). only the tone decides whether it reads on a
// surface: about 80 on the dark theme, about 40 on the light one. so a colour is asked for by its tone here, and the
// hue and as much of the chroma as a screen can show are kept.
// the arithmetic is oklch (björn ottosson's, public); tone is cie L*, the measure material design calls tone.

const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return [lin((n >> 16) / 255), lin(((n >> 8) & 255) / 255), lin((n & 255) / 255)];
};
/** how light a colour is, 0 to 100 */
export function toneOf(hex: string): number {
  const [r, g, b] = rgb(hex);
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y;
}
/** wcag contrast of two colours, 1 to 21 */
export function contrastOf(a: string, b: string): number {
  const y = (h: string) => {
    const [r, g, bl] = rgb(h);
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [y(a), y(b)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
}

const toLch = (hex: string) => {
  const [r, g, b] = rgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { c: Math.hypot(A, B), h: Math.atan2(B, A) };
};
/** linear rgb of an oklch colour; may be outside what a screen shows */
const fromLch = (L: number, c: number, h: number) => {
  const A = c * Math.cos(h);
  const B = c * Math.sin(h);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
};
const shows = (c: number[]) => c.every(v => v >= -0.0005 && v <= 1.0005);
const hex2 = (v: number) => Math.round(Math.max(0, Math.min(1, gam(Math.max(0, v)))) * 255).toString(16).padStart(2, '0');

const kept = new Map<string, string>();
/**
 * the same colour at tone t (0 to 100): its hue, and as much of its chroma as a screen can show there.
 * more: its chroma times this. a pastel taken down to a deep tone with its own little chroma is a dull brown, so the
 * dock's faces ask for more of it on the light theme
 */
export function tone(hex: string, t: number, more = 1): string {
  if (!/^#[0-9a-f]{6}/i.test(hex)) {
    return hex;
  }
  const key = hex.slice(0, 7) + t + '/' + more;
  const had = kept.get(key);
  if (had) {
    return had;
  }
  const lch = toLch(hex);
  const h = lch.h;
  const c = lch.c * more;
  // at one lightness: the colour with the most chroma, up to the original's, that a screen can show
  const at = (L: number) => {
    let lo = 0;
    let hi = c;
    if (!shows(fromLch(L, c, h))) {
      for (let n = 0; n < 12; n++) {
        const mid = (lo + hi) / 2;
        shows(fromLch(L, mid, h)) ? (lo = mid) : (hi = mid);
      }
      hi = lo;
    }
    const v = fromLch(L, hi, h);
    return `#${hex2(v[0])}${hex2(v[1])}${hex2(v[2])}`;
  };
  // oklch's lightness is close to tone but not the same thing, so it is searched for: tone only goes up with it
  let lo = 0;
  let hi = 1;
  for (let n = 0; n < 14; n++) {
    const mid = (lo + hi) / 2;
    toneOf(at(mid)) < t ? (lo = mid) : (hi = mid);
  }
  const out = at((lo + hi) / 2);
  kept.set(key, out);
  return out;
}

/** the tones of the table in docs/research/palette.md */
// a graphic in colour, and the accent. light: 40 was tried (5 to 1, but an orange like brick) and 55 (3 to 1, the
// least a mark may have). the owner chose 48 from design/palette.html: about 3.8 to 1, and the colour is still itself
export const MARK = { dark: 80, light: 48 };
/** a colour as a mark on the theme's surface */
export const mark = (hex: string, dark: boolean) => tone(hex, dark ? MARK.dark : MARK.light);
/**
 * a colour somebody else chose (an app's own, a hue the user picked): left as it is where it already reads, and
 * moved only as far as it must be where it does not. so most brand colours stay the brand's on the dark theme
 */
export const readable = (hex: string, dark: boolean) => (dark ? (toneOf(hex) < 62 ? tone(hex, 62) : hex) : toneOf(hex) > MARK.light ? tone(hex, MARK.light) : hex);
