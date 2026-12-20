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
    head: ['Hello.', 'this is dotflo'],
    body: 'A quiet home screen. One display, a few apps, one search.',
    cta: 'start',
  },
  {
    id: 'home',
    face: 'day',
    head: ['Make it home', 'step 1 of 3'],
    body: 'Android will ask which launcher to use. Pick dotflo, then Always.',
    why: ['dotflo opens when you press home', 'your old home screen stays'],
    cta: 'set as default',
  },
  {
    id: 'notif',
    face: 'message',
    head: ['Messages', 'and music'],
    body: 'dotflo needs notification access to show who wrote and what is playing. Nothing leaves your phone.',
    why: ['sender and last message, reply from home, the song, play and pause', 'time, weather, day, month and tasks still work'],
    cta: 'allow',
    skip: 'not now',
  },
  {
    id: 'contacts',
    face: 'people',
    head: ['People', 'in search'],
    body: 'Type "ma" and call maya without opening anything. Names are read only while you search and never kept.',
    why: ['people next to apps in search', 'search finds apps and sums only'],
    cta: 'allow',
    skip: 'not now',
  },
  {
    id: 'loc',
    face: 'weather',
    head: ['Weather', 'where you are'],
    body: 'The weather face needs your approximate location, within a few kilometres, and only while dotflo is open.',
    why: ['temperature and sky for your place', 'the weather face stays out of the way'],
    cta: 'allow',
    skip: 'not now',
  },
  {
    id: 'accent',
    face: 'time',
    head: ['The accent', 'step 3 of 3'],
    body: 'The one small mark that says "now": the minute, today, an unread message. It is never used for decoration.',
    cta: 'continue',
  },
  {
    id: 'display',
    face: 'cycle',
    head: ['The display', 'step 3 of 3'],
    body: '',
    cta: 'continue',
  },
  {
    id: 'apps',
    face: null,
    head: ['Pick four apps', 'for the tray'],
    body: 'The dock keeps phone and camera. Hold any app on home to change it.',
    cta: 'continue',
  },
  {
    id: 'done',
    face: 'time',
    head: ['All set', 'dotflo is home'],
    body: '',
    cta: 'go home',
  },
];

export type Choices = {
  home: boolean | null;
  notif: boolean | null;
  contacts: boolean | null;
  loc: boolean | null;
  acc: string;
  auto: boolean;
  tray: string[]; // package names
};

export const emptyChoices = (): Choices => ({ home: null, notif: null, contacts: null, loc: null, acc: ACCENTS[0], auto: true, tray: [] });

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

export type RecapRow = { label: string; value: string; off?: boolean };

export const recap = (c: Choices, appName: (pkg: string) => string): RecapRow[] => {
  const perm = (v: boolean | null) => (v === true ? { value: 'on' } : { value: 'off, allow in settings', off: true });
  return [
    { label: 'home app', ...(c.home ? { value: 'dotflo' } : { value: 'not set', off: true }) },
    { label: 'messages and music', ...perm(c.notif) },
    { label: 'people in search', ...perm(c.contacts) },
    { label: 'weather', ...perm(c.loc) },
    { label: 'accent', value: `${ACCENTS.indexOf(c.acc) + 1} of ${ACCENTS.length}` },
    { label: 'display', value: c.auto ? 'changes by itself' : 'stays where you leave it' },
    { label: 'tray', value: c.tray.map(appName).join(' · ') || 'empty' },
  ];
};
