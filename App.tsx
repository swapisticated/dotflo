import React, { Profiler, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { count, log, onRender, sinceStart, timed, watch } from './src/lib/perf';

watch();
import { AppState, BackHandler, DeviceEventEmitter, Keyboard, PanResponder, StatusBar, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { type Task } from './src/lib/faces';
import { addWidget, drop, moveTo, removeWidget, render, replaceWidget, resize, sz, type Kind, type WInput } from './src/lib/widgets';
import { Notifs, Sys, hasContacts, askContacts, preloadIcons, useApps, useNotif } from './src/lib/native';
import { nameOf, type AppInfo } from './src/lib/search';
import * as store from './src/lib/store';
import { makeTheme } from './src/lib/theme';
import { Drawer } from './src/ui/Drawer';
import { Home, type Slot } from './src/ui/Home';
import { LayoutCtx, ThemeCtx, useMakeLayout } from './src/ui/kit';
import { Onboarding } from './src/ui/Onboarding';
import { Pop, type PopItem } from './src/ui/Pop';
import { type Choices } from './src/lib/setup';
import { IconPack, MessageSheet, Settings, Sheet, TasksSheet } from './src/ui/Sheets';
import { Picker, WidgetSheet } from './src/ui/Edit';

type Sheeted = null | 'settings' | 'icons' | 'message' | 'tasks' | 'widget' | 'picker';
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
  const theme = useMemo(() => makeTheme(st.dark, st.acc), [st.dark, st.acc]);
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
  const weather = null; // no forecast source yet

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
        setTick(n => n + 1);
        next();
      }, wait + 15);
    };
    next();
    return () => clearTimeout(id);
  }, [timerEnd]);

  const now = new Date();
  const timerLeft = timerEnd > now.getTime() ? Math.ceil((timerEnd - now.getTime()) / 1000) : 0;
  const input: WInput = {
    now,
    h24: true,
    unit: 'C',
    weather,
    loc: st.loc,
    tasks: st.tasks,
    access,
    unread,
    senders: access ? new Set(notif.messages.map(m => m.sender)).size : 0,
    sender: msg?.sender ?? '',
    playing,
    torch,
    timerLeft,
    tmin: st.tmin,
  };
  // tick makes the minute and the timer move
  void tick;
  const outs = st.wid.map(x => render(x, input));

  // the headline follows what is live: a message, a running timer, a song, otherwise the date
  const live = !st.auto ? 'date' : unread ? 'message' : timerLeft ? 'timer' : playing ? 'music' : 'date';
  const senders = input.senders;
  const head: [string, string] =
    live === 'message'
      ? [(msg?.sender ?? '') + (senders > 1 ? ` +${senders - 1}` : ''), msg?.lines.at(-1) ?? '']
      : live === 'timer'
        ? ['Timer', `${(timerLeft / 60) | 0} min ${timerLeft % 60} s left`]
        : live === 'music'
          ? [media?.title ?? '', media?.artist ?? '']
          : [now.toLocaleDateString('en', { weekday: 'long' }), now.toLocaleDateString('en', { month: 'long', day: 'numeric' })];
  const tag = edit || live === 'date' ? null : live === 'music' ? 'playing' : live;
  const editHead: [string, string] = mv != null && st.wid[mv] ? [`Move the ${st.wid[mv].k}`, 'tap a free spot'] : ['Edit home', 'tap or drag'];

  const say = (a: string, b: string) => {
    setNotice([a, b]);
    setTimeout(() => setNotice(null), 1600);
  };

  // ----- first run: put the system's own dock and camera in the dock -----
  const finish = useCallback(async (c: Choices) => {
    const [ph, cam] = await Promise.all([Sys.defaultApp('phone'), Sys.defaultApp('camera')]);
    store.set({
      done: true,
      tray: [0, 1, 2, 3, 4, 5, 6, 7].map(i => c.tray[i] ?? null),
      dock: [ph ?? null, cam ?? null],
      acc: c.acc,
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

  const setSlot = (slot: Slot, pkg: string | null) =>
    store.set(s => {
      const arr = (slot.kind === 't' ? s.tray : s.dock).slice();
      arr[slot.i] = pkg;
      return slot.kind === 't' ? { tray: arr } : { dock: arr };
    });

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

  const tapWidget = (i: number) => {
    const x = st.wid[i];
    log(`tap ${x.k} widget`);
    if (edit) {
      setMv(null);
      setSelW(i);
      return setSheet('widget');
    }
    switch (x.k) {
      case 'time':
        return Sys.openClock(false);
      case 'month':
        return Sys.openCalendar();
      case 'day':
      case 'tasks':
        return setSheet('tasks');
      case 'weather':
        return say('Weather', st.loc ? 'no forecast source yet' : 'location is off');
      case 'music':
        return access ? Notifs.togglePlay() : Sys.openNotificationAccessSettings();
      case 'message':
        return !access ? Sys.openNotificationAccessSettings() : unread ? setSheet('message') : say('Messages', 'nothing new');
      case 'torch':
        return Sys.torch(!torch).then(on => setTorch(!!on));
      case 'timer':
        return timerLeft ? Sys.openClock(true) : startTimer(st.tmin);
    }
  };

  // a hold gives the widget's own actions
  const holdWidget = (i: number) => {
    const x = st.wid[i];
    if (x.k === 'timer') {
      setWpop([
        ...[5, 10, 25].map(m => ({ label: `${m} min`, onPress: () => (setWpop(null), startTimer(m)) })),
        { label: 'open clock', outline: true, onPress: () => (setWpop(null), Sys.openClock(true)) },
      ]);
    } else if (x.k === 'music' && access) {
      setWpop([{ label: playing ? 'pause' : 'play', onPress: () => (setWpop(null), Notifs.togglePlay()) }, editItem(i)]);
    } else {
      setWpop([editItem(i)]);
    }
  };
  const editItem = (i: number): PopItem => ({ label: 'edit home', outline: true, onPress: () => (setWpop(null), enterEdit(i)) });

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
  const save = (w: ReturnType<typeof resize>, why: string) => (w ? (store.set({ wid: w }), true) : (noRoom(why), false));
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

  // a sideways swipe moves the widget to its next level
  const swipeWidget = (i: number, d: 1 | -1) =>
    store.set(s => ({
      wid: s.wid.map((x, j) => {
        const n = j === i && x.k === 'day' && sz(x) === '2x2' ? 4 : 0;
        return n ? { ...x, l: ((x.l ?? 0) + d + n) % n } : x;
      }),
    }));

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
  const latest = useRef({ tapWidget, holdWidget, swipeWidget, dropWidget });
  latest.current = { tapWidget, holdWidget, swipeWidget, dropWidget };
  const onWidget = useCallback((i: number) => latest.current.tapWidget(i), []);
  const onHoldWidget = useCallback((i: number) => latest.current.holdWidget(i), []);
  const onSwipeWidget = useCallback((i: number, d: 1 | -1) => latest.current.swipeWidget(i, d), []);
  const onDropWidget = useCallback((i: number, dc: number, dr: number) => latest.current.dropWidget(i, dc, dr), []);

  const openDrawer = (typing: boolean, pick: Slot | null = null) => setDrawer({ open: true, typing, pick, rename: null });

  // swipe up anywhere on home opens the app list
  const swipe = useRef({ open: (_t: boolean) => {}, can: true });
  swipe.current.open = t => openDrawer(t);
  swipe.current.can = !drawer.open && !sheet && !pop && !wpop && !edit;
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => swipe.current.can && g.dy < -14 && Math.abs(g.dy) > Math.abs(g.dx) * 1.5,
      onPanResponderRelease: (_, g) => g.dy < -60 && swipe.current.open(false),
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
      { label: 'change app', outline: true, onPress: () => (setPop(null), openDrawer(false, pop.slot)) },
      { label: 'remove', outline: true, onPress: () => (setSlot(pop.slot, null), setPop(null)) },
      { label: 'app info', outline: true, onPress: () => (Sys.openAppInfo(a.packageName), setPop(null)) },
    ];
  };

  return (
    <ThemeCtx.Provider value={theme}>
      <LayoutCtx.Provider value={layout}>
        <View style={{ flex: 1, backgroundColor: theme.bg }} onLayout={e => {
            const { width, height } = e.nativeEvent.layout;
            setSize(o => (o && o.width === width && o.height === height ? o : { width, height }));
          }} {...pan.panHandlers}>
          <StatusBar barStyle={st.dark ? 'light-content' : 'dark-content'} />
          <Profiler id="home" onRender={onRender}>
          <Home
            head={notice ?? (edit ? editHead : head)}
            tag={notice ? null : tag}
            wid={st.wid}
            outs={outs}
            title={media?.title ?? ''}
            tray={trayApps}
            dock={dockApps}
            unread={unread}
            playing={playing}
            bars={playing ? Array.from({ length: 12 }, () => 1 + ((Math.random() * 3) | 0)) : []}
            heldSlot={pop ? slotName(pop.slot) : null}
            dimmed={!!pop || !!wpop}
            onWidget={onWidget}
            onHoldWidget={onHoldWidget}
            onSwipeWidget={onSwipeWidget}
            onApp={launch}
            onHoldApp={(a, slot) => holdApp(a, slot)}
            onAdd={slot => openDrawer(false, slot)}
            onPill={() => openDrawer(true)}
            onEmptyHold={() => enterEdit()}
            whatsAppPkg={a => !!msg && a.packageName === msg.pkg}
            edit={edit}
            sel={sheet === 'widget' ? selW : null}
            mv={mv}
            onCell={tapCell}
            onDrop={onDropWidget}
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
            kb={kb}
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
            <Pop side="center" bottom={Math.max(30 * layout.s, layout.bottom + 14 * layout.s) + 68 * layout.s} onClose={() => setWpop(null)} items={wpop} />
          ) : null}
          {pop ? (
            <Pop
              side={pop.slot.kind === 'd' ? (pop.slot.i === 0 ? 'left' : 'right') : 'center'}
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
