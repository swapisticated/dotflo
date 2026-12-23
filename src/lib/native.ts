import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, DeviceEventEmitter, NativeModules, PermissionsAndroid, Platform } from 'react-native';
import type { AppInfo } from './search';
import { count, log, timed } from './perf';
import { useStore } from './store';
import { fromSeed, okWall, type WallColors } from './theme';
import type { Ev, Wx } from './instr';
import { fetchWeather } from './weather';

type Apps = {
  getApps(): Promise<AppInfo[]>;
  getAppsOf(pkg: string): Promise<AppInfo[]>;
  getIcon(pkg: string, updated: number, cls: string, pack: string): Promise<string | null>;
  getIconPacks(): Promise<{ pkg: string; name: string }[]>;
  launchApp(pkg: string, cls: string): Promise<boolean>;
  openAppInfo(pkg: string): void;
  uninstall(pkg: string): void;
  defaultApp(kind: 'phone' | 'camera'): Promise<string | null>;
  isDefaultHome(): Promise<boolean>;
  requestDefaultHome(): void;
  getShortcuts(pkg: string): Promise<{ id: string; label: string }[]>;
  startShortcut(pkg: string, id: string): void;
  searchContacts(q: string): Promise<{ name: string; number: string }[]>;
  dial(number: string): void;
  copy(text: string): void;
  openNotificationAccessSettings(): void;
  hasNotificationAccess(): Promise<boolean>;
  torch(on: boolean): Promise<boolean>;
  startTimer(seconds: number): Promise<boolean>;
  openClock(timers: boolean): void;
  openCalendar(): void;
  // added with the instruments home. a build made before it does not have them, so each call checks first
  getWallColors?(): Promise<unknown>;
  getStatus?(): Promise<Status | null>;
  setVolume?(v: number): void;
  getEvents?(from: number, to: number): Promise<Ev[] | null>;
  getLocation?(): Promise<{ lat: number; lon: number } | null>;
  openBattery?(): void;
  pickWallpaper?(): void;
  setBackdrop?(color: string, wall: boolean): void;
  setPlainWallpaper?(color: string): void;
  forgetPlainWallpaper?(): void;
  openShade?(): void;
  lockScreen?(): Promise<boolean>;
  screenTime?(): Promise<number>; // minutes today, -1 when usage access is not given
  openUsageAccess?(): void;
  openAccessibilitySettings?(): void;
};

/** battery, the next alarm and the media volume */
export type Status = { level: number; charging: boolean; alarm: number; volume: number };

/**
 * something another app is doing right now, read from its ongoing notification: a call, a route, a download,
 * a stopwatch or recording, or an android 16 live update (an order, a ride).
 * progress: 0 to 1, or -1. base: when its clock started or ends, in ms, or 0. actions: the notification's own buttons
 */
export type Live = {
  key: string;
  pkg: string;
  kind: 'call' | 'nav' | 'progress' | 'clock' | 'live';
  title: string;
  text: string;
  short: string;
  progress: number;
  base: number;
  down: boolean;
  actions: string[];
};

export type Msg = {
  key: string;
  pkg: string;
  sender: string;
  lines: string[];
  time: number;
  canReply: boolean;
};

export type Media = {
  title: string;
  artist: string;
  playing: boolean;
  duration: number;
  position: number;
  age: number;
  speed: number;
  at: number; // when this state reached js
  art?: string; // the cover as a small file, when the player gives one
};

type NotifState = { access: boolean; messages: Msg[]; media: (Omit<Media, 'at'> & { at?: number }) | null; live?: Live[] };

type Notif = {
  getState(): Promise<NotifState>;
  reply(key: string, text: string): Promise<boolean>;
  markSeen(key: string): void;
  togglePlay(): void;
  media?(cmd: 'next' | 'prev' | 'seek', position: number): void;
  act?(key: string, i: number): Promise<boolean>;
  open?(key: string): Promise<boolean>;
};

