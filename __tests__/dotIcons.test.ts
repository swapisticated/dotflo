import { GLYPHS, GRID, dotArt, glyphFor, inTile, iconPaths } from '../src/lib/dotIcons';

test('every glyph is a 9 by 9 grid of dots', () => {
  Object.entries(GLYPHS).forEach(([name, rows]) => {
    expect(rows).toHaveLength(GRID);
    rows.forEach(r => {
      expect(r).toHaveLength(GRID);
      expect(r).toMatch(/^[#.]+$/);
    });
    expect(rows.join('')).toContain('#');
    void name;
  });
});

test('apps get the glyph that fits them', () => {
  expect(glyphFor('com.whatsapp', 'WhatsApp')).toBe('chat');
  expect(glyphFor('com.android.chrome', 'Chrome')).toBe('browser');
  expect(glyphFor('com.google.android.gm', 'Gmail')).toBe('mail');
  expect(glyphFor('com.google.android.apps.maps', 'Maps')).toBe('maps');
    expect(glyphFor('com.oplus.camera', 'Camera')).toBe('camera');
  expect(glyphFor('com.google.android.dialer', 'Phone')).toBe('phone');
  expect(glyphFor('com.google.android.calculator', 'Calculator')).toBe('calculator');
  expect(glyphFor('com.android.settings', 'Settings')).toBe('settings');
  expect(glyphFor('com.android.contacts', 'Phone')).toBe('phone');
  expect(glyphFor('com.android.contacts', 'Contacts')).toBe('contacts');
  expect(glyphFor('com.zomato', 'Zomato')).toBe('food');
  expect(glyphFor('com.instagram.android', 'Instagram')).toBe('instagram');
  expect(glyphFor('org.telegram.messenger', 'Telegram')).toBe('telegram');
  expect(glyphFor('com.phonepe.app', 'PhonePe')).toBe('pay');
  expect(glyphFor('com.amazon.mShop.android.shopping', 'Amazon')).toBe('cart');
  expect(glyphFor('com.openai.chatgpt', 'ChatGPT')).toBe('ai');
  expect(glyphFor('com.spotify.music', 'Spotify')).toBe('spotify');
  expect(glyphFor('com.supercell.clashofclans', 'Clash of Clans')).toBe('game');
  expect(glyphFor('com.example.unknown', 'Zorp')).toBeNull();
});

test('an app with no glyph gets its first letter in dots, inside the tile', () => {
  const a = dotArt('com.example.unknown', 'Zorp');
  expect(a.kind).toBe('letter');
  expect(a.rows).toHaveLength(GRID);
  expect(a.rows.join('').split('#').length - 1).toBeGreaterThan(10);
  expect(dotArt('com.q', '123 app').rows.join('')).toContain('#');
  expect(dotArt('com.q', '???').kind).toBe('letter');
});

test('the tile is cut from the grid: corners out for a circle, in for a square', () => {
  expect(inTile(9, 9, 'circle')).toBe(true);
  expect(inTile(0, 0, 'circle')).toBe(false);
  expect(inTile(1, 1, 'circle')).toBe(false);
  expect(inTile(1, 1, 'square')).toBe(true);
  expect(inTile(0, 9, 'square')).toBe(true);
  expect(inTile(0, 0, 'squircle')).toBe(false);
  expect(inTile(3, 3, 'squircle')).toBe(true);
});

test('every glyph sits inside the squircle tile', () => {
  Object.entries(GLYPHS).forEach(([name, rows]) =>
    rows.forEach((r, j) => [...r].forEach((c, i) => c === '#' && expect([name, inTile(i, j, 'squircle')]).toEqual([name, true]))),
  );
});

test('iconPaths draws each kind of dot as runs, never a circle per dot', () => {
  const p = iconPaths(GLYPHS.phone, 'circle', 10);
  expect(p.glyph).toMatch(/^M[\d. ]+H[\d.]+/);
  expect(p.glyph.match(/M/g)!.length).toBeLessThan(GRID * 3);
  expect(p.tile.length).toBeGreaterThan(0);
  expect(p.ghost.length).toBeGreaterThan(0);
  // a run of n dots spans (n - 1) pitches: the first glyph run on a row ends after it starts
  const m = /M([\d.]+) ([\d.]+)H([\d.]+)/.exec(p.glyph)!;
  expect(Number(m[3])).toBeGreaterThanOrEqual(Number(m[1]));
});
