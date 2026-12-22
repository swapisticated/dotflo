// the live pill in the dock: a 26 by 7 dot display for whatever is live, most pressing first.
// pure functions: what is live in, dots and words out. ported from design/instruments.html; the reasons for the
// layout (what it is on the left, the value on the right) are in docs/live-pill-research.md.
import { centre, frame, lead, pic, put, strip, strip3, type Col, type Frame, type Pic } from './dots';
import type { Live } from './native';
import type { MsgStyle, PillOpt, PillShow } from './store';

export const PC = 26; // columns of the pill
export const PW = 62; // columns while it is as wide as the dock, for a message

export type Kind = 'otp' | 'call' | 'ticker' | 'low' | 'nav' | 'live' | 'timer' | 'alarm' | 'clock' | 'progress' | 'torch' | 'charge' | 'music';
/** a message that just came: who, what, and when it started to show */
export type Tick = { from: string; text: string; t0: number };

export type PillIn = {
  now: number;
  otp: { code: string; from: string; until: number } | null;
  tick: Tick | null; // shown once, then the pill goes back
  msg: { from: string; text: string } | null; // the newest unread message, for the open panel
  unread: number;
  low: number; // when the battery ran low, 0 otherwise. said once for a few seconds
  level: number;
  charging: boolean;
  timerEnd: number;
  alarm: number; // when the next alarm rings, 0 for none
  torch: boolean;
  song: { title: string; artist: string; playing: boolean; frac: number } | null;
  lives: Live[]; // what other apps are doing, from their ongoing notifications
  eq: number[]; // 26 bar heights, 1 to 7, for the music
};
export type Item = { kind: Kind; live?: Live };

// which switch in the options keeps which thing out of the pill
const GROUP: Record<Kind, PillShow> = {
  otp: 'codes', call: 'calls', ticker: 'messages', low: 'battery', nav: 'apps', live: 'apps', clock: 'apps', progress: 'apps',
  timer: 'timer', alarm: 'alarm', torch: 'torch', charge: 'battery', music: 'music',
};
export const LOW_MS = 4500; // how long low battery is said
export const SOON_MS = 15 * 60000; // an alarm shows when it is this close
const LIVE_KIND: Record<Live['kind'], Kind> = { call: 'call', nav: 'nav', progress: 'progress', clock: 'clock', live: 'live' };

const timerNote = (i: PillIn) => i.lives.find(l => l.kind === 'clock' && l.down && l.base > i.now);
/** when the timer ends. the clock app's notice knows best (it follows a minute added there); else our own count */
export const timerEnds = (x: Item, i: PillIn) => (x.live && x.live.base > i.now ? x.live.base : i.timerEnd);

/** what is live, most pressing first. the options can keep any of them out */
export function kinds(i: PillIn, opt: PillOpt): Item[] {
  // a clock that counts down is the clock app's own notice of a running timer. it is the same timer as ours, so the
  // two are one thing in the pill (they used to stand there twice), and that one has the notice's buttons: pause,
  // a minute more, stop. a timer started in the clock app itself shows the same way
  const down = timerNote(i);
  const of = (k: Live['kind']) => i.lives.filter(l => l.kind === k && l !== down).map(l => ({ kind: LIVE_KIND[k], live: l }));
  const all: (Item | false | null)[] = [
    i.otp && i.otp.until > i.now && { kind: 'otp' },
    ...of('call'),
    i.tick && i.now - i.tick.t0 < span(i.tick, opt.msg) && { kind: 'ticker' },
    i.low > 0 && i.now - i.low < LOW_MS && { kind: 'low' },
    ...of('nav'),
    ...of('live'),
    (i.timerEnd > i.now || !!down) && { kind: 'timer', live: down },
    i.alarm > i.now && i.alarm - i.now <= SOON_MS && { kind: 'alarm' },
    ...of('clock'),
    ...of('progress'),
    i.torch && { kind: 'torch' },
    i.charging && i.level >= 0 && { kind: 'charge' },
    !!i.song?.playing && { kind: 'music' },
  ];
  return all.filter((x): x is Item => !!x && opt.show[GROUP[x.kind]]);
}

