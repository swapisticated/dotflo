import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Pressable, Text, TextInput, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { strip } from '../lib/dots';
import type { Data } from '../lib/instr';
import { Sys, askCalendar, askContacts, askLocation } from '../lib/native';
import type { AppInfo } from '../lib/search';
import { set as saveStore } from '../lib/store';
import { ALLOW, LAYOUTS, MORE, STEPS, colours, emptyChoices, said, suggestTray, turn, type Allow, type Choices, type More } from '../lib/setup';
import { SANS, makeTheme, type WallColors } from '../lib/theme';
import { ROWS, SETS } from '../lib/widgets';
import { DOCK, RestDots } from './Field';
import { Instrument } from './Instruments';
import { AppButton, Ic, LayoutCtx, ThemeCtx, useLayout, useTheme, type IconName } from './kit';

type Props = {
  apps: AppInfo[];
  access: boolean; // notification access, as android has it now
  wall: WallColors | null; // the wallpaper's colours, when android gives them
  d: Data; // what the widgets show, for the small home
  onFinish: (c: Choices) => void;
};
type Knob = 'dark' | 'colour' | 'icons' | 'layout';

/**
 * the first run (design/onboarding.html). four screens, each mostly empty: a small label in two corners, one large
 * word, and at the foot the launcher's own dock, whose pill shows the four steps in dots and whose round keys go back
 * and on. what is chosen is seen at once: the whole thing is drawn in the theme and colour picked so far.
 */
