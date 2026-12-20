import { GLYPHS, GRID, dotArt, dotPaths, glyphFor } from '../src/lib/dotIcons';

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

test('an app with no glyph gets its first letter in dots, centred', () => {
  const a = dotArt('com.example.unknown', 'Zorp');
  expect(a.kind).toBe('letter');
  expect(a.rows).toHaveLength(GRID);
  // the letter z is lit in the middle rows and never touches the edge columns
  expect(a.rows.every(r => r[0] === '.' && r[GRID - 1] === '.')).toBe(true);
  expect(a.rows.join('').split('#').length - 1).toBeGreaterThan(5);
  expect(dotArt('com.q', '123 app').rows.join('')).toContain('#');
  expect(dotArt('com.q', '???').kind).toBe('letter');
});

test('dotPaths splits lit and dim dots', () => {
  const p = dotPaths(['#.', '.#'], 4, 1.5, 0.8);
  expect(p.on.match(/M/g)).toHaveLength(2);
  expect(p.off.match(/M/g)).toHaveLength(2);
});
