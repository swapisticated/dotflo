import { ICON_DEFAULTS, brandColor, contrast, hsl, lookFor, mix, radiusFor, sanitizeStyle } from '../src/lib/iconStyle';
import { makeTheme } from '../src/lib/theme';

const t = makeTheme(true, '#ff5a1f');

test('a bad saved style falls back field by field', () => {
  expect(sanitizeStyle(null)).toEqual(ICON_DEFAULTS);
  const s = sanitizeStyle({ shape: 'star', tone: 'ink', hue: 999, fill: 'dim', dots: 7, glow: 2, ghost: true });
  expect(s).toMatchObject({ shape: ICON_DEFAULTS.shape, tone: 'ink', hue: ICON_DEFAULTS.hue, fill: 'dim', dots: 1, glow: 2, ghost: true });
});

test('shapes round the tile by different amounts', () => {
  expect(radiusFor('circle', 60)).toBe(30);
  expect(radiusFor('squircle', 60)).toBeCloseTo(19.2);
  expect(radiusFor('square', 60)).toBeCloseTo(7.2);
});

test('colour: known brands are fixed, others are steady per package', () => {
  expect(brandColor('com.whatsapp', 'WhatsApp')).toBe('#25d366');
  expect(brandColor('com.example.a', 'A')).toBe(brandColor('com.example.a', 'A'));
  expect(brandColor('com.example.a', 'A')).toMatch(/^#[0-9a-f]{6}$/);
  expect(hsl(0, 100, 50)).toBe('#ff0000');
  expect(contrast('#ffffff')).toBe('#111110');
  expect(contrast('#000000')).toBe('#f7f5f0');
});

test('look: solid tile is the colour with a contrasting glyph; dim keeps the glyph in colour', () => {
  const a = lookFor({ ...ICON_DEFAULTS, tone: 'accent' }, t, 'p', 'n', 60);
  expect(a).toMatchObject({ tile: '#ff5a1f', glyph: contrast('#ff5a1f'), ghost: 'transparent' });
  const b = lookFor({ ...ICON_DEFAULTS, tone: 'ink', fill: 'solid' }, t, 'p', 'n', 60);
  expect(b).toMatchObject({ tile: t.ink, glyph: t.bg });
  const c = lookFor({ ...ICON_DEFAULTS, tone: 'accent', fill: 'dim', ghost: true }, t, 'p', 'n', 60);
  expect(c).toMatchObject({ tile: '#ff5a1f3d', glyph: '#ff5a1f', ghost: t.dot });
  expect(lookFor({ ...ICON_DEFAULTS, fill: 'none' }, t, 'p', 'n', 60).tile).toBe('transparent');
});

test('a style saved by the first round-icon pack starts fresh', () => {
  expect(sanitizeStyle({ fill: 'surface', tone: 'ink', shape: 'circle' })).toEqual(ICON_DEFAULTS);
  expect(sanitizeStyle({ fill: 'tint' })).toEqual(ICON_DEFAULTS);
});

test('the pack is mono by default: dotflo is two tones and one accent; brand colours are a choice', () => {
  expect(ICON_DEFAULTS.tone).toBe('ink');
  expect(ICON_DEFAULTS.glow).toBe(0);
});

test('mix moves a colour towards another: pastel towards white, deep towards black', () => {
  expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080');
  expect(mix('#40a040', '#ffffff', 0)).toBe('#40a040');
  expect(mix('#40a040', '#000000', 1)).toBe('#000000');
});
