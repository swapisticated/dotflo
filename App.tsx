import React, { Profiler, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { count, log, onRender, sinceStart, timed, watch } from './src/lib/perf';

watch();
import { AppState, BackHandler, DeviceEventEmitter, Keyboard, PanResponder, StatusBar, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { type Task } from './src/lib/faces';
import { dateShort, polar, sig, type Data, type Fav } from './src/lib/instr';
import { findCode, type Item, type PillKey, type Tick } from './src/lib/pill';
import { SETNAMES, limit, rowsFor, usedRows, addWidget, copySet, drop, moveTo, nameOf as widName, removeWidget, replaceWidget, resize, setOf, type Kind, type SetName } from './src/lib/widgets';
import { Notifs, Sys, askCalendar, askContacts, askLocation, hasContacts, preloadIcons, useApps, useEvents, useNotif, useStatus, useWall, useWeather } from './src/lib/native';
import { nameOf, type AppInfo } from './src/lib/search';
import * as store from './src/lib/store';
import { makeTheme } from './src/lib/theme';
import { Drawer } from './src/ui/Drawer';
import { Home, type Slot } from './src/ui/Home';
import { TASK_ROW, TASK_TOP, faderAt, type Drag } from './src/ui/Instruments';
import { LayoutCtx, ThemeCtx, gesture, touch, useMakeLayout } from './src/ui/kit';
import { Options, type Page } from './src/ui/Options';
import { Gallery, HomeMenu, pickWallpaper } from './src/ui/Gallery';
import { KIND, sz } from './src/lib/widgets';
import { LivePill } from './src/ui/Pill';
import type { Mark } from './src/ui/Clock';
import { Onboarding } from './src/ui/Onboarding';
import { Pop, type PopItem } from './src/ui/Pop';
import { type Choices } from './src/lib/setup';
import { IconPack, MessageSheet, Settings, Sheet, TasksSheet } from './src/ui/Sheets';
import { Picker, WidgetSheet } from './src/ui/Edit';

type Sheeted = null | 'settings' | 'icons' | 'message' | 'tasks' | 'widget' | 'picker' | 'options' | 'gallery';
// the picker adds at a free cell {c, r}, replaces widget {i}, or adds at the first free place {}
type PickFor = { c?: number; r?: number; i?: number };
type Drawn = { open: boolean; typing: boolean; pick: Slot | null; rename: AppInfo | null };
const CLOSED: Drawn = { open: false, typing: false, pick: null, rename: null };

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
  const wallC = useWall();
  const theme = useMemo(() => makeTheme(st.dark, st.acc, st.scheme, wallC, st.wall), [st.dark, st.acc, st.scheme, wallC, st.wall]);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const layout = useMakeLayout(size);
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
  const [page, setPage] = useState<Page>('home'); // the page of the options sheet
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
  // rows open for widgets, from the apps on the home
  limit.rows = rowsFor(st.tray.reduce((n, a, i) => (a ? i + 1 : n), 0), st.cols);

  const say = (a: string, b: string) => {
    setNotice([a, b]);
    setTimeout(() => setNotice(null), 1600);
  };

  // ----- first run: put the system's own dock and camera in the dock -----
  const finish = useCallback(async (c: Choices) => {
    const [ph, cam] = await Promise.all([Sys.defaultApp('phone'), Sys.defaultApp('camera')]);
    store.set({
      done: true,
      tray: Array.from({ length: 16 }, (_, i) => c.tray[i] ?? null),
      dock: [ph ?? null, cam ?? null],
      acc: c.acc,
      scheme: 'wall',
      auto: c.auto,
      icons: c.icons,
      msg: c.notif === true,
      people: c.contacts === true,
      loc: c.loc === true,
    });
  }, []);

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
        return access ? Notifs.togglePlay() : Sys.openNotificationAccessSettings();
      case 'message':
        return !access ? Sys.openNotificationAccessSettings() : unread ? setSheet('message') : say('Messages', 'nothing new');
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
        return openOptions('home');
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
  const openOptions = (pg: Page) => {
    setPillOpen(false);
    setPage(pg);
    setSheet('options');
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
      : x.k === 'clock' ? [go(`change to ${st.clock === 'dots' ? 'flip' : 'dots'}`, () => store.set({ clock: st.clock === 'dots' ? 'flap' : 'dots' })), go('change the line under it', () => openOptions('pill'))]
      : x.k === 'alarm' ? [go('open alarms', () => Sys.openClock(false))]
      : x.k === 'battery' ? [go('battery settings', () => Sys.openBattery?.())]
      : x.k === 'message' && unread ? [go('read and reply', () => setSheet('message'))]
      : x.k === 'words' ? [go('edit text', () => openOptions('pill'))]
      : x.k === 'sets' ? [go('choose a layout', () => openOptions('home'))]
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
    if (st.icons === 'plain' && apps.length) {
      preloadIcons(apps, st.pack);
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
  const pan = useRef(
    PanResponder.create({
      // two fingers on the home open its menu: on a full home there is no empty place left to hold
      onMoveShouldSetPanResponderCapture: (_, g) =>
        swipe.current.can && !gesture.busy && (g.numberActiveTouches === 2 ? ((two.current = true), true) : g.dy < -14 && Math.abs(g.dy) > Math.abs(g.dx) * 1.5),
      onPanResponderRelease: (_, g) => {
        if (two.current) {
          two.current = false;
          return swipe.current.menu();
        }
        return g.dy < -60 && swipe.current.open(false);
      },
      onPanResponderTerminate: () => (two.current = false),
    }),
  ).current;

  // ----- back and home buttons -----
  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      closeAll();
      return true;
    });
    const home = DeviceEventEmitter.addListener('homePressed', closeAll);
    return () => {
      back.remove();
      home.remove();
    };
  }, [closeAll]);

  if (!ready) {
    return <View style={{ flex: 1, backgroundColor: theme.bg }} />;
  }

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
    <ThemeCtx.Provider value={theme}>
      <LayoutCtx.Provider value={layout}>
        <View style={{ flex: 1, backgroundColor: theme.pic ? 'transparent' : theme.bg }} onLayout={e => {
            const { width, height } = e.nativeEvent.layout;
            setSize(o => (o && o.width === width && o.height === height ? o : { width, height }));
          }} onTouchStart={e => ((touch.x = e.nativeEvent.pageX), (touch.y = e.nativeEvent.pageY))} {...pan.panHandlers}>
          <StatusBar barStyle={st.dark ? 'light-content' : 'dark-content'} />
          <Profiler id="home" onRender={onRender}>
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
            small={sheet === 'options' && page === 'home'}
            tip={st.tip}
            whatsAppPkg={a => !!msg && a.packageName === msg.pkg}
            pill={
              <LivePill
                input={{
                  otp: access ? otp : null,
                  tick: access ? tickMsg : null,
                  msg: msg ? { from: msg.sender, text: msg.lines.at(-1) ?? '' } : null,
                  unread,
                  low,
                  level: status.level,
                  charging: status.charging,
                  timerEnd: timerLeft ? timerEnd : 0,
                  alarm: status.alarm,
                  torch,
                  lives: access ? notif.live : [],
                }}
                media={media}
                opt={st.pill}
                fx={fx}
                active={!drawer.open && !sheet && !pop && !wpop}
                open={pillOpen}
                onOpen={setPillOpen}
                onCalm={() => openDrawer(true)}
                onHold={() => openOptions('pill')}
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
            onEditSettings={() => setSheet('settings')}
            onAddWidget={() => (setPickFor({}), setSheet('picker'))}
          />
          </Profiler>
          <Profiler id="app list" onRender={onRender}>
          <Drawer
            onLook={() => setSheet('icons')}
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
          <Sheet open={sheet === 'settings'} onClose={() => setSheet(null)} kb={kb}>
            <Settings
              dark={st.dark}
              acc={st.acc}
              auto={st.auto}
              msg={st.msg}
              msgAllowed={notif.access}
              people={st.people}
              icons={st.icons}
              onIcons={v => store.set({ icons: v })}
              onCustomise={() => setSheet('icons')}
              onDark={v => store.set({ dark: v })}
              onAcc={c => store.set({ acc: c })}
              onAuto={v => store.set({ auto: v })}
              onMsg={v => {
                store.set({ msg: v });
                if (v && !notif.access) {
                  Sys.openNotificationAccessSettings();
                }
              }}
              onSetup={() => (setSheet(null), store.set({ done: false }))}
              onEdit={() => enterEdit()}
              onPeople={async v => {
                if (v && !(await hasContacts()) && !(await askContacts())) {
                  return;
                }
                store.set({ people: v });
              }}
            />
          </Sheet>
          <HomeMenu open={menu} onClose={() => setMenu(false)} onPick={k => (setMenu(false), k === 'widgets' ? (setPickFor({}), setSheet('gallery')) : k === 'wallpaper' ? pickWallpaper() : openOptions(k === 'style' ? 'home' : 'pill'))} />
          <Gallery open={sheet === 'gallery'} wid={st.wid} d={d} onClose={() => setSheet(null)} onPick={pickWidget} />
          <Sheet open={sheet === 'options'} onClose={() => setSheet(null)} kb={kb}>
            <Options
              page={page}
              onPage={setPage}
              kb={kb}
              set={setOf(st.wid)}
              own={setOf(st.wid) === 'own' ? st.wid : st.own}
              onSet={applySet}
              clock={st.clock}
              onClock={c => store.set({ clock: c })}
              scheme={st.scheme}
              onScheme={v => store.set({ scheme: v })}
              wallColours={wallC ? { wall: (st.dark ? wallC.dark : wallC.light).pri, quiet: (st.dark ? wallC.dark : wallC.light).sec } : null}
              acc={st.acc}
              onAcc={c => store.set({ acc: c, scheme: 'fixed' })}
              cols={st.cols}
              onCols={v => (appsFit(st.tray, v) ? store.set({ cols: v }) : say('No room', 'move or remove a widget first'))}
              picture={st.wall}
              onPicture={v => store.set({ wall: v })}
              line={st.line}
              onLine={l => store.set({ line: l })}
              words={st.words}
              onWords={w => store.set({ words: w })}
              onEdit={() => enterEdit()}
              onMore={() => setSheet('settings')}
              pill={st.pill}
              onPill={v => store.set({ pill: v })}
            />
          </Sheet>
          <Sheet open={sheet === 'icons'} onClose={() => setSheet(null)} kb={kb}>
            <IconPack value={st.ip} view={st.view} pack={st.icons} iconPack={st.pack} onIconPack={p => store.set({ pack: p })} onPack={v => store.set({ icons: v })} onView={v => store.set({ view: v })} onChange={ip => store.set({ ip })} />
          </Sheet>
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
          {!st.done ? <Onboarding apps={apps} access={notif.access} onFinish={finish} /> : null}
        </View>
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