const none = new Proxy({}, { get: () => () => Promise.resolve(null) });
export const Sys = (NativeModules.AppListModule ?? none) as unknown as Apps;
// a build with setBackdrop draws the dim and the plain colour behind the home itself, as the window's background
export const BACKDROP = !!NativeModules.AppListModule?.setBackdrop;
export const Notifs = (NativeModules.NotifModule ?? none) as unknown as Notif;

// ---------- apps and icons ----------
// ---------- the app list: read once, then patched one package at a time ----------
let appList: AppInfo[] = [];
const listSubs = new Set<() => void>();
let listRev = 0;
const listChanged = () => {
  listRev++;
  listSubs.forEach(f => f());
};
const subList = (f: () => void) => {
  listSubs.add(f);
  return () => {
    listSubs.delete(f);
  };
};

// ---------- kept between starts: the list and where each icon file is ----------
// android takes seconds to hand over the list after a cold start (every label is read). until it does, the list and
// the icons of the last run are shown, so the home and the app list are whole from the first frame. the fresh list
// then replaces them, and icons kept from the last run are asked for again in the background in case a file is gone.
const KEPT = 'dotflo.apps.v1';
const old = new Set<string>(); // icon keys that came from the last run and were not confirmed yet
let restored: Promise<void> | null = null;
const restore = () =>
  (restored ??= (async () => {
    try {
      const raw = await timed('app list kept from the last run', () => AsyncStorage.getItem(KEPT));
      const o = raw ? (JSON.parse(raw) as { apps?: AppInfo[]; icons?: [string, { u: number; uri: string | null }][] }) : null;
      if (o && Array.isArray(o.apps) && !appList.length) {
        appList = o.apps.filter(a => a && a.packageName);
        for (const [k, v] of o.icons ?? []) {
          iconMap.set(k, v);
          old.add(k);
        }
        listChanged();
        iconSubs.forEach(f => f());
      }
    } catch {
      // a broken copy is the same as none
    }
  })());
let keepT: ReturnType<typeof setTimeout> | undefined;
const keep = () => {
  clearTimeout(keepT);
  keepT = setTimeout(() => {
    AsyncStorage.setItem(KEPT, JSON.stringify({ apps: appList, icons: [...iconMap] })).catch(() => {});
  }, 2000);
};
const same = (a: AppInfo[], b: AppInfo[]) => a.length === b.length && JSON.stringify(a) === JSON.stringify(b);

let loading = false;
export async function refreshApps(): Promise<void> {
  if (loading) {
    return;
  }
  loading = true;
  try {
    const fresh = ((await timed('app list from android', () => Sys.getApps())) ?? []).filter(a => a && a.packageName);
    log(`${fresh.length} apps`);
    // nothing installed, removed or updated since the last run: no redraw
    if (!same(fresh, appList)) {
      appList = fresh;
      listChanged();
    }
    keep();
  } catch (e) {
    console.warn('dotflo: could not read the app list', e);
  } finally {
    loading = false;
  }
}

/** an app was installed, removed or updated: swap only its entry (kvaesitso does the same) */
async function patchApp(pkg: string, kind: string) {
  const fresh = kind === 'removed' ? [] : ((await Sys.getAppsOf(pkg)) ?? []);
  // most of these are about packages with nothing in the list (a system part updating itself), or leave the app as
  // it was. those change nothing on screen, so nobody is told: telling cost a third of a second of redrawing each time,
  // and they come in bursts of eight
  if (same(fresh, appList.filter(a => a.packageName === pkg))) {
    return;
  }
  appList = [...appList.filter(a => a.packageName !== pkg), ...fresh];
  [...iconMap.keys()].filter(k => k.startsWith(pkg + '|')).forEach(k => iconMap.delete(k));
  log(`app ${kind}: ${pkg}`);
  listChanged();
  keep();
}