// ---------- a message: three ways to show it ----------
//   words:  one word at a time, still and centred. a word too long for the pill slides across once. the sender comes first, in the accent
//   scroll: the whole line runs past
//   wide:   the pill grows to the width of the dock while the line runs past, so about ten letters show at once
type Page = { c: Col[]; over: number; ms: number };
const pageCache = new WeakMap<Tick, Page[]>();
const lineCache = new WeakMap<Tick, Col[]>();
const short = (text: string) => text.replace(/\s+/g, ' ').trim().split(' ').slice(0, 14).join(' ');
const line = (t: Tick) => {
  let l = lineCache.get(t);
  if (!l) {
    l = strip([[t.from + ': ', true], [short(t.text), false]]);
    lineCache.set(t, l);
  }
  return l;
};
function pages(t: Tick): Page[] {
  let p = pageCache.get(t);
  if (!p) {
    const words: [string, boolean][] = [[t.from, true], ...short(t.text).split(' ').filter(Boolean).map(w => [w, false] as [string, boolean])];
    p = words.map(([w, hot]) => {
      const c = strip([[w, hot]]);
      const over = Math.max(0, c.length - PC);
      return { c, over, ms: (hot ? 620 : 300) + w.length * 50 + over * 60 };
    });
    pageCache.set(t, p);
  }
  return p;
}
/** how long a message takes to show, in ms */
export const span = (t: Tick, mode: MsgStyle) =>
  mode === 'words' ? pages(t).reduce((a, p) => a + p.ms, 0) : (line(t).length + (mode === 'wide' ? PW : PC)) * (mode === 'wide' ? 70 : 85);
/** the message at this moment. loop: start again when it is through (for the open panel) */
export function tickFrame(t: Tick, now: number, mode: MsgStyle, W: number, loop = false): Frame {
  const f = frame();
  const e = Math.max(0, now - t.t0);
  if (mode === 'words') {
    const pg = pages(t);
    const total = span(t, mode);
    let lt = loop ? e % total : Math.min(e, total - 1);
    let n = 0;
    while (n < pg.length - 1 && lt >= pg[n].ms) {
      lt -= pg[n++].ms;
    }
    const p = pg[n];
    const sh = p.over ? Math.max(0, Math.min(p.over, Math.round(((lt - 220) / (p.ms - 440)) * p.over))) : 0;
    return put(p.c, p.over ? -sh : (PC - p.c.length) >> 1, f, PC);
  }
  const c = line(t);
  const st = Math.floor(e / (mode === 'wide' ? 70 : 85)) % (c.length + W + 1);
  return put(c, W - st, f, W);
}

// ---------- small helpers ----------
const two = (n: number) => String(n).padStart(2, '0');
const mins = (ms: number) => Math.max(0, Math.ceil(ms / 60000));
const clock = (s: number) => (s >= 3600 ? Math.floor(s / 3600) + ':' + two(Math.floor(s / 60) % 60) : Math.floor(s / 60) + ':' + two(s % 60));
/** seconds a call or a recording has run, or until its clock ends */
const ran = (l: Live, now: number) => Math.max(0, Math.floor((l.down ? l.base - now : now - l.base) / 1000));
/** as much of a short text as fits beside a picture: small digits when it is only digits, otherwise cut */
function fit(text: string, max: number): Col[] {
  const t = text.trim().toUpperCase();
  if (/^[\d/]+$/.test(t) && strip([[t, false]]).length > max) {
    return strip3(t).slice(0, max);
  }
  let s = t;
  while (s.length > 1 && strip([[s, false]]).length > max) {
    s = s.slice(0, -1).trimEnd();
  }
  return strip([[s, false]]);
}
const withPic = (name: Pic, value: Col[]) => [...pic(name), [0, false] as Col, [0, false] as Col, ...value];
const VAL = PC - 7; // columns left for the value beside a picture

