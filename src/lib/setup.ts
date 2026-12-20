// the first-run journey: what each step says and shows, and what the recap reports.
// the screen (src/ui/Onboarding.tsx) only draws this and calls android.
import type { FaceName } from './faces';
import { ACCENTS } from './theme';

export type StepId = 'hello' | 'home' | 'notif' | 'contacts' | 'loc' | 'accent' | 'display' | 'apps' | 'done';
export type SetupFace = FaceName | 'people' | 'cycle' | null;

export type Step = {
  id: StepId;
  face: SetupFace;
  head: [string, string];
  body: string;
  /** what you get, and what you lose, for a permission step */
  why?: [string, string];
  cta: string;
  skip?: string;
};

export const STEPS: Step[] = [
  {
    id: 'hello',
    face: 'time',
    head: ['Hello.', "let's set up dotflo"],
    body: 'One calm display, four apps and a search, instead of a wall of icons. It takes about a minute.',
    cta: "let's go",
  },
  {
    id: 'home',
    face: 'day',
    head: ['Make it home', 'so it opens on home'],
    body: 'Android will ask which home app to use. Choose dotflo, then tap Always.',
    why: ['dotflo opens whenever you press home', 'your old home screen stays as it was'],
    cta: 'make dotflo home',
  },
  {
    id: 'notif',
    face: 'message',
    head: ['Messages', 'and music'],
    body: 'See who just wrote and what is playing, and reply without opening the app. This needs notification access. It never leaves your phone.',
    why: ['the sender and last message, reply from home, the song, play and pause', 'time, weather, day, month and tasks still work'],
    cta: 'allow access',
    skip: 'not now',
  },
  {
    id: 'contacts',
    face: 'people',
    head: ['People', 'in search'],
    body: 'Type "ma" and call maya in two taps. dotflo reads names only while you search and keeps nothing.',
    why: ['people next to apps in search', 'search finds apps and sums only'],
    cta: 'allow contacts',
    skip: 'not now',
  },
  {
    id: 'loc',
    face: 'weather',
    head: ['Weather', 'where you are'],
    body: 'The weather face needs your rough location, a few kilometres wide, and only while dotflo is open.',
    why: ['the temperature and sky for your place', 'the weather face stays out of the way'],
    cta: 'allow location',
    skip: 'not now',
  },
  {
    id: 'accent',
    face: 'time',
    head: ['Your look', 'colour and icons'],
    body: 'The accent marks what is happening now: the current minute, today, an unread message. Dot matrix draws every app in dots, like the display.',
    cta: 'continue',
  },
  {
    id: 'display',
    face: 'cycle',
    head: ['The display', 'what the dots show'],
    body: '',
    cta: 'continue',
  },
  {
    id: 'apps',
    face: null,
    head: ['Pick four apps', 'for the tray'],
    body: 'The four you open most. Hold one on home later to swap it.',
    cta: 'continue',
  },
  {
    id: 'done',
    face: null,
    head: ['All set', 'tap a row to change it'],
    body: '',
    cta: 'open dotflo',
  },
];

export const stepIndex = (id: StepId): number => STEPS.findIndex(s => s.id === id);

export type Choices = {
  home: boolean | null;
  notif: boolean | null;
  contacts: boolean | null;
  loc: boolean | null;
  acc: string;
  auto: boolean;
  icons: 'dots' | 'plain';
  tray: string[]; // package names
};

export const emptyChoices = (): Choices => ({ home: null, notif: null, contacts: null, loc: null, acc: ACCENTS[0], auto: true, icons: 'plain', tray: [] });

export const TRAY_SIZE = 4;

/** the label of the main button; the tray step counts what is missing */
export const ctaFor = (s: Step, c: Choices): string =>
  s.id === 'apps' && c.tray.length < TRAY_SIZE ? `pick ${TRAY_SIZE - c.tray.length} more` : s.cta;

export const canContinue = (s: Step, c: Choices): boolean => s.id !== 'apps' || c.tray.length === TRAY_SIZE;

/** toggle an app in the tray choice: at most four */
export const toggleTray = (tray: string[], pkg: string): string[] =>
  tray.includes(pkg) ? tray.filter(x => x !== pkg) : tray.length < TRAY_SIZE ? [...tray, pkg] : tray;

/** which faces the display step cycles through, and how */
export const cycleFaces = (auto: boolean, notif: boolean | null): FaceName[] =>
  !auto ? ['time'] : notif === true ? ['message', 'music', 'time'] : ['time', 'day', 'month'];

/** apps worth suggesting for the tray, if they are installed */
const LIKELY = ['com.whatsapp', 'com.android.chrome', 'com.google.android.gm', 'com.google.android.apps.maps', 'com.spotify.music', 'com.google.android.youtube'];
export const suggestTray = (installed: string[]): string[] => LIKELY.filter(p => installed.includes(p)).slice(0, TRAY_SIZE);

export type RecapRow = { label: string; value: string; off?: boolean; step: StepId };

export const recap = (c: Choices, appName: (pkg: string) => string): RecapRow[] => {
  const perm = (v: boolean | null) => (v === true ? { value: 'on' } : { value: 'off', off: true });
  return [
    { label: 'home app', step: 'home', ...(c.home ? { value: 'dotflo' } : { value: 'not set', off: true }) },
    { label: 'messages and music', step: 'notif', ...perm(c.notif) },
    { label: 'people in search', step: 'contacts', ...perm(c.contacts) },
    { label: 'weather', step: 'loc', ...perm(c.loc) },
    { label: 'accent', step: 'accent', value: `${ACCENTS.indexOf(c.acc) + 1} of ${ACCENTS.length}` },
    { label: 'app icons', step: 'accent', value: c.icons === 'dots' ? 'dot matrix' : 'plain' },
    { label: 'display', step: 'display', value: c.auto ? 'changes by itself' : 'stays put' },
    { label: 'tray', step: 'apps', value: c.tray.map(appName).join(' · ') || 'empty' },
  ];
};
