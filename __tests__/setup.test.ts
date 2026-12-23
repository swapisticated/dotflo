import { ALLOW, LAYOUTS, MORE, STEPS, colours, emptyChoices, said, suggestTray, turn } from '../src/lib/setup';
import { INK, makeTheme } from '../src/lib/theme';
import { SETS } from '../src/lib/widgets';

test('four screens, and one list of everything that may be asked for', () => {
  expect(STEPS).toEqual(['Hello', 'Yours', 'Allow', 'Home']);
  expect(Object.keys(ALLOW)).toEqual(['msg', 'people', 'loc', 'cal']);
  expect(Object.keys(MORE)).toEqual(['used', 'lock']);
  // each says what it is, what it gives, and what android calls it
  [...Object.values(ALLOW), ...Object.values(MORE)].forEach(w => expect(w.every(x => x.length > 3)).toBe(true));
});

test('the colours: white first, the wallpaper only when android gives it, then the five', () => {
  expect(colours(true).map(c => c.name)).toEqual(['white', 'from your wallpaper', 'sage', 'blush', 'blue', 'yellow', 'orange']);
  expect(colours(false).map(c => c.name)).toEqual(['white', 'sage', 'blush', 'blue', 'yellow', 'orange']);
  expect(colours(true)[1].scheme).toBe('wall');
  // white is the ink itself, in both themes
  expect(makeTheme(true, INK).acc).toBe(makeTheme(true, INK).ink);
  expect(makeTheme(false, INK).acc).toBe(makeTheme(false, INK).ink);
});

test('a key moves its choice on by one and comes round again', () => {
  let c = emptyChoices(true);
  expect([c.dark, c.colour, c.icons, c.layout]).toEqual([true, 1, 'line', 0]);
  c = turn(c, 'dark', true);
  expect(c.dark).toBe(false);
  expect(said(turn(emptyChoices(true), 'icons', true), 'icons', true)).toEqual(['icons', 'one colour']);
  for (let i = 0; i < LAYOUTS.length; i++) {
    c = turn(c, 'layout', true);
  }
  expect(c.layout).toBe(0);
  for (let i = 0; i < colours(false).length; i++) {
    c = turn(c, 'colour', false);
  }
  expect(c.colour).toBe(1);
  expect(said({ ...c, colour: 0, dark: false }, 'colour', false)).toEqual(['colour', 'black']); // white on a light theme is black
  expect(said(emptyChoices(true), 'layout', true)).toEqual(['on the home', 'two widgets']);
});

test('every layout offered exists, and nothing is allowed to begin with', () => {
  LAYOUTS.forEach(([name]) => expect(SETS[name]).toBeDefined());
  const c = emptyChoices(false);
  expect([c.msg, c.loc, c.cal, c.people]).toEqual([false, false, false, false]);
});

test('the four apps to begin with: the likely ones that are installed', () => {
  expect(suggestTray(['com.whatsapp', 'x.y', 'com.android.chrome'])).toEqual(['com.whatsapp', 'com.android.chrome']);
  expect(suggestTray([])).toEqual([]);
});