let listening = false;
export const useApps = (): AppInfo[] => {
  useSyncExternalStore(subList, () => listRev);
  useEffect(() => {
    // the last run's list first, then android's own
    restore().then(refreshApps);
    if (!listening) {
      listening = true;
      DeviceEventEmitter.addListener('packageChanged', (e: { pkg: string; kind: string }) => {
        count('packageChanged');
        patchApp(e.pkg, e.kind).catch(err => console.warn('dotflo: app update', err));
      });
    }
  }, []);
  return appList;
};

// ---------- icons: only for the plain icon style, only when an app is on screen, four at a time ----------
// the dot icons are drawn from the app's name and need no file. kvaesitso also loads an icon only when it is shown.
const iconMap = new Map<string, { u: number; uri: string | null }>(); // by package and icon pack, with the app's update time
const iconSubs = new Set<() => void>();
const subIcons = (f: () => void) => {
  iconSubs.add(f);
  return () => {
    iconSubs.delete(f);
  };
};
const queue: [AppInfo, string][] = []; // app, icon pack
const pending = new Set<string>();
let running = 0;
let notify: ReturnType<typeof setTimeout> | undefined;
const iconsChanged = () => {
  if (!notify) {
    notify = setTimeout(() => {
      notify = undefined;
      iconSubs.forEach(f => f());
    }, 50);
  }
};
function pump() {
  while (running < 4 && queue.length) {
    const [a, pack] = queue.shift()!;
    const key = a.packageName + '|' + pack;
    let dirty = false; // the file is another one than the list already shows
    running++;
    Sys.getIcon(a.packageName, a.updated, a.className, pack)
      .then(uri => (iconMap.get(key)?.uri === (uri ?? null) && iconMap.get(key)?.u === a.updated ? null : (iconMap.set(key, { u: a.updated, uri: uri ?? null }), (dirty = true))))
      .catch(() => (iconMap.set(key, { u: a.updated, uri: null }), (dirty = true)))
      .finally(() => {
        running--;
        pending.delete(key);
        old.delete(key);
        if (!dirty) {
          return pump();
        }
        keep();
        iconsChanged();
        pump();
      });
  }
}
function wantIcon(a: AppInfo, pack: string, urgent = true) {
  const key = a.packageName + '|' + pack;
  if (iconMap.get(key)?.u === a.updated && !old.has(key)) {
    return;
  }
  if (pending.has(key)) {
    // already waiting: an app that came on screen jumps the queue
    const i = urgent ? queue.findIndex(([q, p]) => q.packageName === a.packageName && p === pack) : -1;
    if (i > 0) {
      queue.unshift(...queue.splice(i, 1));
    }
    return;
  }
  pending.add(key);
  urgent ? queue.unshift([a, pack]) : queue.push([a, pack]);
  pump();
}

/** load every app's icon in the background, so scrolling finds them ready. apps on screen still go first */
export function preloadIcons(apps: AppInfo[], pack: string) {
  apps.forEach(a => wantIcon(a, pack, false));
}

/**
 * The app's one-colour icon file. undefined while it is not known yet, null when the app has none.
 * A component redraws only when its own icon arrives.
 */
