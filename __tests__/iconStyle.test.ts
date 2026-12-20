import { ICON_DEFAULTS, brandColor, contrast, hsl, lookFor, radiusFor, sanitizeStyle } from '../src/lib/iconStyle';
import { makeTheme } from '../src/lib/theme';

const t = makeTheme(true, '#ff5a1f');

test('a bad saved style falls back field by field', () => {
  expect(sanitizeStyle(null)).toEqual(ICON_DEFAULTS);
  const s = sanitizeStyle({ shape: 'star', tone: 'app', hue: 999, fill: 'solid', dots: 7, glow: 2, ghost: false });
  expect(s).toMatchObject({ shape: 'circle', tone: 'app', hue: ICON_DEFAULTS.hue, fill: 'solid', dots: 1, glow: 2, ghost: false });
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
  expect(contrast('#000000')).toBe('#f4f2ed');
});

test('look: default keeps the original ink on surface; solid inverts', () => {
  const a = lookFor(ICON_DEFAULTS, t, 'p', 'n', 60);
  expect(a).toMatchObject({ bg: t.sf, fg: t.ink, ghost: t.dot, radius: 30 });
  const b = lookFor({ ...ICON_DEFAULTS, fill: 'solid' }, t, 'p', 'n', 60);
  expect(b).toMatchObject({ bg: t.ink, fg: t.bg });
  const c = lookFor({ ...ICON_DEFAULTS, fill: 'tint', tone: 'accent', ghost: false }, t, 'p', 'n', 60);
  expect(c.bg).toBe('#ff5a1f29');
  expect(c.ghost).toBe('transparent');
});
