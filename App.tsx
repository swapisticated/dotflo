import React, { Profiler, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { count, log, onRender, sinceStart, timed, watch } from './src/lib/perf';

watch();
import { Animated, AppState, BackHandler, DeviceEventEmitter, Keyboard, PanResponder, StatusBar, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { type Task } from './src/lib/faces';
import { dateShort, polar, sig, type Data, type Fav } from './src/lib/instr';
import { findCode, type Item, type PillKey, type Tick } from './src/lib/pill';
import { SETNAMES, limit, rowsFor, usedRows, addWidget, copySet, drop, moveTo, nameOf as widName, removeWidget, replaceWidget, resize, setOf, type Kind, type SetName } from './src/lib/widgets';
import { DOTTED, Notifs, Sys, askCalendar, askContacts, askLocation, hasCalendar, hasContacts, hasLocation, preloadIcons, useApps, useEvents, useNotif, useStatus, useWall, useWeather } from './src/lib/native';
import { nameOf, type AppInfo } from './src/lib/search';
import * as store from './src/lib/store';
import { makeTheme, setDotText } from './src/lib/theme';
import { Drawer } from './src/ui/Drawer';
import { Home, type Slot } from './src/ui/Home';
import { TASK_ROW, TASK_TOP, faderAt, type Drag } from './src/ui/Instruments';
import { LayoutCtx, ThemeCtx, gesture, touch, useMakeLayout } from './src/ui/kit';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { aside } from './src/lib/aside';
import { Pixels } from './src/ui/Pixels';
import { SANS } from './src/lib/theme';
import { between, type Between } from './src/lib/between';
import { Prefs } from './src/ui/Prefs';
import { Gallery, HomeMenu, pickWallpaper } from './src/ui/Gallery';
import { KIND, sz } from './src/lib/widgets';
import { LivePill } from './src/ui/Pill';
import type { Mark } from './src/ui/Clock';
import { CarryProvider, goes, useCarry, type Slot as HomeSlot } from './src/ui/Drag';
import { Onboarding } from './src/ui/Onboarding';
import { Pop, type PopItem } from './src/ui/Pop';
import { LAYOUTS, colours, type Choices } from './src/lib/setup';
import { MessageSheet, Sheet, TasksSheet } from './src/ui/Sheets';
import { Picker, WidgetSheet } from './src/ui/Edit';

type Sheeted = null | 'prefs' | 'message' | 'tasks' | 'widget' | 'picker' | 'gallery';
// the picker adds at a free cell {c, r}, replaces widget {i}, or adds at the first free place {}
type PickFor = { c?: number; r?: number; i?: number };
type Drawn = { open: boolean; typing: boolean; pick: Slot | null; rename: AppInfo | null };
const CLOSED: Drawn = { open: false, typing: false, pick: null, rename: null };

/**
 * what is inside is not drawn again while `hold` is true. settings cover the whole home: without this every switch
 * flipped there drew the home, all its widgets and the dock again behind the page, and the page felt slow.
 * the home catches up in one go when settings close.
 */
const Still = React.memo(
  ({ children }: { hold: boolean; children: React.ReactNode }) => <>{children}</>,
  (_, next) => next.hold,
);

function useKeyboard() {
  const [kb, setKb] = useState(0);
  useEffect(() => {
    // the keyboard reports its height on every frame while it slides. each report redrew the whole
    // launcher, and the backlog kept the js thread busy for seconds: take only the height it settles on
    let t: ReturnType<typeof setTimeout> | undefined;
    const settle = (h: number) => {
      clearTimeout(t);
      t = setTimeout(() => setKb(Math.round(h)), 60);
    };
    const a = Keyboard.addListener('keyboardDidShow', e => settle(e.endCoordinates.height));
    const b = Keyboard.addListener('keyboardDidHide', () => settle(0));
    const c = DeviceEventEmitter.addListener('imeHeight', (h: number) => (count('imeHeight'), settle(h)));
    return () => {
      clearTimeout(t);
      a.remove();
      b.remove();
      c.remove();
    };
  }, []);
  return kb;
}

function Launcher() {
  const st = store.useAll();
  const wallC = useWall(st.plain);
  // the family of every word, before anything is drawn. the tree under the theme is drawn again when it changes
  setDotText(st.dotText);
  const theme = useMemo(() => makeTheme(st.dark, st.acc, st.scheme, wallC, st.wall), [st.dark, st.acc, st.scheme, wallC, st.wall]);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const edgeRef = useRef(760); // below this line a touch belongs to android's gesture bar
  const tallRef = useRef(800); // the screen's height, for the drag that opens the app list
  const layout = useMakeLayout(size);
  tallRef.current = layout.h;
  edgeRef.current = layout.h - Math.max(layout.bottom, 16) - 20 * layout.s;
  const apps = useApps();
  const notif = useNotif();
  const kb = useKeyboard();
  const byPkg = useMemo(() => new Map(apps.map(a => [a.packageName, a])), [apps]);
  const get = (k: string | null) => (k ? byPkg.get(k) ?? null : null);

  const [drawer, setDrawer] = useState<Drawn>(CLOSED);
  const [sheet, setSheet] = useState<Sheeted>(null);
  const [pop, setPop] = useState<null | { app: AppInfo; slot: Slot; shortcuts: { id: string; label: string }[] }>(null);
  const [notice, setNotice] = useState<[string, string] | null>(null);
  const [tick, setTick] = useState(0);
  const [torch, setTorch] = useState(false);
  const [timerEnd, setTimerEnd] = useState(0);
  const [wpop, setWpop] = useState<PopItem[] | null>(null);
  const [edit, setEdit] = useState(false);
  const [selW, setSelW] = useState<number | null>(null); // the widget whose sheet is open
  const [mv, setMv] = useState<number | null>(null); // the widget being moved by tap
  const [pickFor, setPickFor] = useState<PickFor>({});
  const [ready, setReady] = useState(false);
  const [pillOpen, setPillOpen] = useState(false);
  const [menu, setMenu] = useState(false); // the bar that a hold on the wallpaper brings up
  const [tickMsg, setTickMsg] = useState<Tick | null>(null); // a message that just came, for the pill
  const [otp, setOtp] = useState<{ code: string; from: string; until: number } | null>(null);
  const [low, setLow] = useState(0); // when the battery ran low
  const [fx, setFx] = useState(0); // when something last finished
  const [vol, setVol] = useState(-1); // the volume while the fader moves
  const status = useStatus();

  useEffect(() => {
    timed('saved state', store.load).then(() => {
      setReady(true);
      log(`ready at ${sinceStart()} ms after the bundle started`);
    });
  }, []);

  // ----- what the display knows -----
  const access = notif.access && st.msg;
  const msg = access ? notif.messages[0] : undefined;
  const unread = access ? notif.messages.length : 0;
  const media = access ? notif.media : null;
  const playing = !!media?.playing;
  const stamp = Math.floor(Date.now() / 600000); // counts ten minutes: the calendar and the forecast are read again when it changes
  const cal = useEvents(st.cal, stamp);
  const weather = useWeather(st.loc, Math.floor(stamp / 3));

  // the last message stays on its line after it is read, in memory only, so the line never goes empty
  const lastMsg = useRef({ sender: '', last: '', when: 0 });
  if (msg) {
    lastMsg.current = { sender: msg.sender, last: msg.lines.at(-1) ?? '', when: msg.time };
  }
  // a message that came in the last moments runs through the pill once. a code in it is shown for half a minute
  const msgKey = msg ? `${msg.key}${msg.time}${msg.lines.length}` : '';
  useEffect(() => {
    if (!msg || Date.now() - msg.time > 15000) {
      return;
    }
    const text = msg.lines.at(-1) ?? '';
    setTickMsg({ from: msg.sender, text, t0: Date.now() });
    const code = findCode(text);
    if (code) {
      setOtp({ code, from: msg.sender, until: Date.now() + 30000 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [msgKey]);
  // the battery running low is said once, when it crosses a fifth
  const lastLevel = useRef(-1);
  useEffect(() => {
    if (lastLevel.current > 20 && status.level >= 0 && status.level <= 20 && !status.charging) {
      setLow(Date.now());
    }
    lastLevel.current = status.level;
  }, [status.level, status.charging]);

  useEffect(() => {
    const tc = DeviceEventEmitter.addListener('torchChanged', (on: boolean) => setTorch(!!on));
    const as = AppState.addEventListener('change', s => s === 'active' && setTick(t => t + 1));
    return () => {
      tc.remove();
      as.remove();
    };
  }, []);

  // the screen redraws when the minute turns, and every second only while a timer runs.
  // nothing else moves on its own: a redraw every half second kept the js thread busy and made touch lag
  useEffect(() => {
    let id: ReturnType<typeof setTimeout>;
    const next = () => {
      const t = Date.now();
      const wait = timerEnd > t ? 1000 - (t % 1000) : 60000 - (t % 60000);
      id = setTimeout(() => {
        if (timerEnd && Date.now() >= timerEnd) {
          setTimerEnd(0);
          setFx(Date.now()); // the timer ran out: one ring of dots in the pill
        }
        setTick(n => n + 1);
        next();
      }, wait + 15);
    };
    next();
    return () => clearTimeout(id);
  }, [timerEnd]);

  const now = new Date();
  const timerLeft = timerEnd > now.getTime() ? Math.ceil((timerEnd - now.getTime()) / 1000) : 0;
  const names = st.fav.map(f => f?.name.toLowerCase() ?? '');
  const d: Data = {
    now,
    events: cal.events,
    cal: st.cal && cal.ok,
    weather,
    loc: st.loc,
    tasks: st.tasks,
    access,
    unread,
    sender: access ? lastMsg.current.sender : '',
    last: access ? lastMsg.current.last : '',
    when: lastMsg.current.when,
    media,
    torch,
    timerEnd: timerLeft ? timerEnd : 0,
    tmin: st.tmin,
    level: status.level,
    charging: status.charging,
    alarm: status.alarm,
    volume: vol >= 0 ? vol : status.volume,
    set: setOf(st.wid),
    clock: st.clock,
    line: '',
    marks: [],
    words: st.words,
    fav: st.fav,
    favNew: names.map(nm => (nm && access ? notif.messages.filter(m => m.sender.toLowerCase() === nm).length : 0)),
  };
  // tick makes the minute and the timer move
  void tick;

  // the serif line under the clock: the date or the user's own words. a short notice takes its place for a moment
  const own = st.line === 'own' && !!st.words.trim();
  const editLine = mv != null && st.wid[mv] ? 'tap a free spot' : 'drag to move';
  const line = notice ? notice.join(' · ').toLowerCase() : edit ? editLine : own ? st.words : dateShort(now);
  const marks: Mark[] = [status.alarm > 0 && 'alarm', timerLeft > 0 && 'timer', torch && 'torch', status.charging && 'charging'].filter((m): m is Mark => !!m);
  d.line = line;
  d.marks = marks;
  const sigs = st.wid.map(x => sig(x, d));
  // what the dark between the home and the app list says. worked out while the list is closed, so it is ready
  // before the next pull and does not change under the finger. each opening moves on to the next thing
  const turn = useRef(0);
  const said = useRef<Between | null>(null);
  const wasDrawer = useRef(false);
  if (wasDrawer.current && !drawer.open) {
    turn.current++;
  }
  wasDrawer.current = drawer.open;
  if (!drawer.open || !said.current) {
    const top = Object.entries(st.use).sort((a, b) => b[1] - a[1])[0]?.[0];
    const topApp = top ? byPkg.get(top) : undefined;
    said.current = between(d, turn.current, apps.length, topApp ? nameOf(topApp, st.names) : '');
  }
  const say2 = said.current;
  // and the small thing said in the dark on the way: another one each time the list opens or closes
  const asideTurn = useRef(0);
  const wasOpen2 = useRef(false);
  if (wasOpen2.current !== drawer.open) {
    wasOpen2.current = drawer.open;
    asideTurn.current++;
  }
  const quip = aside(asideTurn.current);
  // rows open for widgets, from the apps on the home
  limit.rows = rowsFor(st.tray.reduce((n, a, i) => (a ? i + 1 : n), 0), st.cols);

  const say = (a: string, b: string) => {
    setNotice([a, b]);
    setTimeout(() => setNotice(null), 1600);
  };

  // ----- first run: put the system's own dock and camera in the dock -----
  const finish = useCallback(
    async (c: Choices) => {
      const [ph, cam] = await Promise.all([Sys.defaultApp('phone'), Sys.defaultApp('camera')]);
      const list = colours(!!wallC);
      const col = list[Math.min(c.colour, list.length - 1)];
      const wid = copySet(LAYOUTS[c.layout][0]);
      store.set({
        done: true,
        tray: Array.from({ length: 16 }, (_, i) => c.tray[i] ?? null),
        dock: [ph ?? null, cam ?? null],
        dark: c.dark,
        acc: col.acc,
        scheme: col.scheme,
        icons: c.icons,
        wid,
        own: null,
        msg: c.msg,
        people: c.people,
        loc: c.loc,
        cal: c.cal,
      });
    },
    [wallC],
  );

  // ----- actions -----
  const closeAll = useCallback(() => {
    setDrawer(CLOSED);
    setSheet(null);
    setPop(null);
    setWpop(null);
    setEdit(false);
    setMv(null);
    setSelW(null);
    setPillOpen(false);
    setMenu(false);
    Keyboard.dismiss();
  }, []);

  // opens at once: no animation, no wait
  const launch = (a: AppInfo) => {
    store.set(s => ({ use: { ...s.use, [a.packageName]: (s.use[a.packageName] ?? 0) + 1 } }));
    timed(`open ${a.name}`, () => Sys.launchApp(a.packageName, a.className)).catch(err => console.warn('dotflo: launch failed', err));
    setTimeout(closeAll, 150);
  };

  const holdApp = async (a: AppInfo, slot: Slot) => {
    setPop({ app: a, slot, shortcuts: [] });
    const sc = (await Sys.getShortcuts(a.packageName)) ?? [];
    setPop(p => (p && p.app === a ? { ...p, shortcuts: sc } : p));
  };

  /** the apps stack up from the dock: a new row of them may not start where a widget is */
  const appsFit = (tray: (string | null)[], cols: number, wid = st.wid) => rowsFor(tray.reduce((n, a, i) => (a ? i + 1 : n), 0), cols) >= usedRows(wid);
  const setSlot = (slot: Slot, pkg: string | null) => {
    let ok = true;
    store.set(s => {
      const arr = (slot.kind === 't' ? s.tray : s.dock).slice();
      arr[slot.i] = pkg;
      ok = slot.kind !== 't' || !pkg || appsFit(arr, s.cols, s.wid);
      return !ok ? {} : slot.kind === 't' ? { tray: arr } : { dock: arr };
    });
    if (!ok) {
      say('No room', 'move or remove a widget first');
    }
  };

  // ----- an app carried with the finger (ui/Drag.tsx) -----
  // from the home: it changes places with whatever is where it is let go (an empty place: it simply moves).
  // from the app list: it is put there, and an app that was there goes to the first empty place.
  // let go anywhere else: nothing changes
  const dropApp = (a: AppInfo, from: HomeSlot | null, to: HomeSlot | null, remove: boolean) => {
    if (remove) {
      return from ? setSlot(from, null) : undefined;
    }
    if (!to || (from && from.kind === to.kind && from.i === to.i)) {
      return;
    }
    let how = '';
    store.set(s => {
      const dock = s.dock.slice();
      let tray = s.tray.slice();
      const pkg = a.packageName;
      if (to.kind === 'd' || from?.kind === 'd') {
        // a key of the dock is one place: the two change places (an app from the app list takes it, and what was
        // there goes to the first empty place among the apps)
        const of = (x: HomeSlot) => (x.kind === 't' ? tray : dock);
        const there = of(to)[to.i] ?? null;
        if (from) {
          of(from)[from.i] = there;
        } else {
          [tray, dock].forEach(arr => arr.forEach((x, i) => x === pkg && (arr[i] = null)));
          const free = tray.findIndex(x => !x);
          if (there && there !== pkg) {
            if (free < 0) {
              how = 'no room left';
              return {};
            }
            tray[free] = there;
          }
        }
        of(to)[to.i] = pkg;
      } else {
        // among the apps the others make room (ui/Drag.tsx `goes`, the same sum the moving tiles are drawn with)
        if (!from) {
          tray = tray.map(x => (x === pkg ? null : x)); // on the home already: it moves, it is not there twice
          dock.forEach((x, i) => x === pkg && (dock[i] = null));
        }
        const occ = tray.map(x => (x ? 1 : 0));
        const at = from ? from.i : -1;
        const next: (string | null)[] = tray.map(() => null);
        for (let i = 0; i < tray.length; i++) {
          if (tray[i] && i !== at) {
            const g = goes(i, at, to.i, occ, tray.length);
            if (g < 0) {
              how = 'no room left';
              return {};
            }
            next[g] = tray[i];
          }
        }
        next[to.i] = pkg;
        tray = next;
      }
      if (!appsFit(tray, s.cols, s.wid)) {
        how = 'move or remove a widget first';
        return {};
      }
      return { tray, dock };
    });
    how && say('No room', how);
  };
  const carry = useCarry(() => (setPop(null), setDrawer(d => (d.open ? CLOSED : d))), dropApp);

  const toggleTask = (i: number) => store.set(s => ({ tasks: s.tasks.map((t, j) => (j === i ? ([t[0], !t[1]] as Task) : t)) }));

  // ----- widgets -----
  const startTimer = async (min: number) => {
    store.set({ tmin: min });
    if (await Sys.startTimer(min * 60)) {
      setTimerEnd(Date.now() + min * 60000);
      say('Timer', `${min} min`);
    } else {
      say('No clock app', 'to run the timer');
    }
  };

  // the four people on keys come from the contacts used most, once the contacts may be read
  const fillPeople = async () => {
    if (!(await hasContacts()) && !(await askContacts())) {
      return say('People', 'contacts are off');
    }
    const top = (await Sys.searchContacts('')) ?? [];
    if (!top.length) {
      return say('People', 'no contacts found');
    }
    store.set({ fav: [0, 1, 2, 3].map(k => (top[k] ? ({ name: top[k].name, number: top[k].number } as Fav) : null)) });
  };
  // ----- what a feature needs from android (the second of three places it is asked for: where the feature is) -----
  // messages and music: android's own page has to be opened for it. on coming back the launcher looks whether it was
  // given, and says so if not: on android 13 and later that switch is greyed out for an app that did not come from a
  // shop, and nothing on android's page says why (a tester saw no messages in the dock and no reason)
  const wantNotif = useRef(false);
  const askMessages = () => {
    store.set({ msg: true });
    if (!notif.access) {
      wantNotif.current = true;
      Sys.openNotificationAccessSettings();
    }
  };
  // whenever the launcher comes to the front, what is switched on here is put right against what android really
  // gives. a permission can be taken away in android's settings; the launcher then said "on" and showed nothing
  useEffect(() => {
    const check = async () => {
      if (wantNotif.current) {
        wantNotif.current = false;
        if (!(await Sys.hasNotificationAccess().catch(() => true))) {
          say('Messages', 'still off. grey switch? see settings, access');
        }
      }
      const [people, cal, loc] = await Promise.all([hasContacts(), hasCalendar(), hasLocation()]).catch(() => [true, true, true]);
      store.set(x => {
        const off: Partial<typeof x> = {};
        x.people && !people && (off.people = false);
        x.cal && !cal && (off.cal = false);
        x.loc && !loc && (off.loc = false);
        return off;
      });
    };
    check();
    const sub = AppState.addEventListener('change', x => x === 'active' && check());
    return () => sub.remove();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const allowCalendar = async () => {
    const ok = await askCalendar();
    store.set({ cal: ok });
    if (!ok) {
      say('Calendar', 'is off');
    }
  };

  const tapWidget = (i: number, _x: number, y: number) => {
    const x = st.wid[i];
    log(`tap ${widName(x)}`);
    if (edit) {
      setMv(null);
      setSelW(i);
      return setSheet('widget');
    }
    switch (x.k) {
      case 'day':
      case 'board':
        return d.cal ? Sys.openCalendar() : allowCalendar();
      case 'month':
        return x.w === 1 ? Sys.openCalendar() : undefined; // the month itself answers a tap on a day
      case 'tasks': {
        const row = Math.floor((y - TASK_TOP) / TASK_ROW);
        return row >= 0 && row < Math.min(3, st.tasks.length) ? toggleTask(row) : setSheet('tasks');
      }
      case 'weather':
        return st.loc ? undefined : askLocation().then(ok => (ok ? store.set({ loc: true }) : say('Weather', 'location is off')));
      case 'music':
        return access ? Notifs.togglePlay() : askMessages();
      case 'message':
        return !access ? askMessages() : unread ? setSheet('message') : say('Messages', 'nothing new');
      case 'torch':
        return Sys.torch(!torch).then(on => setTorch(!!on));
      case 'timer':
        return timerLeft ? Sys.openClock(true) : x.w === 1 ? startTimer(st.tmin) : say('Timer', 'turn the ring to set it');
      case 'battery':
        return Sys.openBattery?.();
      case 'clock':
      case 'alarm':
        return Sys.openClock(false);
      case 'volume':
        return setVolume(faderAt(y), true);
      case 'sets':
        return applySet(SETNAMES[(SETNAMES.indexOf(d.set as SetName) + 1) % SETNAMES.length]);
      case 'words':
        return openPrefs('home');
      case 'person': {
        const who = st.fav[x.l ?? 0];
        return who ? Sys.dial(who.number) : fillPeople();
      }
    }
  };

  // a drag that belongs to the instrument: the timer is wound, the fader moved, the song sought. the day scales only look ahead
  const volAt = useRef(0);
  const setVolume = (v: number, done: boolean) => {
    setVol(done ? -1 : v);
    if (done || Date.now() - volAt.current > 80) {
      volAt.current = Date.now();
      Sys.setVolume?.(v);
    }
  };
  const dragWidget = (i: number, g: Drag, done: boolean) => {
    const x = st.wid[i];
    if (x.k === 'volume') {
      setVolume(faderAt(g.y), done);
    } else if (done && x.k === 'timer') {
      const min = Math.round(polar(g.x, g.y) * 60);
      if (min >= 1) {
        startTimer(min);
      }
    } else if (done && x.k === 'music' && media && media.duration > 0) {
      Notifs.media?.('seek', polar(g.x, g.y) * media.duration);
    }
  };

  // a set is a whole layout. the user's own layout is kept while a set is in use, and can be chosen again
  const applySet = (name: SetName | 'own') => {
    const mine = setOf(st.wid) === 'own' ? st.wid : st.own;
    const next = name === 'own' ? mine : copySet(name);
    if (!next) {
      return;
    }
    store.set({ wid: next, own: mine });
    if (next.some(w => w.k === 'person') && st.fav.every(f => !f)) {
      hasContacts().then(ok => {
        if (ok) {
          fillPeople();
        }
      });
    }
  };
  // settings: one page. a widget or the dock can open it straight on its own part
  const [prefsAt, setPrefsAt] = useState<'home' | 'dock' | 'list' | 'access' | null>(null);
  const openPrefs = (at: 'home' | 'dock' | 'list' | 'access' | null) => {
    setPillOpen(false);
    setPrefsAt(at);
    setSheet('prefs');
  };

  const wTitle = useRef('');
  // a hold gives the widget's own actions
  const holdWidget = (i: number) => {
    const x = st.wid[i];
    wTitle.current = widName(x);
    if (x.k === 'timer') {
      setWpop([
        ...[5, 10, 25].map(m => ({ label: `${m} min`, onPress: () => (setWpop(null), startTimer(m)) })),
        { label: 'open clock', outline: true, onPress: () => (setWpop(null), Sys.openClock(true)) },
        ...own_(i),
      ]);
    } else if (x.k === 'music' && access) {
      setWpop([{ label: playing ? 'pause' : 'play', onPress: () => (setWpop(null), Notifs.togglePlay()) }, ...own_(i)]);
    } else if (x.k === 'person') {
      setWpop([{ label: 'choose again', onPress: () => (setWpop(null), fillPeople()) }, ...own_(i)]);
    } else {
      setWpop(own_(i));
    }
  };
  // a hold on a widget: its other sizes, move, remove. the same as other launchers
  const own_ = (i: number): PopItem[] => {
    const x = st.wid[i];
    const go = (label: string, f: () => void): PopItem => ({ label, onPress: () => (setWpop(null), f()) });
    // what this widget leads to comes first, then its sizes, then moving and removing it
    const first: PopItem[] =
      x.k === 'tasks' ? [go('edit tasks', () => setSheet('tasks'))]
      : x.k === 'day' || x.k === 'board' || x.k === 'month' ? [go('open calendar', () => Sys.openCalendar())]
      : x.k === 'clock' ? [go(`change to ${st.clock === 'dots' ? 'flip' : 'dots'}`, () => store.set({ clock: st.clock === 'dots' ? 'flap' : 'dots' })), go('change the line under it', () => openPrefs('home'))]
      : x.k === 'alarm' ? [go('open alarms', () => Sys.openClock(false))]
      : x.k === 'battery' ? [go('battery settings', () => Sys.openBattery?.())]
      : x.k === 'message' && unread ? [go('read and reply', () => setSheet('message'))]
      : x.k === 'words' ? [go('edit text', () => openPrefs('home'))]
      : x.k === 'sets' ? [go('choose a layout', () => openPrefs('home'))]
      : [];
    return [
      ...first,
      ...KIND[x.k].filter(size => size !== sz(x)).map(size => ({ label: `change size to ${size.replace('x', ' × ')}`, onPress: () => (setWpop(null), void save(resize(st.wid, i, size), 'for that size')) })),
      { label: 'move', outline: true, onPress: () => (setWpop(null), enterEdit(), setMv(i)) },
      { label: 'remove', outline: true, onPress: () => (setWpop(null), store.set({ wid: removeWidget(st.wid, i), own: removeWidget(st.wid, i) })) },
    ];
  };

  // ----- editing the home -----
  const enterEdit = (i?: number) => {
    setDrawer(CLOSED);
    setPop(null);
    setWpop(null);
    setMv(null);
    setEdit(true);
    if (i != null) {
      setSelW(i);
      setSheet('widget');
    } else {
      setSheet(null);
    }
  };
  const doneEditing = () => {
    setEdit(false);
    setMv(null);
    setSelW(null);
    setSheet(null);
  };
  const noRoom = (b: string) => say('No room', b);
  const save = (w: ReturnType<typeof resize>, why: string) => (w ? (store.set(setOf(w) === 'own' ? { wid: w, own: w } : { wid: w }), true) : (noRoom(why), false));
  const tapCell = (c: number, r: number) => {
    if (mv != null) {
      if (save(moveTo(st.wid, mv, c, r), 'pick a bigger free spot')) {
        setMv(null);
      }
      return;
    }
    setPickFor({ c, r });
    setSheet('picker');
  };
  const dropWidget = (i: number, dc: number, dr: number) => {
    const x = st.wid[i];
    if (dc || dr) {
      save(drop(st.wid, i, x.c + dc, x.r + dr), 'drop it on a free spot');
    }
  };
  const pickWidget = (k: Kind, size: string) => {
    const w = pickFor.i != null ? replaceWidget(st.wid, pickFor.i, k, size) : addWidget(st.wid, k, size, pickFor.c ?? 0, pickFor.r ?? 0);
    if (save(w, 'remove a widget first')) {
      setSheet(null);
      setSelW(null);
    }
  };

  // a sideways swipe on the music: the next or the last song
  const swipeWidget = (i: number, dir: 1 | -1) => {
    if (st.wid[i].k === 'music' && access) {
      Notifs.media?.(dir > 0 ? 'next' : 'prev', 0);
    }
  };

  // the keys of the open pill
  const pillKey = (k: PillKey, x: Item) => {
    switch (k.act) {
      case 'prev':
      case 'next':
        return Notifs.media?.(k.act, 0);
      case 'toggle':
        return Notifs.togglePlay();
      case 'reply':
        return setPillOpen(false), setSheet('message');
      case 'read':
        return msg && Notifs.markSeen(msg.key), setTickMsg(null);
      case 'copy':
        return otp && Sys.copy(otp.code), setOtp(null), say('Copied', 'the code');
      case 'torch':
        return Sys.torch(false).then(on => setTorch(!!on));
      case 'clock':
        return setPillOpen(false), Sys.openClock(true);
      case 'alarms':
        return setPillOpen(false), Sys.openClock(false);
      case 'action':
        return x.live && Notifs.act?.(x.live.key, k.n ?? 0);
      case 'open':
        return setPillOpen(false), x.live && Notifs.open?.(x.live.key);
    }
  };

  // icons load in the background once the app list is known, so scrolling finds them ready
  useEffect(() => {
    if (st.icons !== 'dots' && apps.length) {
      preloadIcons(apps, st.icons === 'line' ? DOTTED : st.pack);
    }
  }, [apps, st.icons, st.pack]);

  // changes only when the app with an unread message changes, so the app list keeps its rows
  const msgPkg = msg?.pkg ?? '';
  const unreadPkg = useCallback((a: AppInfo) => !!msgPkg && a.packageName === msgPkg, [msgPkg]);

  // the widgets get handlers that never change and always run the latest code
  const latest = useRef({ tapWidget, holdWidget, swipeWidget, dropWidget, dragWidget });
  latest.current = { tapWidget, holdWidget, swipeWidget, dropWidget, dragWidget };
  const onWidget = useCallback((i: number, x: number, y: number) => latest.current.tapWidget(i, x, y), []);
  const onDragWidget = useCallback((i: number, g: Drag, done: boolean) => latest.current.dragWidget(i, g, done), []);
  const onHoldWidget = useCallback((i: number) => latest.current.holdWidget(i), []);
  const onSwipeWidget = useCallback((i: number, d: 1 | -1) => latest.current.swipeWidget(i, d), []);
  const onCarryWidget = useCallback(() => setWpop(null), []);
  const onDropWidget = useCallback((i: number, dc: number, dr: number) => latest.current.dropWidget(i, dc, dr), []);

  const openDrawer = (typing: boolean, pick: Slot | null = null) => setDrawer({ open: true, typing, pick, rename: null });

  // swipe up anywhere on home opens the app list
  const swipe = useRef({ open: (_t: boolean) => {}, menu: () => {}, can: true });
  swipe.current.open = t => openDrawer(t);
  swipe.current.menu = () => setMenu(true);
  swipe.current.can = !drawer.open && !sheet && !pop && !wpop && !edit && !pillOpen && !menu;
  const two = useRef(false);
  const down = useRef<boolean | 'done'>(false); // a swipe down is under way; 'done' once the shade was asked for
  // the app list comes up with the finger: this value is its place, 0 closed and 1 open
  const slide = useRef(new Animated.Value(0)).current;
  const speed = useRef({ v: 0 }).current;
  const pan = useRef(
    PanResponder.create({
      // a swipe that starts on the phone's own gesture bar is the phone's (go home, recent apps), not ours. taking it
      // made the list start up, the dark come in, and both fall back when android took the finger away: a flicker
      // on every home gesture. so the swipe that opens the list has to start above that strip
      // two fingers on the home open its menu: on a full home there is no empty place left to hold
      onMoveShouldSetPanResponderCapture: (_, g) =>
        swipe.current.can &&
        !gesture.busy &&
        (g.numberActiveTouches === 2
          ? ((two.current = true), true)
          : Math.abs(g.dy) > Math.abs(g.dx) * 1.5 && (g.dy > 14 ? ((down.current = true), true) : g.y0 < edgeRef.current && g.dy < -14)),
      onPanResponderMove: (_, g) => {
        if (down.current) {
          // a swipe down anywhere on the home pulls the phone's own notifications down, as on every launcher.
          // asked for once, as soon as the finger has clearly gone down: the shade then follows by itself
          if (down.current === true && g.dy > 28) {
            down.current = 'done';
            Sys.openShade?.();
          }
          return;
        }
        return two.current || slide.setValue(Math.max(0, Math.min(1, (-g.dy - 14) / tallRef.current)));
      },
      onPanResponderRelease: (_, g) => {
        if (down.current) {
          down.current = false;
          return;
        }
        if (two.current) {
          two.current = false;
          return swipe.current.menu();
        }
        // past a quarter of the way, or a flick up: it opens. otherwise it goes back down
        speed.v = (-g.vy * 1000) / tallRef.current;
        if (-g.dy > tallRef.current * 0.25 || g.vy < -0.5) {
          // it starts to rise the moment the finger lets go: the state change behind it redraws the home, which takes a while
          Animated.spring(slide, { toValue: 1, velocity: speed.v, bounciness: 0, speed: 18, useNativeDriver: true }).start();
          return swipe.current.open(false);
        }
        Animated.spring(slide, { toValue: 0, velocity: speed.v, bounciness: 0, speed: 18, useNativeDriver: true }).start();
        speed.v = 0;
      },
      onPanResponderTerminate: () => ((two.current = false), (down.current = false), Animated.spring(slide, { toValue: 0, bounciness: 0, speed: 18, useNativeDriver: true }).start()),
    }),
  ).current;

  // how long the phone has been used today, for the face that shows it. asked when the home comes to the front
  const [used, setUsed] = useState(-1);
  const wantsUsed = st.pill.rest.includes('used');
  useEffect(() => {
    if (!wantsUsed) {
      return;
    }
    const pull = () => Sys.screenTime?.().then(v => setUsed(typeof v === 'number' ? v : -1)).catch(() => {});
    pull();
    const a = AppState.addEventListener('change', x => x === 'active' && pull());
    return () => a.remove();
  }, [wantsUsed]);
  // ----- back and home buttons -----
  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      closeAll();
      return true;
    });
    // going home, or leaving the launcher at all: everything shuts at once, with no movement. android plays its own
    // animation of the whole window at that moment, and the app list closing by itself after it looked like a slam.
    // done as early as android tells us (the app stops being in front), so the home is already there when it lands
    // focused: dotflo was in front (the home button), so the list may be seen closing and it slides. otherwise at once
    const shut = (focused?: boolean) => {
      if (!focused) {
        slide.stopAnimation();
        slide.setValue(0);
      }
      speed.v = 0;
      closeAll();
    };
    const home = DeviceEventEmitter.addListener('homePressed', shut);
    // leaving for another screen (an app, a permission question, the wallpaper chooser) shuts only the app list:
    // settings must still be there when a permission question comes back
    const away = AppState.addEventListener('change', st2 => {
      if (st2 !== 'active') {
        slide.stopAnimation();
        slide.setValue(0);
        speed.v = 0;
        setDrawer(CLOSED);
      }
    });
    return () => {
      back.remove();
      home.remove();
      away.remove();
    };
  }, [closeAll, slide, speed]);

  // behind the home: with a picture, the dim over it; without, the plain colour and no wallpaper under it
  useEffect(() => {
    if (!ready) {
      return;
    }
    const a = Math.round(theme.dim * 255).toString(16).padStart(2, '0');
    Sys.setBackdrop?.(theme.pic ? `#${a}${theme.dark ? '000000' : 'ffffff'}` : theme.bg, theme.pic);
  }, [ready, theme.pic, theme.dim, theme.dark, theme.bg]);
  // the phone's own wallpaper kept plain, in the background colour of the theme in use: written when the user switches
  // that on, and again when the colour changes (dark to light). android remembers the last colour and does nothing
  // when it is the same
  // a home that already had the wallpaper hidden before this existed: the picture's colour is taken once, here
  useEffect(() => {
    if (ready && !st.wall && !st.plain && wallC?.seed) {
      store.set({ plain: wallC.seed });
    }
  }, [ready, st.wall, st.plain, wallC?.seed]);
  useEffect(() => {
    if (ready && st.plain && !st.wall) {
      Sys.setPlainWallpaper?.(theme.bg);
    }
  }, [ready, st.plain, st.wall, theme.bg]);

  if (!ready) {
    return <View style={{ flex: 1, backgroundColor: theme.bg }} />;
  }

  // the next thing with a time on it today: the alarm or the next event that has not begun, whichever is sooner
  const nowMs = now.getTime();
  const evAt = d.cal ? d.events.find(e => !e.allDay && e.t > nowMs)?.t ?? 0 : 0;
  const nextAt = [status.alarm, evAt].filter(x => x > nowMs).sort((x, y) => x - y)[0] ?? 0;
  const trayApps = st.tray.map(get);
  const dockApps = st.dock.map(get);
  const slotName = (a: Slot) => a.kind + a.i;
  const msgApp = msg ? byPkg.get(msg.pkg) : undefined;

  const popItems = (): PopItem[] => {
    if (!pop) {
      return [];
    }
    const a = pop.app;
    return [
      ...pop.shortcuts.map(x => ({ label: x.label, onPress: () => (Sys.startShortcut(a.packageName, x.id), setPop(null)) })),
      { label: 'rename', outline: true, onPress: () => (setPop(null), setDrawer({ open: true, typing: true, pick: null, rename: a })) },
      { label: 'change app', outline: true, onPress: () => (setPop(null), openDrawer(false, pop.slot)) },
      { label: 'app info', outline: true, onPress: () => (Sys.openAppInfo(a.packageName), setPop(null)) },
      { label: 'remove', outline: true, onPress: () => (setSlot(pop.slot, null), setPop(null)) },
      ...(a.system ? [] : [{ label: 'uninstall', outline: true, onPress: () => (Sys.uninstall(a.packageName), setPop(null)) }]),
    ];
  };

  return (
    <ThemeCtx.Provider key={st.dotText ? 'dots' : 'type'} value={theme}>
      <LayoutCtx.Provider value={layout}>
      <CarryProvider value={carry.ctl}>
        <View style={{ flex: 1, backgroundColor: theme.pic ? 'transparent' : theme.bg }} onLayout={e => {
            const { width, height } = e.nativeEvent.layout;
            setSize(o => (o && o.width === width && o.height === height ? o : { width, height }));
          }} onTouchStart={e => ((touch.x = e.nativeEvent.pageX), (touch.y = e.nativeEvent.pageY))} {...pan.panHandlers}>
          {/* over the wallpaper the clock and signal are light, on the light theme too. a page that covers the home (the app list, settings, a sheet) has the theme's own background again */}
          <StatusBar barStyle={st.dark || (theme.pic && st.done && !drawer.open && !sheet) ? 'light-content' : 'dark-content'} />
          <Profiler id="home" onRender={onRender}>
          {/* the home and the app list are one long page: the home goes up and out by exactly as much as the list comes in
              under it, so its lower edge and the list's upper edge stay together. no fade, nothing covering anything */}
          <Still hold={sheet === 'prefs'}>
          <Animated.View style={{ flex: 1, transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [0, -layout.h] }) }] }}>
          <Home
            wid={st.wid}
            sigs={sigs}
            d={d}
            tray={trayApps}
            cols={st.cols}
            hint={editLine}
            dock={dockApps}
            unread={unread}
            heldSlot={pop ? slotName(pop.slot) : null}
            dimmed={false}
            onWidget={onWidget}
            onHoldWidget={onHoldWidget}
            onSwipeWidget={onSwipeWidget}
            onDragWidget={onDragWidget}
            onApp={launch}
            onHoldApp={(a, slot) => holdApp(a, slot)}
            onAdd={slot => openDrawer(false, slot)}
            onEmptyHold={() => (setMenu(true), st.tip && store.set({ tip: false }))}
            onEmptyTwice={() =>
              // a double tap turns the screen off. the first time, the phone's own switch for it has to be turned on
              Sys.lockScreen?.().then(ok => {
                if (!ok) {
                  // not switched on yet. it used to throw the user straight into android's accessibility page
                  // without a word; now it opens the launcher's own list of what it may use, where this is explained
                  // and has its key
                  openPrefs('access');
                }
              })
            }
            small={false}
            tip={st.tip}
            whatsAppPkg={a => !!msg && a.packageName === msg.pkg}
            pill={
              <LivePill
                input={{
                  otp: access ? otp : null,
                  tick: access ? tickMsg : null,
                  msg: msg ? { from: msg.sender, text: msg.lines.at(-1) ?? '', at: msg.time } : null,
                  unread,
                  low,
                  level: status.level,
                  charging: status.charging,
                  timerEnd: timerLeft ? timerEnd : 0,
                  alarm: status.alarm,
                  torch,
                  lives: access ? notif.live : [],
                  wx: d.weather?.text ?? '',
                  deg: d.weather ? [d.weather.temp, d.weather.lo, d.weather.hi] : undefined,
                  nextAt: nextAt,
                  used,
                }}
                media={media}
                opt={st.pill}
                fx={fx}
                active={!drawer.open && !sheet && !pop && !wpop}
                open={pillOpen}
                onOpen={setPillOpen}
                onCalm={() => openDrawer(true)}
                onHold={() => openPrefs('dock')}
                onKey={pillKey}
                bottom={Math.max(30 * layout.s, layout.bottom + 14 * layout.s)}
              />
            }
            edit={edit}
            sel={sheet === 'widget' ? selW : null}
            mv={mv}
            onCell={tapCell}
            onDrop={onDropWidget}
            onCarry={onCarryWidget}
            onDone={doneEditing}
            onEditSettings={() => openPrefs(null)}
            onAddWidget={() => (setPickFor({}), setSheet('picker'))}
          />
          </Animated.View>
          </Still>
          </Profiler>
          {/* the dark that runs ahead of the app list: it rises from the dock and has covered the whole home, wallpaper
              and all, by the time the list is a little over half way up. a soft edge on top, solid under it. it is one
              flat picture that only moves, so it costs nothing */}
          <Animated.View
            pointerEvents="none"
            renderToHardwareTextureAndroid
            style={{ position: 'absolute', left: 0, right: 0, top: 0, height: layout.h * 2, zIndex: 1, transform: [{ translateY: slide.interpolate({ inputRange: [0, 0.6, 1], outputRange: [layout.h, -layout.h, -layout.h] }) }] }}>
            <Svg width={layout.w} height={layout.h}>
              <Defs>
                <LinearGradient id="wash" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={theme.bg} stopOpacity={0} />
                  <Stop offset="0.5" stopColor={theme.bg} stopOpacity={0.6} />
                  <Stop offset="1" stopColor={theme.bg} stopOpacity={1} />
                </LinearGradient>
              </Defs>
              <Rect width={layout.w} height={layout.h} fill="url(#wash)" />
            </Svg>
            <View style={{ height: layout.h, backgroundColor: theme.bg }} />
          </Animated.View>
          {/* in the dark that runs ahead of the list, for the moment it is on its way: a little picture in squares and a line.
              one view: it fades in once the dark is there, drifts up slower than the list, and is gone before the list arrives */}
          <Animated.View
            pointerEvents="none"
            style={{ position: 'absolute', left: 24 * layout.s, right: 24 * layout.s, top: layout.h * 0.24, zIndex: 1, alignItems: 'center', gap: 18 * layout.s, opacity: slide.interpolate({ inputRange: [0, 0.14, 0.32, 0.5, 0.72, 1], outputRange: [0, 0, 1, 1, 0, 0] }), transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [layout.h * 0.1, -layout.h * 0.14] }) }] }}>
            <Pixels pic={quip.pic} color={theme.ink} run={drawer.open} />
            <Text style={{ fontFamily: SANS, fontSize: 15 * layout.s, color: theme.lab, textAlign: 'center' }}>{quip.line}</Text>
          </Animated.View>
          <Profiler id="app list" onRender={onRender}>
          <Drawer
            say={say2}
            slide={slide}
            speed={speed}
            open={drawer.open}
            typing={drawer.typing}
            pick={!!drawer.pick}
            rename={drawer.rename}
            apps={apps}
            hidden={st.hid}
            names={st.names}
            use={st.use}
            people={st.people}
            kb={drawer.open ? kb : 0}
            unreadPkg={unreadPkg}
            onClose={closeAll}
            onOpenApp={launch}
            onPick={a => {
              if (drawer.pick) {
                setSlot(drawer.pick, a.packageName);
              }
              closeAll();
            }}
            onRenameStart={a => setDrawer(d => ({ ...d, rename: a, typing: true }))}
            onRenameDone={(a, name) => {
              store.set(s => {
                const names = { ...s.names };
                if (name) {
                  names[a.packageName] = name;
                }
                return { names };
              });
              setDrawer(d => ({ ...d, rename: null }));
            }}
            onHide={a => store.set(s => ({ hid: [...new Set([...s.hid, a.packageName])] }))}
            onSettings={() => openPrefs('list')}
            onAddHome={a => {
              // the first empty place on the home. worked out on the newest state: this handler can be an old one.
              // said out loud either way, because the list stays open over the home
              let how = 'no room left';
              store.set(s => {
                const i = s.tray.findIndex(x => !x);
                const next = s.tray.map((x, n) => (n === i ? a.packageName : x));
                how = s.tray.includes(a.packageName) ? 'already there' : i < 0 || !appsFit(next, s.cols, s.wid) ? how : 'added';
                return how === 'added' ? { tray: next } : {};
              });
              say('Home screen', how);
            }}
            onUnhide={pkg => store.set(s => ({ hid: s.hid.filter(x => x !== pkg) }))}
            onSum={(detail, value) => {
              Sys.copy(value);
              closeAll();
              say('Copied', detail);
            }}
            onCall={n => (Sys.dial(n), closeAll())}
          />
          </Profiler>
          {wpop ? (
            <Pop title={wTitle.current} bottom={Math.max(30 * layout.s, layout.bottom + 14 * layout.s) + 68 * layout.s} onClose={() => setWpop(null)} items={wpop} />
          ) : null}
          {pop ? (
            <Pop
              bottom={Math.max(30 * layout.s, layout.bottom + 14 * layout.s) + 68 * layout.s}
              onClose={() => setPop(null)}
              items={popItems()}
            />
          ) : null}
          <HomeMenu open={menu} onClose={() => setMenu(false)} onPick={k => (setMenu(false), k === 'widgets' ? (setPickFor({}), setSheet('gallery')) : k === 'wallpaper' ? pickWallpaper() : openPrefs(null))} />
          <Prefs
            open={sheet === 'prefs'}
            start={prefsAt}
            kb={kb}
            d={d}
            layout={setOf(st.wid)}
            own={setOf(st.wid) === 'own' ? st.wid : st.own}
            wallColours={wallC ? { wall: (st.dark ? wallC.dark : wallC.light).pri, quiet: (st.dark ? wallC.dark : wallC.light).sec } : null}
            msgAllowed={notif.access}
            onClose={() => setSheet(null)}
            onLayout={applySet}
            onEdit={() => (setSheet(null), enterEdit())}
            onWallpaper={() => {
              // a picture of the user's own again: the launcher stops keeping the wallpaper plain
              st.plain && (store.set({ plain: '' }), Sys.forgetPlainWallpaper?.());
              pickWallpaper();
            }}
            wallSeed={wallC?.seed ?? ''}
            onSetup={() => (setSheet(null), store.set({ done: false }))}
            onMsg={v => (v ? askMessages() : store.set({ msg: false }))}
            onPeople={async v => {
              if (v && !(await hasContacts()) && !(await askContacts())) {
                return;
              }
              store.set({ people: v });
            }}
            onCal={v => (v ? allowCalendar() : store.set({ cal: false }))}
            onLoc={v => (v ? askLocation().then(ok => (ok ? store.set({ loc: true }) : say('Location', 'is off'))) : store.set({ loc: false }))}
          />
          <Gallery open={sheet === 'gallery'} wid={st.wid} d={d} onClose={() => setSheet(null)} onPick={pickWidget} />
          <Sheet open={sheet === 'message' && !!msg} onClose={() => setSheet(null)} kb={kb}>
            {msg ? (
              <MessageSheet
                msg={msg}
                appName={msgApp ? nameOf(msgApp, st.names) : msg.pkg}
                onSend={async t => {
                  const ok = await Notifs.reply(msg.key, t);
                  setSheet(null);
                  Keyboard.dismiss();
                  say(ok ? 'Sent' : 'Not sent', ok ? 'to ' + msg.sender.toLowerCase() : 'open the chat to reply');
                }}
                onOpen={() => {
                  setSheet(null);
                  if (msgApp) {
                    launch(msgApp);
                  }
                }}
                onDone={() => {
                  Notifs.markSeen(msg.key);
                  setSheet(null);
                }}
              />
            ) : null}
          </Sheet>
          <Sheet open={sheet === 'widget' && selW != null} onClose={() => (setSheet(null), setSelW(null))} kb={kb}>
            {selW != null ? (
              <WidgetSheet
                wid={st.wid}
                i={selW}
                onSize={size => save(resize(st.wid, selW, size), 'for that size')}
                onMove={() => (setSheet(null), setMv(selW), setSelW(null))}
                onChange={() => (setPickFor({ i: selW }), setSheet('picker'))}
                onRemove={() => (store.set({ wid: removeWidget(st.wid, selW) }), setSheet(null), setSelW(null))}
              />
            ) : null}
          </Sheet>
          <Sheet open={sheet === 'picker'} onClose={() => (setSheet(null), setSelW(null))} kb={kb}>
            <Picker wid={st.wid} skip={pickFor.i ?? -1} change={pickFor.i != null} onPick={pickWidget} />
          </Sheet>
          <Sheet open={sheet === 'tasks'} onClose={() => setSheet(null)} kb={kb}>
            <TasksSheet
              tasks={st.tasks}
              onTick={toggleTask}
              onRemove={i => store.set(s => ({ tasks: s.tasks.filter((_, j) => j !== i) }))}
              onAdd={t => st.tasks.length < 5 && store.set(s => ({ tasks: [...s.tasks, [t.replace(/\s+/g, ' ').slice(0, 40), false] as Task] }))}
            />
          </Sheet>
          {!st.done ? <Onboarding apps={apps} access={notif.access} wall={wallC} d={d} onFinish={finish} /> : null}
          {carry.ghost}
        </View>
      </CarryProvider>
      </LayoutCtx.Provider>
    </ThemeCtx.Provider>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Launcher />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