/** a battery: its outline, what is in it, the number. fill: 'on' while charging (the next cell runs in the accent), 'hot' when low */
function battery(level: number, now: number, low: boolean): Frame {
  const f = frame();
  const n = Math.max(low ? 1 : 0, Math.min(10, Math.round(level / 10)));
  const run = n + 1; // the next cell, in the accent. it used to run along the battery, which meant a redraw three times a second for as long as the phone charged
  for (let c = 0; c < 12; c++) {
    f.on.add(c);
    f.on.add(6 * PC + c);
  }
  for (let j = 1; j < 6; j++) {
    f.on.add(j * PC);
    f.on.add(j * PC + 11);
  }
  for (let j = 2; j < 5; j++) {
    f.on.add(j * PC + 12);
  }
  for (let c = 1; c <= 10; c++) {
    for (let j = 1; j < 6; j++) {
      if (c <= n) {
        (low ? f.hot : f.on).add(j * PC + c);
      } else if (!low && c === run) {
        f.hot.add(j * PC + c);
      }
    }
  }
  return put(strip([[String(Math.max(0, Math.min(100, level))), false]]), 14, f, PC);
}

/** the pill with nothing live: a quiet grille. unread messages are dots in the accent */
export function calm(unread: number): Frame {
  const f = frame();
  for (let n = 0; n < Math.min(unread, 13); n++) {
    f.hot.add(n * 2);
  }
  return f;
}

/** what the pill shows for one live thing. open: the bigger display of the panel, where some things are drawn differently */
export function show(x: Item, i: PillIn, mode: MsgStyle, open: boolean): Frame {
  const l = x.live;
  switch (x.kind) {
    case 'otp':
      return centre(strip3(i.otp?.code ?? '', true), frame(), PC);
    case 'ticker':
      return i.tick ? tickFrame(i.tick, i.now, open ? 'words' : mode === 'wide' ? 'scroll' : mode, PC, open) : frame();
    case 'low':
      return battery(i.level, i.now, true);
    case 'charge':
      return battery(i.level, i.now, false);
    case 'timer': {
      const t = Math.max(0, Math.ceil((timerEnds(x, i) - i.now) / 1000));
      return centre(lead('timer', t >= 600 ? Math.ceil(t / 60) + 'M' : Math.floor(t / 60) + ':' + two(t % 60)), frame(), PC);
    }
    case 'alarm':
      return centre(lead('bell', mins(i.alarm - i.now) + 'M'), frame(), PC);
    case 'torch':
      return centre(lead('torch', 'ON'), frame(), PC);
    case 'music': {
      const f = frame();
      const p = Math.min(PC - 1, Math.floor((i.song?.frac ?? 0) * PC));
      for (let c = 0; c < PC; c++) {
        const h = Math.max(1, Math.min(7, i.eq[c] ?? 1));
        for (let j = 7 - h; j < 7; j++) {
          (c === p && j === 7 - h ? f.hot : c <= p ? f.on : f.mid).add(j * PC + c);
        }
      }
      return f;
    }
    case 'call':
      // with its clock: the phone and the time. before the clock starts (ringing, or an app that shows none) the word
      // alone, whole: beside the phone only three letters fit and it said CAL
      return l && l.base ? centre(withPic('phone', strip([[clock(ran(l, i.now)), false]])), frame(), PC) : centre(fit(l?.short || 'CALL', PC - 2), frame(), PC);
    case 'clock': {
      // a recording or a stopwatch: the dot blinks, the time counts
      const f = centre(withPic('rec', l && l.base ? strip([[clock(ran(l, i.now)), false]]) : fit(l?.short || 'ON', VAL)), frame(), PC);
      return f;
    }
    case 'nav':
      return centre(withPic('turn', fit(l?.short || l?.text || '', VAL)), frame(), PC);
    case 'progress': {
      const p = Math.max(0, Math.min(1, l?.progress ?? 0));
      const f = frame();
      if (!open) {
        return centre(lead('down', Math.round(p * 100) + '%'), f, PC);
      }
      const at = Math.round(p * 25);
      for (let c = 0; c < PC; c++) {
        for (const j of [2, 3, 4]) {
          (c < at ? f.on : c === at ? f.hot : f.mid).add(j * PC + c);
        }
      }
      return f;
    }
    case 'live': {
      // an android 16 live update (an order, a ride). small: a mark and its short text. opened: a line with a marker, as far as it has come
      const f = frame();
      const p = l ? l.progress : -1;
      if (!open || p < 0) {
        return centre(withPic('dot', fit(l?.short || l?.title || '', VAL)), f, PC);
      }
      const at = Math.round(Math.max(0, Math.min(1, p)) * 25);
      for (let c = 0; c < PC; c++) {
        (c < at ? f.on : f.mid).add(3 * PC + c);
      }
      for (const j of [2, 3, 4]) {
        f.hot.add(j * PC + at);
      }
      return f;
    }
  }
}

