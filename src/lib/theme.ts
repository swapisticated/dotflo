export type Palette = {
  bg: string;
  sf: string;
  tray: string;
  ink: string;
  mut: string;
  lab: string;
  mid: string;
  dot: string;
};

export const DARK: Palette = {
  bg: '#0d0d0d',
  sf: '#1b1b1a',
  tray: '#222221',
  ink: '#eeece7',
  mut: '#6f6d68',
  lab: '#a3a19b',
  mid: '#6f6d68',
  dot: '#2b2b29',
};

export const LIGHT: Palette = {
  bg: '#d8d6d1',
  sf: '#e8e6e1',
  tray: '#cac8c2',
  ink: '#111110',
  mut: '#93918b',
  lab: '#5d5b56',
  mid: '#7a7872',
  dot: '#bcbab4',
};

export const ACCENTS = ['#ff5a1f', '#f2b01e', '#9fb58a', '#e0bfb9', '#6aa9ff'];

export type Theme = Palette & { acc: string; dark: boolean };

export const makeTheme = (dark: boolean, acc: string): Theme => ({
  ...(dark ? DARK : LIGHT),
  acc,
  dark,
});

// bundled in android/app/src/main/assets/fonts (OFL). a family name picks <name>.ttf, <name>_bold.ttf, <name>_italic.ttf by weight and style
export const SANS = 'InterTight';
export const SERIF = 'InstrumentSerif';
