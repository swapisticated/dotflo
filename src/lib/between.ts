// what the display at the head of the app list says.
// the owner's idea (2026-12-22): that place should say something each time: what needs attention, a number about the
// day, a line of words. it is shown as the list's own two-line headline (Drawer.tsx). for one day it was drawn as a
// display of coloured squares after two desk timers; the owner threw that out. `tone` and `bar` are left from it and
// nothing reads them now.
// pure functions.

import { mmss, type Data } from './instr';

/** tone: go = running or fine (green), hot = needs you (red), calm = nothing pressing (grey) */
/**
 * name and small are the two lines of the headline. num, when there is one, is drawn in dots at the right with unit
 * in a small tag beside it. tag, big, sub, tone and bar are from the display that was thrown out; only tests read them
 */
export type Between = { tag: string; big: string; sub: string; tone: 'go' | 'hot' | 'calm'; small: string; bar?: number; name: string; num?: string; unit?: string };

/** three short words each, for when nothing needs attention and the user has written none of their own */
export const LINES: [string, string, string][] = [
  ['LESS', 'BUT', 'BETTER'],
  ['SLOW', 'IS', 'SMOOTH'],
  ['ONE', 'THING', 'NOW'],
  ['MAKE', 'IT', 'WORK'],
  ['NEXT', 'DO THE', 'NEXT'],
];

const dayOfYear = (d: Date) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86400000);
const daysInYear = (y: number) => ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365);
/** fit for the display: its letters only, and no longer than n */
export const fit = (s: string, n: number) => s.toUpperCase().replace(/[^A-Z0-9:.%+\-/ ]/g, '').trim().slice(0, n).trim();
const two = (n: number) => String(n).padStart(2, '0');


/**
 * what to say this time. anything that needs attention always comes first, most pressing first. otherwise the turn
 * `n` (it goes up by one each time the list is opened) walks through numbers about today and lines of words.
 */
export function between(d: Data, n: number, apps: number, mostUsed: string): Between {
  const now = d.now.getTime();
  // ---- needs attention ----
  if (d.timerEnd > now) {
    return { tag: 'TIMER', big: mmss(d.timerEnd - now), sub: 'LEFT', tone: 'go', small: 'on the timer', name: 'Timer', num: mmss(d.timerEnd - now), unit: 'left' };
  }
  const next = d.cal ? d.events.find(e => !e.allDay && e.t > now && e.t - now <= 60 * 60000) : undefined;
  if (next) {
    const at = new Date(next.t);
    const min = Math.max(1, Math.round((next.t - now) / 60000));
    return { tag: 'NEXT', big: `${min} MIN`, sub: `${two(at.getHours())}:${two(at.getMinutes())}`, tone: 'hot', small: next.name.toLowerCase(), bar: 1 - min / 60, name: 'Next', num: String(min), unit: 'min' };
  }
  if (d.access && d.unread > 0) {
    return { tag: 'NEW', big: String(d.unread), sub: d.unread === 1 ? 'MSG' : 'MSGS', tone: 'hot', small: d.sender ? `the last one from ${d.sender.toLowerCase()}` : 'not read yet', name: 'Messages', num: String(d.unread), unit: 'new' };
  }
  if (d.level >= 0 && d.level <= 20 && !d.charging) {
    return { tag: 'LOW', big: `${d.level}%`, sub: 'LEFT', tone: 'hot', small: 'it is low', bar: d.level / 100, name: 'Battery', num: String(d.level), unit: '%' };
  }
  // ---- nothing pressing: a number about today, or a line ----
  const y = d.now.getFullYear();
  const day = dayOfYear(d.now);
  const all = daysInYear(y);
  const own = d.words.trim().split(/\s+/).filter(Boolean);
  const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase();
  const line = (k: number): Between => ({ tag: LINES[k % LINES.length][0], big: LINES[k % LINES.length][1], sub: LINES[k % LINES.length][2], tone: 'calm', small: '', name: cap(LINES[k % LINES.length].join(' ')) });
  const turns: Between[] = [
    { tag: 'DAY', big: String(day), sub: `OF ${all}`, tone: 'calm', small: `${all - day} left in ${y}`, bar: day / all, name: 'Day', num: String(day), unit: `of ${all}` },
    own.length ? { tag: 'YOU', big: fit(own[0], 6), sub: fit(own[1] ?? '', 6), tone: 'calm', small: '', name: cap(d.words.trim()) } : line(n),
    { tag: 'APPS', big: String(apps), sub: 'HERE', tone: 'calm', small: mostUsed ? `you open ${mostUsed} most` : 'on this phone', name: 'Apps', num: String(apps), unit: 'apps' },
    ...(d.level >= 0 ? [{ tag: 'BATT', big: `${d.level}%`, sub: d.charging ? 'CHARGE' : 'LEFT', tone: d.charging ? ('go' as const) : ('calm' as const), small: d.charging ? 'charging' : 'on battery', bar: d.level / 100, name: 'Battery', num: String(d.level), unit: '%' }] : []),
    ...(d.weather ? [{ tag: 'NOW', big: `${Math.round(d.weather.temp)}`, sub: fit(d.weather.text.split(' ').pop() ?? '', 6), tone: 'calm' as const, small: `${d.weather.text.toLowerCase()}, ${Math.round(d.weather.lo)} to ${Math.round(d.weather.hi)}`, name: 'Now', num: String(Math.round(d.weather.temp)), unit: '°' }] : []),
    line(n + 2),
  ];
  return turns[n % turns.length];
}