// ---------- the second live thing, in the small round display: 7 by 7 dots ----------
// it shows a live value where one fits (apple's rule for its smallest view: "updated information rather than just
// a logo"): a count, the minutes once they are under ten, a ring that fills. otherwise a picture
const RING16: [number, number][] = [[3, 0], [4, 0], [5, 1], [6, 2], [6, 3], [6, 4], [5, 5], [4, 6], [3, 6], [2, 6], [1, 5], [0, 4], [0, 3], [0, 2], [1, 1], [2, 0]];
const gauge = (p: number) => {
  const f = frame();
  const k = Math.min(15, Math.floor(Math.max(0, Math.min(1, p)) * 16));
  RING16.forEach(([x, y], n) => (n < k ? f.on : n === k ? f.hot : f.mid).add(y * 7 + x));
  return f;
};
const digit = (d: number, hot = false) => put(strip([[String(d), hot]]), 1, frame(), 7);
const picture = (name: Pic) => put(pic(name), 1, frame(), 7);
export function minimal(x: Item, i: PillIn): Frame {
  switch (x.kind) {
    case 'ticker':
      return i.unread > 0 && i.unread < 10 ? digit(i.unread, true) : picture('dot');
    case 'otp':
      return picture('key');
    case 'call':
      return picture('phone');
    case 'nav':
      return picture('turn');
    case 'low':
      return picture('batt');
    case 'charge':
      return picture('bolt');
    case 'torch':
      return picture('torch');
    case 'progress':
      return gauge(x.live?.progress ?? 0);
    case 'live':
      return x.live && x.live.progress >= 0 ? gauge(x.live.progress) : picture('dot');
    case 'alarm': {
      const m = mins(i.alarm - i.now);
      return m < 10 ? digit(m) : picture('bell');
    }
    case 'timer': {
      const m = mins(timerEnds(x, i) - i.now);
      return m < 10 ? digit(m) : picture('timer');
    }
    case 'clock':
      return picture('rec');
    case 'music': {
      const f = frame();
      [1, 3, 5].forEach((c, n) => {
        for (let j = 7 - Math.min(6, Math.max(1, i.eq[n * 5] ?? 1)); j < 7; j++) {
          f.on.add(j * 7 + c);
        }
      });
      return f;
    }
  }
}

// ---------- the open panel: one line of words, and keys ----------
export type KeyIcon = 'prev' | 'play' | 'pause' | 'next' | 'reply' | 'read';
/** act: what the key does. n: which of the notification's own buttons, for a thing from another app */
export type PillKey = { label: string; icon?: KeyIcon; act: 'prev' | 'toggle' | 'next' | 'reply' | 'read' | 'copy' | 'torch' | 'clock' | 'alarms' | 'action' | 'open'; n?: number; primary?: boolean };

export function label(x: Item, i: PillIn): string {
  const l = x.live;
  switch (x.kind) {
    case 'music':
      return [i.song?.title, i.song?.artist].filter(Boolean).join(' · ').toLowerCase();
    case 'timer': {
      const t = Math.max(0, Math.ceil((timerEnds(x, i) - i.now) / 1000));
      return `timer · ${Math.floor(t / 60)} min ${t % 60} s left`;
    }
    case 'ticker':
      return i.msg ? `${i.msg.from.toLowerCase()} · ${i.msg.text}` : '';
    case 'charge':
      return `charging · ${i.level}%`;
    case 'low':
      return `battery low · ${i.level}% left`;
    case 'otp':
      return i.otp ? `code from ${i.otp.from.toLowerCase()} · ${Math.max(0, Math.ceil((i.otp.until - i.now) / 1000))} s left` : '';
    case 'alarm': {
      const d = new Date(i.alarm);
      return `alarm · rings at ${two(d.getHours())}:${two(d.getMinutes())} · in ${mins(i.alarm - i.now)} min`;
    }
    case 'torch':
      return 'torch is on';
    default:
      return [l?.title, l?.text].filter(Boolean).join(' · ').toLowerCase();
  }
}