export function Onboarding({ apps, access, wall, d, onFinish }: Props) {
  const [c, setC] = useState<Choices>(() => emptyChoices(!!wall));
  const [n, setN] = useState(0);
  const [knob, setKnob] = useState<Knob>('colour');
  const [used, setUsed] = useState(false); // usage access is given
  const [swap, setSwap] = useState<number | null>(null); // which of the four apps is being changed
  // the small home's widgets show something, whatever has been allowed so far: made-up readings, said so nowhere
  // because nobody takes "16 degrees" in a picture this size for the weather outside
  const shown = useMemo<Data>(
    () => ({
      ...d,
      loc: true,
      weather: { temp: 16, lo: 14, hi: 26, text: 'mostly clear', sky: 'clear', tomorrow: null },
      cal: true,
      access: true,
      media: { title: 'night drive', artist: 'lowfi radio', playing: false, duration: 232000, position: 102000, age: 0, speed: 0, at: 0 },
      unread: 1,
      sender: 'maya',
      last: 'see you at seven',
      level: d.level < 0 ? 64 : d.level,
    }),
    [d],
  );
  const [stuck, setStuck] = useState(false); // notification access was asked for and not given
  const cols = colours(!!wall);
  const col = cols[Math.min(c.colour, cols.length - 1)];
  const theme = useMemo(() => makeTheme(c.dark, col.acc, col.scheme, wall, false), [c.dark, col.acc, col.scheme, wall]);

  // the four apps of the home, suggested once the phone's apps are known
  useEffect(() => {
    if (!c.tray.length && apps.length) {
      setC(x => ({ ...x, tray: suggestTray(apps.map(a => a.packageName)) }));
    }
  }, [apps, c.tray.length]);

  const done = useRef(false);
  const finish = (x: Choices) => {
    if (!done.current) {
      done.current = true;
      onFinish(x);
    }
  };
  const live = useRef({ c, n });
  live.current = { c, n };

  // the last screen: android's own question about the home app opens by itself. whatever is answered, the home
  // comes next. when dotflo is the home app already there is nothing to ask
  const asked = useRef(false);
  useEffect(() => {
    if (n !== 3 || asked.current) {
      return;
    }
    asked.current = true;
    Sys.isDefaultHome()
      .then(is => (is ? finish(live.current.c) : Sys.requestDefaultHome()))
      .catch(() => {});
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps

  // coming back from one of android's screens: read what happened there
  const wants = useRef(false); // the notification access page was opened from here
  useEffect(() => {
    const sub = AppState.addEventListener('change', async st => {
      if (st !== 'active') {
        return;
      }
      if (live.current.n === 3 && asked.current) {
        return finish(live.current.c);
      }
      if (wants.current) {
        wants.current = false;
        const on = await Sys.hasNotificationAccess().catch(() => false);
        setC(x => ({ ...x, msg: on }));
        // on android 13 and later an app that did not come from a shop has that switch greyed out until
        // "allow restricted settings" is chosen on its app info page. said under the list when this happens
        setStuck(!on);
      }
      Sys.screenTime?.().then(v => setUsed(typeof v === 'number' && v >= 0)).catch(() => {});
    });
    return () => sub.remove();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const allow = async (k: Allow) => {
    if (c[k]) {
      return setC(x => ({ ...x, [k]: false })); // off again: the launcher will not use it
    }
    if (k === 'msg') {
      if (access || (await Sys.hasNotificationAccess().catch(() => false))) {
        return setC(x => ({ ...x, msg: true }));
      }
      wants.current = true;
      return Sys.openNotificationAccessSettings();
    }
    const ok = await (k === 'loc' ? askLocation() : k === 'cal' ? askCalendar() : askContacts()).catch(() => false);
    setC(x => ({ ...x, [k]: ok }));
  };

  return (
    <ThemeCtx.Provider value={theme}>
      <Body
        n={n}
        c={c}
        apps={apps}
        d={shown}
        knob={knob}
        used={used}
        stuck={stuck}
        onMore={k => (k === 'used' ? Sys.openUsageAccess?.() : Sys.openAccessibilitySettings?.())}
        onInfo={() => Sys.openAppInfo('com.dotflo')}
        wall={!!wall}
        onTurn={k => {
          setKnob(k);
          const to = turn(c, k, !!wall);
          setC(to);
          // the kind of icon is saved at once: the small home draws its apps with the saved one
          k === 'icons' && saveStore({ icons: to.icons });
        }}
        onAllow={allow}
        onApp={setSwap}
        onBack={() => setN(x => Math.max(0, x - 1))}
        onNext={() => (n === 3 ? finish(c) : setN(n + 1))}
      />
      {swap != null ? (
        <Which
          apps={apps}
          onClose={() => setSwap(null)}
          onPick={pkg => {
            // the app takes that place; if it was one of the four already, the two change places
            setC(x => {
              const tray = x.tray.slice();
              const was = tray.indexOf(pkg);
              was >= 0 && (tray[was] = tray[swap] ?? '');
              tray[swap] = pkg;
              return { ...x, tray: tray.filter(Boolean) };
            });
            setSwap(null);
          }}
        />
      ) : null}
    </ThemeCtx.Provider>
  );
}

/**
 * which app: a field to type in and the six best answers. no long list to scroll: a phone has a few hundred apps, and
 * a name is found faster by its first letters
 */
function Which({ apps, onPick, onClose }: { apps: AppInfo[]; onPick: (pkg: string) => void; onClose: () => void }) {
  const t = useTheme();
  const { s, top } = useLayout();
  const [q, setQ] = useState('');
  const found = useMemo(() => {
    const k = q.trim().toLowerCase();
    const by = (a: AppInfo) => a.name.toLowerCase();
    const list = k ? apps.filter(a => by(a).includes(k)).sort((a, b) => Number(by(b).startsWith(k)) - Number(by(a).startsWith(k)) || by(a).localeCompare(by(b))) : apps.slice().sort((a, b) => by(a).localeCompare(by(b)));
    return list.slice(0, 6);
  }, [apps, q]);
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: t.bg, paddingTop: top + 20 * s, paddingHorizontal: 16 * s }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 * s }}>
        <TextInput autoFocus value={q} onChangeText={setQ} placeholder="which app" placeholderTextColor={t.mut} accessibilityLabel="which app" selectionColor={t.acc} style={{ flex: 1, height: 56 * s, borderRadius: 28 * s, backgroundColor: t.sf, paddingHorizontal: 22 * s, fontFamily: SANS, fontSize: 17 * s, color: t.ink }} />
        <Pressable accessibilityRole="button" accessibilityLabel="close" onPress={onClose} style={{ width: 56 * s, height: 56 * s, borderRadius: 28 * s, backgroundColor: t.sf, alignItems: 'center', justifyContent: 'center' }}>
          <Ic name="close" size={20 * s} color={t.ink} />
        </Pressable>
      </View>
      <View style={{ marginTop: 12 * s, gap: 2 * s }}>
        {found.map(a => (
          <Pressable key={a.packageName} accessibilityRole="button" accessibilityLabel={a.name} onPress={() => onPick(a.packageName)} style={({ pressed }) => ({ height: 56 * s, borderRadius: 20 * s, backgroundColor: pressed ? t.sf : 'transparent', flexDirection: 'row', alignItems: 'center', gap: 14 * s, paddingHorizontal: 10 * s })}>
            <AppButton app={a} size={38} tile onPress={() => onPick(a.packageName)} />
            <Text numberOfLines={1} style={{ flex: 1, fontFamily: SANS, fontSize: 16 * s, color: t.ink }}>{a.name.toLowerCase()}</Text>
          </Pressable>
        ))}
        {!found.length ? <Text style={{ marginTop: 14 * s, marginLeft: 12 * s, fontFamily: SANS, fontSize: 14 * s, color: t.mut }}>no app by that name</Text> : null}
      </View>
    </View>
  );
}