/** asked for in place of an icon pack: the dotted icons the launcher makes from each app's own logo */
export const DOTTED = '@dots';
export const useIcon = (app: AppInfo | null | undefined, enabled: boolean, dotted = false): string | null | undefined => {
  const pkg = app?.packageName;
  const chosen = useStore(st => st.pack);
  const pack = dotted ? DOTTED : chosen;
  const uri = useSyncExternalStore(subIcons, () => (pkg ? iconMap.get(pkg + '|' + pack)?.uri : undefined));
  useEffect(() => {
    if (enabled && app) {
      wantIcon(app, pack);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, pkg, app?.updated, pack]);
  return enabled ? uri : null;
};

// ---------- notification access: messages and music ----------
const EMPTY: NotifState = { access: false, messages: [], media: null, live: [] };

export function useNotif() {
  const [st, setSt] = useState<NotifState>(EMPTY);
  const [at, setAt] = useState(Date.now());
  useEffect(() => {
    // a playing app can report its state many times a second (23 times in 5 s from yt music). take the latest
    // every 300 ms, and redraw only when the messages, the access or the song shown on screen changed
    let latest: NotifState = EMPTY;
    let lastShown = '';
    let t: ReturnType<typeof setTimeout> | undefined;
    const shown = (s: NotifState) =>
      JSON.stringify([s.access, s.messages, s.media ? [s.media.title, s.media.artist, s.media.playing] : null, (s.live ?? []).map(l => [l.key, l.title, l.text, l.short, Math.round(l.progress * 50), l.base, l.actions])]);
    const take = (s: NotifState) => {
      latest = s ?? EMPTY;
      if (!t) {
        t = setTimeout(() => {
          t = undefined;
          const now = shown(latest);
          if (now !== lastShown) {
            lastShown = now;
            setSt(latest);
            setAt(Date.now());
          }
        }, 300);
      }
    };
    const pull = async () => {
      const [state, access] = await Promise.all([Notifs.getState(), Sys.hasNotificationAccess()]);
      take({ ...(state ?? EMPTY), access: !!access && !!state?.access });
    };
    pull().catch(e => console.warn('dotflo: notifications', e));
    const e = DeviceEventEmitter.addListener('notifState', (s: NotifState) => (count('notifState'), take(s)));
    const a = AppState.addEventListener('change', s => s === 'active' && pull());
    return () => {
      clearTimeout(t);
      e.remove();
      a.remove();
    };
  }, []);
  const media: Media | null = st.media ? { ...st.media, at } : null;
  return { access: st.access, messages: st.messages, media, live: st.live ?? [] };
}

// ---------- battery, the next alarm, the volume ----------
const NO_STATUS: Status = { level: -1, charging: false, alarm: 0, volume: -1 };
export function useStatus(): Status {
  const [st, setSt] = useState<Status>(NO_STATUS);
  useEffect(() => {
    const take = (v: Status | null | undefined) => v && setSt(o => (o.level === v.level && o.charging === v.charging && o.alarm === v.alarm && o.volume === v.volume ? o : v));
    const pull = () => Sys.getStatus?.().then(take).catch(() => {});
    pull();
    const e = DeviceEventEmitter.addListener('status', (v: Status) => (count('status'), take(v)));
    const a = AppState.addEventListener('change', s => s === 'active' && pull());
    return () => {
      e.remove();
      a.remove();
    };
  }, []);
  return st;
}

// ---------- the wallpaper's colours ----------
/** kept: a colour to make the tones from in place of the picture's own. used while the launcher has made the phone's wallpaper plain: that plain colour would otherwise be the picture's main colour, and the tones would go grey */
export function useWall(kept = ''): WallColors | null {
  const [w, setW] = useState<WallColors | null>(null);
  const k = useRef(kept);
  const again = useRef(() => {});
  useEffect(() => {
    k.current = kept;
    again.current();
  }, [kept]);
  useEffect(() => {
    // android's own colour sets (its material colours) reached the app stale after a wallpaper change, and on some phones
    // follow the lock screen's picture. so when android gives the picture's main colour (`seed`), the tones are made here
    const pull = () =>
      Sys.getWallColors?.()
        .then(v => {
          const seed = k.current || (v as { seed?: unknown } | null)?.seed;
          return okWall(v) && typeof seed === 'string' ? { ...v, ...fromSeed(seed), seed } : v;
        })
        .then(v => setW(o => (okWall(v) ? (JSON.stringify(o) === JSON.stringify(v) ? o : v) : null)))
        .catch(() => {});
    pull();
    again.current = pull;
    const e = DeviceEventEmitter.addListener('wallChanged', () => pull());
    const a = AppState.addEventListener('change', st => st === 'active' && pull());
    return () => {
      e.remove();
      a.remove();
    };
  }, []);
  return w;
}

// ---------- the calendar: read only, from the first of this month to a week ahead ----------
export async function askCalendar(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return false;
  }
  const r = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_CALENDAR);
  return r === PermissionsAndroid.RESULTS.GRANTED;
}