export function keys(x: Item, i: PillIn): PillKey[] {
  switch (x.kind) {
    case 'music':
      return [
        { label: 'previous', icon: 'prev', act: 'prev' },
        { label: i.song?.playing ? 'pause' : 'play', icon: i.song?.playing ? 'pause' : 'play', act: 'toggle', primary: true },
        { label: 'next', icon: 'next', act: 'next' },
      ];
    case 'timer':
      // the clock app's own buttons when its notice is there (pause, a minute more, stop), then a way into the clock
      return [...(x.live?.actions ?? []).slice(0, 3).map((a, n): PillKey => ({ label: a.toLowerCase().slice(0, 9), act: 'action', n, primary: n === 0 })), { label: 'clock', act: 'clock', primary: !x.live?.actions?.length }];
    case 'alarm':
      return [{ label: 'clock', act: 'alarms', primary: true }];
    case 'ticker':
      return [
        { label: 'reply', icon: 'reply', act: 'reply', primary: true },
        { label: 'read', icon: 'read', act: 'read' },
      ];
    case 'otp':
      return [{ label: 'copy', act: 'copy', primary: true }];
    case 'torch':
      return [{ label: 'off', act: 'torch', primary: true }];
    case 'charge':
    case 'low':
      return [];
    default:
      // a thing from another app: its notification's own buttons, at most two, then a way into the app
      return [
        ...(x.live?.actions ?? []).slice(0, 2).map((a, n): PillKey => ({ label: a.toLowerCase().slice(0, 7), act: 'action', n, primary: n === 0 })),
        { label: 'open', act: 'open' },
      ];
  }
}

/** the columns of a message as one long line, for the running ways of showing it */
export const lineOf = (t: Tick) => line(t);
/** ms per column of a running line */
export const perCol = (mode: MsgStyle) => (mode === 'wide' ? 70 : 85);

/**
 * In how many ms what the pill shows next changes, 0 for never. The pill is drawn again once, then asks again.
 * Nothing is polled: a running line and the music bars move on the ui thread, a message in words changes only
 * when the next word comes, a clock once a second, a timer once a second in its last ten minutes and once a
 * minute before that.
 */
export function wait(x: Item | undefined, i: PillIn, mode: MsgStyle, open: boolean): number {
  if (!x) {
    return 0;
  }
  const sec = 1000 - (i.now % 1000) + 5;
  switch (x.kind) {
    case 'ticker': {
      if (!i.tick) {
        return 0;
      }
      const e = i.now - i.tick.t0;
      const left = span(i.tick, mode) - e;
      if (mode !== 'words' && !open) {
        return Math.max(20, left + 20); // only its end
      }
      const pg = pages(i.tick);
      let lt = open ? e % span(i.tick, 'words') : e;
      let n = 0;
      while (n < pg.length - 1 && lt >= pg[n].ms) {
        lt -= pg[n++].ms;
      }
      return pg[n].over ? 90 : Math.max(20, pg[n].ms - lt + 5); // a word too long for the pill slides: only then is it drawn often
    }
    case 'call':
    case 'clock':
      return x.live?.base ? sec : 0;
    case 'timer': {
      const leftMs = timerEnds(x, i) - i.now;
      return leftMs > 600000 ? (leftMs % 60000) + 5 : sec;
    }
    case 'otp':
      return i.otp ? (open ? sec : Math.max(20, i.otp.until - i.now + 20)) : 0;
    case 'low':
      return Math.max(20, LOW_MS - (i.now - i.low) + 20);
    default:
      return 0;
  }
}

// ---------- a code in a message ----------
const CODE = /(?:otp|code|passcode|password|pin|verification)\D{0,40}?(\d{4,8})(?!\d)|(?<!\d)(\d{4,8})(?!\d)\D{0,40}?(?:otp|code|passcode|password|pin|verification)/i;
/** a one-time code in a message, if it reads like one: four to eight digits near the word otp, code, pin or the like */
export function findCode(text: string): string | null {
  const m = CODE.exec(text);
  return m ? (m[1] ?? m[2]) : null;
}