type BodyProps = { n: number; c: Choices; apps: AppInfo[]; d: Data; knob: Knob; used: boolean; stuck: boolean; wall: boolean; onTurn: (k: Knob) => void; onAllow: (k: Allow) => void; onApp: (i: number) => void; onMore: (k: More) => void; onInfo: () => void; onBack: () => void; onNext: () => void };

function Body({ n, c, apps, d, knob, used, stuck, wall, onTurn, onAllow, onApp, onMore, onInfo, onBack, onNext }: BodyProps) {
  const t = useTheme();
  const { s, top, bottom } = useLayout();
  const word = STEPS[n];
  const big = n === 0 || n === 3;
  const line = n === 0 ? 'a home screen made of dots.' : 'android asks which home app to use. choose dotflo.';
  const sw = said(c, knob, wall);
  const ICON: Record<Allow | More, IconName> = { msg: 'reply', loc: 'pin', cal: 'cal', people: 'person', used: 'timer', lock: 'shield' };
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: t.bg }}>
      <Text style={{ position: 'absolute', left: 24 * s, top: top + 20 * s, fontFamily: SANS, fontSize: 12 * s, color: t.mut }}>dotflo</Text>
      <Text accessibilityLabel={`step ${n + 1} of 4`} style={{ position: 'absolute', right: 24 * s, top: top + 20 * s, fontFamily: SANS, fontSize: 12 * s, color: t.mut }}>{`${n + 1} / 4`}</Text>

      {big ? (
        <View style={{ position: 'absolute', left: 22 * s, right: 22 * s, top: top + 224 * s }}>
          <Text style={{ fontFamily: SANS, fontSize: 92 * s, lineHeight: 96 * s, letterSpacing: -4.5 * s, color: t.ink, includeFontPadding: false }}>{word}</Text>
          <Text style={{ marginTop: 10 * s, marginLeft: 4 * s, width: 290 * s, fontFamily: SANS, fontSize: 17 * s, lineHeight: 23 * s, color: t.mut }}>{line}</Text>
        </View>
      ) : n === 1 ? (
        <>
          <Text style={{ position: 'absolute', left: 22 * s, top: top + 52 * s, fontFamily: SANS, fontSize: 54 * s, lineHeight: 58 * s, letterSpacing: -2.6 * s, color: t.ink, includeFontPadding: false }}>{word}</Text>
          <Mini c={c} apps={apps} d={d} top={top + 140 * s} onApp={onApp} />
          <Text style={{ position: 'absolute', left: 0, right: 0, top: top + 466 * s, textAlign: 'center', fontFamily: SANS, fontSize: 12.5 * s, color: t.mut }}>tap one of the four apps to change it</Text>
          {/* four round keys: a tap moves that choice on by one */}
          <View style={{ position: 'absolute', left: 0, right: 0, top: top + 502 * s, flexDirection: 'row', justifyContent: 'center', gap: 14 * s }}>
            {(['dark', 'colour', 'icons', 'layout'] as Knob[]).map(k => (
              <Key key={k} on={knob === k} label={said(c, k, wall).join(', ')} onPress={() => onTurn(k)}>
                {ink => (k === 'dark' ? c.dark ? <Ic name="moon" size={20 * s} color={ink} /> : <Sun size={20 * s} color={ink} /> : k === 'colour' ? <View style={{ width: 18 * s, height: 18 * s, borderRadius: 9 * s, backgroundColor: knob === k && t.acc === t.ink ? ink : t.acc }} /> : k === 'icons' ? <Ic name={c.icons === 'line' ? 'grid' : 'home'} size={20 * s} color={ink} /> : <Ic name="dock" size={20 * s} color={ink} />)}
              </Key>
            ))}
          </View>
          <Text style={{ position: 'absolute', left: 0, right: 0, top: top + 570 * s, textAlign: 'center', fontFamily: SANS, fontSize: 15 * s, color: t.ink }}>
            {sw[0]} <Text style={{ color: t.mut }}>{sw[1]}</Text>
          </Text>
        </>
      ) : (
        // everything the launcher may ever ask for, in one list: what it is, what it gives, what android calls it, and
        // a key to switch it on. (it was four unlabelled round keys here, and two more things were asked for later,
        // without a word, in other places: "the permission asking is very weird", "scattered")
        <>
          <Text style={{ position: 'absolute', left: 22 * s, top: top + 46 * s, fontFamily: SANS, fontSize: 44 * s, lineHeight: 48 * s, letterSpacing: -2 * s, color: t.ink, includeFontPadding: false }}>{word}</Text>
          <Text style={{ position: 'absolute', left: 24 * s, right: 24 * s, top: top + 98 * s, fontFamily: SANS, fontSize: 13.5 * s, lineHeight: 18 * s, color: t.mut }}>all optional. nothing read leaves the phone.</Text>
          <View style={{ position: 'absolute', left: 16 * s, right: 16 * s, top: top + 132 * s, gap: 4 * s }}>
            {(Object.keys(ALLOW) as Allow[]).map(k => (
              <Ask key={k} icon={ICON[k]} words={ALLOW[k]} on={c[k]} act={c[k] ? 'on' : 'allow'} onPress={() => onAllow(k)} />
            ))}
            {(Object.keys(MORE) as More[]).map(k => (
              <Ask key={k} icon={ICON[k]} words={MORE[k]} on={k === 'used' && used} act={k === 'used' && used ? 'on' : 'open'} onPress={() => onMore(k)} />
            ))}
          </View>
          {stuck ? (
            <Pressable accessibilityRole="button" onPress={onInfo} style={{ position: 'absolute', left: 24 * s, right: 24 * s, top: top + 592 * s }}>
              <Text style={{ fontFamily: SANS, fontSize: 12.5 * s, lineHeight: 17 * s, color: t.lab }}>
                messages: the switch was grey? open <Text style={{ color: t.ink }}>app info</Text>, the three dots, "allow restricted settings", then try again.
              </Text>
            </Pressable>
          ) : null}
        </>
      )}

      <Foot step={n + 1} bottom={bottom + 30 * s} onBack={onBack} onNext={onNext} />
    </View>
  );
}