/** events are read again when the app comes to the front and when `stamp` changes (the home passes a ten-minute count) */
export function useEvents(enabled: boolean, stamp: number): { events: Ev[]; ok: boolean } {
  const [st, setSt] = useState<{ events: Ev[]; ok: boolean }>({ events: [], ok: false });
  useEffect(() => {
    if (!enabled) {
      setSt(o => (o.ok || o.events.length ? { events: [], ok: false } : o));
      return;
    }
    let live = true;
    const pull = async () => {
      const ok = Platform.OS === 'android' && (await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_CALENDAR));
      const now = new Date();
      const from = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      const list = ok ? ((await Sys.getEvents?.(from, now.getTime() + 8 * 86400000)) ?? []) : [];
      const events = list.filter(e => e && typeof e.t === 'number' && typeof e.name === 'string').sort((a, b) => a.t - b.t);
      if (live) {
        setSt(o => (o.ok === ok && JSON.stringify(o.events) === JSON.stringify(events) ? o : { events, ok }));
      }
    };
    pull().catch(e => console.warn('dotflo: calendar', e));
    const a = AppState.addEventListener('change', s => s === 'active' && pull().catch(() => {}));
    return () => {
      live = false;
      a.remove();
    };
  }, [enabled, stamp]);
  return st;
}

// ---------- weather: only with the location switch on. the place is rounded before it leaves the phone ----------
let wxCache: { at: number; wx: Wx | null } = { at: 0, wx: null };
export function useWeather(enabled: boolean, stamp: number): Wx | null {
  const [wx, setWx] = useState<Wx | null>(enabled ? wxCache.wx : null);
  useEffect(() => {
    if (!enabled) {
      setWx(null);
      return;
    }
    let live = true;
    const pull = async () => {
      if (Date.now() - wxCache.at < 30 * 60000) {
        return live && setWx(wxCache.wx);
      }
      const ok = Platform.OS === 'android' && (await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION));
      const at = ok ? await Sys.getLocation?.() : null;
      if (!at) {
        return;
      }
      const fresh = await fetchWeather(at.lat, at.lon);
      if (fresh) {
        wxCache = { at: Date.now(), wx: fresh };
      }
      if (live) {
        setWx(fresh ?? wxCache.wx);
      }
    };
    pull().catch(e => console.warn('dotflo: weather', e));
    const a = AppState.addEventListener('change', s => s === 'active' && pull().catch(() => {}));
    return () => {
      live = false;
      a.remove();
    };
  }, [enabled, stamp]);
  return wx;
}

/** where the song is now, 0..1 */
export function progress(m: Media | null, now: number): number {
  if (!m || m.duration <= 0) {
    return 0;
  }
  const p = m.position + (m.playing ? (m.age + (now - m.at)) * m.speed : m.age * 0);
  return Math.max(0, Math.min(1, p / m.duration));
}

export async function askContacts(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return false;
  }
  const r = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_CONTACTS);
  return r === PermissionsAndroid.RESULTS.GRANTED;
}

/** what android really gives right now, whatever is switched on in the launcher: a permission can be taken away in android's settings at any time */
export const hasCalendar = () => PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_CALENDAR);
export const hasLocation = () => PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION);
export async function hasContacts(): Promise<boolean> {
  return PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_CONTACTS);
}

export async function askLocation(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return false;
  }
  const r = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION);
  return r === PermissionsAndroid.RESULTS.GRANTED;
}

/** the icon packs installed on the phone */
export function useIconPacks(): { pkg: string; name: string }[] {
  const [packs, setPacks] = useState<{ pkg: string; name: string }[]>([]);
  useEffect(() => {
    Sys.getIconPacks()
      .then(p => setPacks(p ?? []))
      .catch(() => setPacks([]));
  }, []);
  return packs;
}
