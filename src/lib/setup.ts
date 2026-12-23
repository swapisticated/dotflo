// the first run: four screens (design/onboarding.html, the owner's choice of 2026-12-23).
//   hello   one word
//   yours   dark or light, the colour, the icons, what is on the home
//   allow   what the launcher may read, all of it optional
//   home    android's own question about the home app, opened by itself; then the home, whatever was answered
// this file holds what can be chosen; the screen (src/ui/Onboarding.tsx) draws it and calls android.
// (before this it was nine steps of an older idea of the launcher: one display, four apps, dark only.)
import { ACCENTS, INK, type Scheme } from './theme';
import type { SetName } from './widgets';

export const STEPS = ['Hello', 'Yours', 'Allow', 'Home'] as const;

/** a colour that can be chosen: where the colours come from, and the one colour when it is a fixed one */
export type Colour = { name: string; scheme: Scheme; acc: string };
const NAMES = ['sage', 'blush', 'blue', 'yellow', 'orange'];
/** white is no colour: the accent is the ink itself. the wallpaper's own is offered only when android gives it */
export const colours = (wall: boolean): Colour[] => [
  { name: 'white', scheme: 'fixed', acc: INK },
  ...(wall ? [{ name: 'from your wallpaper', scheme: 'wall' as Scheme, acc: ACCENTS[0] }] : []),
  ...ACCENTS.map((acc, i) => ({ name: NAMES[i] ?? `colour ${i + 1}`, scheme: 'fixed' as Scheme, acc })),
];

/** the ready-made layouts offered at the start, with the words for them. the rest are in settings */
export const LAYOUTS: [SetName, string][] = [['base', 'two widgets'], ['clean', 'only the clock'], ['radio', 'radio'], ['desk', 'desk'], ['board', 'board']];

export type Allow = 'msg' | 'loc' | 'cal' | 'people';
/** the name, what it gives, and what android calls it */
export const ALLOW: Record<Allow, [string, string, string]> = {
  msg: ['messages and music', 'who wrote and what is playing, in the dock', 'notification access'],
  people: ['contacts', 'people in search and on keys', 'contacts'],
  loc: ['location', 'the weather where you are', 'approximate location'],
  cal: ['calendar', 'what is next today', 'calendar, read only'],
};
/** two more that are switched on in android's own settings, and are not needed by anything else */
export type More = 'used' | 'lock';
export const MORE: Record<More, [string, string, string]> = {
  used: ['screen time', 'how long the phone has been on today, as one of the dock\'s faces', 'usage access'],
  lock: ['double tap to lock', 'two taps on an empty part of the home turn the screen off', 'an accessibility service'],
};

export type Choices = {
  dark: boolean;
  colour: number; // which of colours()
  icons: 'line' | 'plain'; // dotted (each app's logo as a line of dots), or one colour
  layout: number; // which of LAYOUTS
  tray: string[]; // package names
} & Record<Allow, boolean>;

/** where it starts: dark, the second colour (the wallpaper's own when there is one, else orange), dotted icons, two widgets, nothing allowed */
export const emptyChoices = (_wall: boolean): Choices => ({ dark: true, colour: 1, icons: 'line', layout: 0, tray: [], msg: false, loc: false, cal: false, people: false });

/** one tap on a key moves its choice on by one, round again after the last */
export const turn = (c: Choices, k: 'dark' | 'colour' | 'icons' | 'layout', wall: boolean): Choices =>
  k === 'dark' ? { ...c, dark: !c.dark } : k === 'icons' ? { ...c, icons: c.icons === 'plain' ? 'line' : 'plain' } : k === 'colour' ? { ...c, colour: (c.colour + 1) % colours(wall).length } : { ...c, layout: (c.layout + 1) % LAYOUTS.length };

/** what the line under the keys says for a choice: its name, and what it is set to */
export function said(c: Choices, k: 'dark' | 'colour' | 'icons' | 'layout', wall: boolean): [string, string] {
  const col = colours(wall)[c.colour];
  return k === 'dark' ? ['dark or light', c.dark ? 'dark' : 'light'] : k === 'colour' ? ['colour', col.name === 'white' && !c.dark ? 'black' : col.name] : k === 'icons' ? ['icons', c.icons === 'line' ? 'dotted' : 'one colour'] : ['on the home', LAYOUTS[c.layout][1]];
}

export const TRAY_SIZE = 4;
/** apps worth putting on the home to begin with, if they are installed */
const LIKELY = ['com.whatsapp', 'com.android.chrome', 'com.google.android.gm', 'com.google.android.apps.maps', 'com.spotify.music', 'com.google.android.youtube'];
export const suggestTray = (installed: string[]): string[] => LIKELY.filter(p => installed.includes(p)).slice(0, TRAY_SIZE);