/** one thing that may be allowed: what it is, what it gives, what android calls it, and its key */
function Ask({ icon, words, on, act, onPress }: { icon: IconName; words: [string, string, string]; on: boolean; act: string; onPress: () => void }) {
  const t = useTheme();
  const { s } = useLayout();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${words[0]}, ${act}`} accessibilityState={{ selected: on }} onPress={onPress} style={{ minHeight: 70 * s, borderRadius: 22 * s, backgroundColor: t.sf, flexDirection: 'row', alignItems: 'center', paddingLeft: 14 * s, paddingRight: 12 * s, paddingVertical: 9 * s, gap: 12 * s }}>
      <View style={{ width: 36 * s, height: 36 * s, borderRadius: 18 * s, backgroundColor: t.key, alignItems: 'center', justifyContent: 'center' }}>
        <Ic name={icon} size={17 * s} color={t.ink} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: SANS, fontSize: 15.5 * s, fontWeight: '600', color: t.ink, includeFontPadding: false }}>{words[0]}</Text>
        <Text style={{ marginTop: 2 * s, fontFamily: SANS, fontSize: 12.5 * s, lineHeight: 16 * s, color: t.lab }}>{words[1]}</Text>
        <Text style={{ fontFamily: SANS, fontSize: 11 * s, lineHeight: 15 * s, color: t.mut }}>{words[2]}</Text>
      </View>
      <View style={{ minWidth: 58 * s, height: 34 * s, borderRadius: 17 * s, paddingHorizontal: 13 * s, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? 'transparent' : t.ink, borderWidth: on ? 1.3 : 0, borderColor: t.key }}>
        <Text style={{ fontFamily: SANS, fontSize: 13.5 * s, fontWeight: '600', color: on ? t.lab : t.bg }}>{act}</Text>
      </View>
    </Pressable>
  );
}

/** a round key: filled with the ink while it is the one in use, or switched on */
function Key({ on, label, onPress, children }: { on: boolean; label: string; onPress: () => void; children: (ink: string) => React.ReactNode }) {
  const t = useTheme();
  const { s } = useLayout();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }} onPress={onPress} style={({ pressed }) => ({ width: 52 * s, height: 52 * s, borderRadius: 26 * s, backgroundColor: on ? t.ink : t.sf, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.93 : 1 }] })}>
      {children(on ? t.bg : t.ink)}
    </Pressable>
  );
}

const Sun = ({ size, color }: { size: number; color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round">
    <Circle cx={12} cy={12} r={4} />
    <Path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
  </Svg>
);

/**
 * the home, small, with air round it: the layout chosen, drawn with its real widgets (they were plain grey shapes, and
 * changing the layout only moved the shapes about: nobody could tell which was the weather), the four apps, the dock.
 * the readings in the widgets are made up: nothing has been allowed yet, and "location is off" four times over says
 * nothing about a layout
 */
function Mini({ c, apps, d, top, onApp }: { c: Choices; apps: AppInfo[]; d: Data; top: number; onApp: (i: number) => void }) {
  const t = useTheme();
  const layout = useLayout();
  const { s } = layout;
  const u = (136 * s) / 328; // one unit of the home at this size: its grid is 328 across
  const small = useMemo(() => ({ ...layout, s: u, still: true }), [layout, u]); // a picture: nothing in it runs
  const wid = SETS[LAYOUTS[c.layout][0]];
  const tray = c.tray.map(p => apps.find(a => a.packageName === p)).filter((a): a is AppInfo => !!a);
  const cell = 30 * s;
  return (
    <View style={{ position: 'absolute', alignSelf: 'center', top, width: 170 * s, height: 318 * s, borderRadius: 30 * s, borderWidth: 1.3, borderColor: t.key }}>
      <View pointerEvents="none" renderToHardwareTextureAndroid style={{ position: 'absolute', left: 17 * s, top: 12 * s, width: 328 * u, height: (ROWS * 84 - 8) * u }}>
        <LayoutCtx.Provider value={small}>
          {wid.map(x => (
            <View key={`${x.k}${x.c}${x.r}`} style={{ position: 'absolute', left: x.c * 84 * u, top: x.r * 84 * u, width: (x.w * 76 + (x.w - 1) * 8) * u, height: (x.h * 76 + (x.h - 1) * 8) * u }}>
              <Instrument x={x} d={d} drag={null} tap={null} />
            </View>
          ))}
        </LayoutCtx.Provider>
      </View>
      {[0, 1, 2, 3].map(i => (
        <View key={i} style={{ position: 'absolute', left: 17 * s + i * 35 * s, top: 232 * s }}>
          {tray[i] ? <AppButton app={tray[i]} size={30} tile onPress={() => onApp(i)} /> : <Pressable accessibilityRole="button" accessibilityLabel={`app ${i + 1}, empty`} onPress={() => onApp(i)} style={{ width: cell, height: cell, borderRadius: 10 * s, backgroundColor: t.sf }} />}
        </View>
      ))}
      <View style={{ position: 'absolute', left: 17 * s, top: 274 * s, width: cell, height: cell, borderRadius: cell / 2, backgroundColor: t.sf }} />
      <View style={{ position: 'absolute', left: 52 * s, top: 274 * s, width: 65 * s, height: cell, borderRadius: cell / 2, backgroundColor: t.sf }} />
      <View style={{ position: 'absolute', left: 122 * s, top: 274 * s, width: cell, height: cell, borderRadius: cell / 2, backgroundColor: t.sf }} />
    </View>
  );
}

/**
 * where you are, said by the launcher's own dock: its pill, with the field of fine dots running to the edge, shows
 * the four steps as numbers. done: ink. this one: the accent. to come: the quieter tone. beside it the round keys of
 * the dock, back and on
 */
function Foot({ step, bottom, onBack, onNext }: { step: number; bottom: number; onBack: () => void; onNext: () => void }) {
  const t = useTheme();
  const { s } = useLayout();
  const back = step > 1;
  const w = back ? 180 : 246;
  const { cells, cols } = useMemo(() => {
    const m = new Map<number, string>();
    let x = 0;
    [1, 2, 3, 4].forEach(k => {
      const c = strip([[String(k), false]]);
      c.forEach(([bits], i) => {
        for (let y = 0; y < 7; y++) {
          if ((bits >> y) & 1) {
            m.set(y * 29 + x + i, k < step ? 'i' : k === step ? 'a' : 'm');
          }
        }
      });
      x += 8;
    });
    return { cells: m, cols: 29 };
  }, [step]);
  const key = (name: IconName, label: string, on: () => void, left: number, ink: string) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={on} style={({ pressed }) => ({ position: 'absolute', left: left * s, bottom, width: DOCK * s, height: DOCK * s, borderRadius: (DOCK / 2) * s, backgroundColor: t.sf, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.93 : 1 }] })}>
      <Ic name={name} size={20 * s} color={ink} />
    </Pressable>
  );
  return (
    <>
      {back ? key('back', 'back', onBack, 24, t.lab) : null}
      <View style={{ position: 'absolute', left: (back ? 90 : 24) * s, bottom, width: w * s, height: DOCK * s, borderRadius: (DOCK / 2) * s, backgroundColor: t.sf, overflow: 'hidden' }}>
        <RestDots cells={cells} cols={cols} rows={7} w={w} h={DOCK} />
      </View>
      {key('arrow', step === 4 ? 'go to the home screen' : 'next', onNext, 276, t.ink)}
    </>
  );
}
