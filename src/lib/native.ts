import { useEffect, useState, useSyncExternalStore } from 'react';
import { AppState, DeviceEventEmitter, NativeModules, PermissionsAndroid, Platform } from 'react-native';
import type { AppInfo } from './search';
import { count, log, timed } from './perf';

type Apps = {
  getApps(): Promise<AppInfo[]>;
  getIcon(pkg: string, updated: number): Promise<string | null>;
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
let appList: AppInfo[] = [];
const iconMap = new Map<string, { u: number; uri: string | null }>(); // by package, with the app's update time
const subs = new Set<() => void>();
let rev = 0;
const bump = () => {
  rev++;
  subs.forEach(f => f());
};
const sub = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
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
    const ic0 = Date.now();
    bump();
    // icons come after the list, a few at a time, so the list never waits for them. only new or
    // updated apps are fetched, and the screen redraws every 32 icons, not every 8: each redraw
    // re-renders every icon on screen
    const todo = appList.filter(a => iconMap.get(a.packageName)?.u !== a.updated);
    for (let i = 0; i < todo.length; i += 8) {
      await Promise.all(
        todo.slice(i, i + 8).map(async a => {
          iconMap.set(a.packageName, { u: a.updated, uri: (await Sys.getIcon(a.packageName, a.updated)) ?? null });
        }),
      );
      if ((i / 8) % 4 === 3) {
        bump();
      }
    }
    if (todo.length) {
      bump();
      log(`${todo.length} icons in ${Date.now() - ic0} ms`);
    }
  } catch (e) {
    console.warn('dotflo: could not read the app list', e);
  } finally {
    loading = false;
  }
}

export const useApps = (): AppInfo[] => {
  useSyncExternalStore(sub, () => rev);
  useEffect(() => {
    if (!appList.length) {
      refreshApps();
    }
    const s = DeviceEventEmitter.addListener('packagesChanged', () => refreshApps());
    return () => s.remove();
  }, []);
  return appList;
};

export const useIcon = (pkg: string | undefined): string | null => {
  useSyncExternalStore(sub, () => rev);
  return pkg ? iconMap.get(pkg)?.uri ?? null : null;
};

// ---------- notification access: messages and music ----------
const EMPTY: NotifState = { access: false, messages: [], media: null };

export function useNotif() {
  const [st, setSt] = useState<NotifState>(EMPTY);
  const [at, setAt] = useState(Date.now());
  useEffect(() => {
    const take = (s: NotifState) => {
      setSt(s ?? EMPTY);
      setAt(Date.now());
    };
    const pull = async () => {
      const [state, access] = await Promise.all([Notifs.getState(), Sys.hasNotificationAccess()]);
      take({ ...(state ?? EMPTY), access: !!access && !!state?.access });
    };
    pull().catch(e => console.warn('dotflo: notifications', e));
    const e = DeviceEventEmitter.addListener('notifState', (s: NotifState) => (count('notifState'), take(s)));
    const a = AppState.addEventListener('change', s => s === 'active' && pull());
    return () => {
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
