import { STEPS, stepIndex, canContinue, ctaFor, cycleFaces, emptyChoices, recap, suggestTray, toggleTray } from '../src/lib/setup';

const c = emptyChoices;

test('the journey has nine steps, ends on done, and only permissions can be skipped', () => {
  expect(STEPS.map(s => s.id)).toEqual(['hello', 'home', 'notif', 'contacts', 'loc', 'accent', 'display', 'apps', 'done']);
  expect(STEPS.filter(s => s.skip).map(s => s.id)).toEqual(['notif', 'contacts', 'loc']);
  STEPS.filter(s => s.skip).forEach(s => expect(s.why).toBeDefined());
});

test('the tray step needs exactly four apps', () => {
  const apps = STEPS.find(s => s.id === 'apps')!;
  const ch = c();
  expect(canContinue(apps, ch)).toBe(false);
  expect(ctaFor(apps, ch)).toBe('pick 4 more');
  ch.tray = ['a', 'b', 'c'];
  expect(ctaFor(apps, ch)).toBe('pick 1 more');
  ch.tray = ['a', 'b', 'c', 'd'];
  expect(canContinue(apps, ch)).toBe(true);
  expect(ctaFor(apps, ch)).toBe('continue');
  expect(canContinue(STEPS[0], c())).toBe(true);
});

test('toggleTray adds, removes and stops at four', () => {
  expect(toggleTray(['a'], 'b')).toEqual(['a', 'b']);
  expect(toggleTray(['a', 'b'], 'a')).toEqual(['b']);
  expect(toggleTray(['a', 'b', 'c', 'd'], 'e')).toEqual(['a', 'b', 'c', 'd']);
});

test('display step: what it cycles through', () => {
  expect(cycleFaces(true, true)).toEqual(['message', 'music', 'time']);
  expect(cycleFaces(true, false)).toEqual(['time', 'day', 'month']);
  expect(cycleFaces(true, null)).toEqual(['time', 'day', 'month']);
  expect(cycleFaces(false, true)).toEqual(['time']);
});

test('suggestTray only suggests what is installed, at most four', () => {
  expect(suggestTray(['com.whatsapp', 'x.y'])).toEqual(['com.whatsapp']);
  expect(suggestTray([])).toEqual([]);
  expect(suggestTray(['com.spotify.music', 'com.whatsapp', 'com.android.chrome', 'com.google.android.gm', 'com.google.android.apps.maps']).length).toBe(4);
});

test('recap says what was refused', () => {
  const ch = { ...c(), home: true, notif: true, contacts: false, tray: ['a', 'b'] };
  const r = recap(ch, p => p.toUpperCase());
  const by = Object.fromEntries(r.map(x => [x.label, x]));
  expect(by['home app'].value).toBe('dotflo');
  expect(by['messages and music'].off).toBeUndefined();
  expect(by['people in search']).toMatchObject({ value: 'off', off: true, step: 'contacts' });
  expect(by.weather.off).toBe(true);
  expect(by.tray.value).toBe('A · B');
  expect(recap(c(), p => p).find(x => x.label === 'home app')).toMatchObject({ value: 'not set', off: true });
});

test('every recap row points at the step that changes it', () => {
  recap(c(), p => p).forEach(r => expect(stepIndex(r.step)).toBeGreaterThan(0));
  expect(stepIndex('done')).toBe(STEPS.length - 1);
});
