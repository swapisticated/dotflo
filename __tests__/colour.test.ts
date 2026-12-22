import { contrastOf, mark, readable, tone, toneOf } from '../src/lib/colour';
import { hsl } from '../src/lib/iconStyle';
import { fromSeed } from '../src/lib/theme';

test('a colour at a tone has that tone, whatever its hue, and keeps its hue', () => {
  for (let h = 0; h < 360; h += 30) {
    for (const t of [20, 40, 62, 80, 95]) {
      expect(Math.abs(toneOf(tone(hsl(h, 70, 50), t)) - t)).toBeLessThan(1.5);
    }
  }
  expect(tone('#25d366', 40)).toMatch(/^#[0-9a-f]{6}$/);
  const g = parseInt(tone('#25d366', 40).slice(3, 5), 16); // whatsapp stays green
  expect(g).toBeGreaterThan(parseInt(tone('#25d366', 40).slice(1, 3), 16));
  expect(tone('#808080', 80)).toMatch(/^#(c[5-9])\1\1$/); // grey stays grey
});

test('a mark reads on both themes for every wallpaper: 3 to 1 at the least', () => {
  for (let h = 0; h < 360; h += 30) {
    const s = fromSeed(hsl(h, 60, 50));
    expect(contrastOf(s.dark.pri, s.dark.sf)).toBeGreaterThan(7);
    expect(contrastOf(s.light.pri, s.light.sf)).toBeGreaterThan(3.5);
    for (const c of ['#fffc00', '#25d366', '#4a4a4a', '#0a66c2', hsl(h, 52, 46)]) {
      expect(contrastOf(readable(c, true), s.dark.sf)).toBeGreaterThan(4.5);
      expect(contrastOf(readable(c, false), s.light.sf)).toBeGreaterThan(3.5);
      expect(contrastOf(mark(c, false), s.light.sf)).toBeGreaterThan(3.5);
    }
  }
  expect(readable('#25d366', true)).toBe('#25d366'); // already reads on dark: not touched
});
