import { useEffect, useState, useSyncExternalStore } from 'react';
import { AppState, DeviceEventEmitter, NativeModules, PermissionsAndroid, Platform } from 'react-native';
import type { AppInfo } from './search';
import { count, log, timed } from './perf';
import { useStore } from './store';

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
};

type NotifState = { access: boolean; messages: Msg[]; media: (Omit<Media, 'at'> & { at?: number }) | null };

type Notif = {
  getState(): Promise<NotifState>;
  reply(key: string, text: string): Promise<boolean>;
  markSeen(key: string): void;
  togglePlay(): void;
};

const none = new Proxy({}, { get: () => () => Promise.resolve(null) });
export const Sys = (NativeModules.AppListModule ?? none) as unknown as Apps;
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

let loading = false;
export async function refreshApps(): Promise<void> {
  if (loading) {
    return;
  }
  loading = true;
  try {
    appList = ((await timed('app list from android', () => Sys.getApps())) ?? []).filter(a => a && a.packageName);
    log(`${appList.length} apps`);
    listChanged();
  } catch (e) {
    console.warn('dotflo: could not read the app list', e);
  } finally {
    loading = false;
  }
}

/** an app was installed, removed or updated: swap only its entry (kvaesitso does the same) */
async function patchApp(pkg: string, kind: string) {
  const fresh = kind === 'removed' ? [] : ((await Sys.getAppsOf(pkg)) ?? []);
  appList = [...appList.filter(a => a.packageName !== pkg), ...fresh];
  [...iconMap.keys()].filter(k => k.startsWith(pkg + '|')).forEach(k => iconMap.delete(k));
  log(`app ${kind}: ${pkg}`);
  listChanged();
}

let listening = false;
export const useApps = (): AppInfo[] => {
  useSyncExternalStore(subList, () => listRev);
  useEffect(() => {
    if (!appList.length) {
      refreshApps();
    }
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
    running++;
    Sys.getIcon(a.packageName, a.updated, a.className, pack)
      .then(uri => iconMap.set(key, { u: a.updated, uri: uri ?? null }))
      .catch(() => iconMap.set(key, { u: a.updated, uri: null }))
      .finally(() => {
        running--;
        pending.delete(key);
        iconsChanged();
        pump();
      });
  }
}
function wantIcon(a: AppInfo, pack: string, urgent = true) {
  const key = a.packageName + '|' + pack;
  if (iconMap.get(key)?.u === a.updated) {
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
export const useIcon = (app: AppInfo | null | undefined, enabled: boolean): string | null | undefined => {
  const pkg = app?.packageName;
  const pack = useStore(st => st.pack);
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
const EMPTY: NotifState = { access: false, messages: [], media: null };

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
      JSON.stringify([s.access, s.messages, s.media ? [s.media.title, s.media.artist, s.media.playing] : null]);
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
  return { access: st.access, messages: st.messages, media };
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
