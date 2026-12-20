import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, DeviceEventEmitter, Keyboard, PanResponder, StatusBar, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FACE, facesFor, autoFace, type FaceName, type Task } from './src/lib/faces';
import { Notifs, Sys, hasContacts, askContacts, progress, useApps, useNotif } from './src/lib/native';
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

type Sheeted = null | 'settings' | 'icons' | 'message' | 'tasks';
type Drawn = { open: boolean; typing: boolean; pick: Slot | null; rename: AppInfo | null };
const CLOSED: Drawn = { open: false, typing: false, pick: null, rename: null };

function useKeyboard() {
  const [kb, setKb] = useState(0);
  useEffect(() => {
    const a = Keyboard.addListener('keyboardDidShow', e => setKb(e.endCoordinates.height));
    const b = Keyboard.addListener('keyboardDidHide', () => setKb(0));
    const c = DeviceEventEmitter.addListener('imeHeight', (h: number) => setKb(h));
    return () => {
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

  const [mode, setMode] = useState<FaceName>('time');
  const [drawer, setDrawer] = useState<Drawn>(CLOSED);
  const [sheet, setSheet] = useState<Sheeted>(null);
  const [pop, setPop] = useState<null | { app: AppInfo; slot: Slot; shortcuts: { id: string; label: string }[] }>(null);
  const [notice, setNotice] = useState<[string, string] | null>(null);
  const [tick, setTick] = useState(0);
  const [eq, setEq] = useState<number[]>(Array(27).fill(1));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    store.load().then(() => setReady(true));
  }, []);

  // ----- what the display knows -----
  const access = notif.access && st.msg;
  const msg = access ? notif.messages[0] : undefined;
  const unread = access ? notif.messages.length : 0;
  const media = access ? notif.media : null;
  const playing = !!media?.playing;
  const weather = null;
  const faces = facesFor(!!weather);

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (playing && mode === 'music') {
      setEq(Array.from({ length: 27 }, () => 1 + ((Math.random() * 9) | 0)));
    } else if (mode === 'music') {
      setEq(Array(27).fill(1));
    }
  }, [tick, playing, mode]);

  // the field moves by itself: message, then music, then time
  useEffect(() => {
    if (st.auto) {
      setMode(autoFace(unread, playing, access));
    }
  }, [st.auto, unread, playing, access]);

  const minute = Math.floor(Date.now() / 15000);
  const base = useMemo(
    () => ({
      now: new Date(),
      tasks: st.tasks,
      playing,
      title: media?.title ?? '',
      artist: media?.artist ?? '',
      progress: progress(media, Date.now()),
      eq,
      unread,
      sender: msg?.sender ?? '',
      last: msg?.lines.at(-1) ?? '',
      access,
      weather,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [st.tasks, playing, media?.title, media?.artist, eq, unread, msg, access, minute, playing ? tick : 0],
  );
  const face = FACE[mode](base);
  const shown = notice ?? [face.line1, face.line2];
  const shownFace = notice ? { ...face, line1: notice[0], line2: notice[1] } : face;
  void shown;

  const say = (a: string, b: string) => {
    setNotice([a, b]);
    setTimeout(() => setNotice(null), 1600);
  };

  // ----- first run: put the system's own dock and camera in the dock -----
  const finish = useCallback(async (c: Choices) => {
    const [ph, cam] = await Promise.all([Sys.defaultApp('phone'), Sys.defaultApp('camera')]);
    store.set({
      done: true,
      tray: [0, 1, 2, 3].map(i => c.tray[i] ?? null),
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
    Keyboard.dismiss();
  }, []);

  // opens at once: no animation, no wait
  const launch = (a: AppInfo) => {
    store.set(s => ({ use: { ...s.use, [a.packageName]: (s.use[a.packageName] ?? 0) + 1 } }));
    Sys.launchApp(a.packageName, a.className).catch(err => console.warn('dotflo: launch failed', err));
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

  const step = (d: 1 | -1) => setMode(m => faces[(faces.indexOf(m) + d + faces.length) % faces.length]);

  const tapField = (row: number) => {
    if (mode === 'tasks') {
      const i = Math.floor((row - 2) / 3);
      if (row >= 2 && st.tasks[i]) {
        toggleTask(i);
      }
    } else if (mode === 'music') {
      Notifs.togglePlay();
    } else if (mode === 'message') {
      unread ? setSheet('message') : step(1);
    } else {
      step(1);
    }
  };

  const openDrawer = (typing: boolean, pick: Slot | null = null) => setDrawer({ open: true, typing, pick, rename: null });

  // swipe up anywhere on home opens the app list
  const swipe = useRef({ open: (_t: boolean) => {}, can: true });
  swipe.current.open = t => openDrawer(t);
  swipe.current.can = !drawer.open && !sheet && !pop;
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
        <View style={{ flex: 1, backgroundColor: theme.bg }} onLayout={e => setSize(e.nativeEvent.layout)} {...pan.panHandlers}>
          <StatusBar translucent backgroundColor="transparent" barStyle={st.dark ? 'light-content' : 'dark-content'} />
          <Home
            face={shownFace}
            faceName={mode}
            faceNo={faces.indexOf(mode) + 1}
            faceCount={faces.length}
            tray={trayApps}
            dock={dockApps}
            unread={unread}
            playing={playing}
            bars={playing ? Array.from({ length: 12 }, () => 1 + ((Math.random() * 3) | 0)) : []}
            caption={media ? [media.title, media.artist] : null}
            heldSlot={pop ? slotName(pop.slot) : null}
            dimmed={!!pop}
            onTapField={tapField}
            onHoldField={() => setSheet('tasks')}
            onSwipeField={step}
            onDisc={() => media && Notifs.togglePlay()}
            onApp={launch}
            onHoldApp={(a, slot) => holdApp(a, slot)}
            onAdd={slot => openDrawer(false, slot)}
            onPill={() => openDrawer(true)}
            onEmptyHold={() => setSheet('settings')}
            whatsAppPkg={a => !!msg && a.packageName === msg.pkg}
          />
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
            unreadPkg={a => !!msg && a.packageName === msg.pkg}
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
              onPeople={async v => {
                if (v && !(await hasContacts()) && !(await askContacts())) {
                  return;
                }
                store.set({ people: v });
              }}
            />
          </Sheet>
          <Sheet open={sheet === 'icons'} onClose={() => setSheet(null)} kb={kb}>
            <IconPack value={st.ip} view={st.view} onView={v => store.set({ view: v })} onChange={patch => store.set(s => ({ ip: { ...s.ip, ...patch } }))} />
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
