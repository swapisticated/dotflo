import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { dotText, strip } from '../lib/dots';
import { Sys, askCalendar, askContacts, askLocation } from '../lib/native';
import type { AppInfo } from '../lib/search';
import { set as saveStore } from '../lib/store';
import { ALLOW, LAYOUTS, STEPS, colours, emptyChoices, said, suggestTray, turn, type Allow, type Choices } from '../lib/setup';
import { SANS, makeTheme, type WallColors } from '../lib/theme';
import { SETS } from '../lib/widgets';
import { DOCK, RestDots } from './Field';
import { AppButton, Ic, ThemeCtx, useLayout, useTheme, type IconName } from './kit';

type Props = {
  apps: AppInfo[];
  access: boolean; // notification access, as android has it now
  wall: WallColors | null; // the wallpaper's colours, when android gives them
  onFinish: (c: Choices) => void;
};
type Knob = 'dark' | 'colour' | 'icons' | 'layout';

/**
 * the first run (design/onboarding.html). four screens, each mostly empty: a small label in two corners, one large
 * word, and at the foot the launcher's own dock, whose pill shows the four steps in dots and whose round keys go back
 * and on. what is chosen is seen at once: the whole thing is drawn in the theme and colour picked so far.
 */
export function Onboarding({ apps, access, wall, onFinish }: Props) {
  const [c, setC] = useState<Choices>(() => emptyChoices(!!wall));
  const [n, setN] = useState(0);
  const [knob, setKnob] = useState<Knob>('colour');
  const [last, setLast] = useState<Allow>('msg');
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
      }
    });
    return () => sub.remove();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const allow = async (k: Allow) => {
    setLast(k);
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
        knob={knob}
        last={last}
        wall={!!wall}
        onTurn={k => {
          setKnob(k);
          const to = turn(c, k, !!wall);
          setC(to);
          // the kind of icon is saved at once: the small home draws its apps with the saved one
          k === 'icons' && saveStore({ icons: to.icons });
        }}
        onAllow={allow}
        onBack={() => setN(x => Math.max(0, x - 1))}
        onNext={() => (n === 3 ? finish(c) : setN(n + 1))}
      />
    </ThemeCtx.Provider>
  );
}

type BodyProps = { n: number; c: Choices; apps: AppInfo[]; knob: Knob; last: Allow; wall: boolean; onTurn: (k: Knob) => void; onAllow: (k: Allow) => void; onBack: () => void; onNext: () => void };

function Body({ n, c, apps, knob, last, wall, onTurn, onAllow, onBack, onNext }: BodyProps) {
  const t = useTheme();
  const { s, top, bottom } = useLayout();
  const word = STEPS[n];
  const big = n === 0 || n === 3;
  const line = n === 0 ? 'a home screen made of dots.' : 'android asks which home app to use. choose dotflo.';
  const sw = said(c, knob, wall);
  const ALLOW_ICON: Record<Allow, IconName> = { msg: 'reply', loc: 'pin', cal: 'cal', people: 'person' };
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: t.bg }}>
      <Text style={{ position: 'absolute', left: 24 * s, top: top + 20 * s, fontFamily: SANS, fontSize: 12 * s, color: t.mut }}>dotflo</Text>
      <Text accessibilityLabel={`step ${n + 1} of 4`} style={{ position: 'absolute', right: 24 * s, top: top + 20 * s, fontFamily: SANS, fontSize: 12 * s, color: t.mut }}>{`${n + 1} / 4`}</Text>

      {big ? (
        <View style={{ position: 'absolute', left: 22 * s, right: 22 * s, top: top + 224 * s }}>
          <Text style={{ fontFamily: SANS, fontSize: 92 * s, lineHeight: 96 * s, letterSpacing: -4.5 * s, color: t.ink, includeFontPadding: false }}>{word}</Text>
          <Text style={{ marginTop: 10 * s, marginLeft: 4 * s, width: 290 * s, fontFamily: SANS, fontSize: 17 * s, lineHeight: 23 * s, color: t.mut }}>{line}</Text>
        </View>
      ) : (
        <>
          <Text style={{ position: 'absolute', left: 22 * s, top: top + 52 * s, fontFamily: SANS, fontSize: 54 * s, lineHeight: 58 * s, letterSpacing: -2.6 * s, color: t.ink, includeFontPadding: false }}>{word}</Text>
          <Mini c={c} apps={apps} shown={n === 2} top={top + 140 * s} />
          {/* four round keys. on "yours" a tap moves that choice on by one; on "allow" it switches the thing on or off */}
          <View style={{ position: 'absolute', left: 0, right: 0, top: top + 498 * s, flexDirection: 'row', justifyContent: 'center', gap: 14 * s }}>
            {n === 1
              ? (['dark', 'colour', 'icons', 'layout'] as Knob[]).map(k => (
                  <Key key={k} on={knob === k} label={said(c, k, wall).join(', ')} onPress={() => onTurn(k)}>
                    {ink => (k === 'dark' ? c.dark ? <Ic name="moon" size={20 * s} color={ink} /> : <Sun size={20 * s} color={ink} /> : k === 'colour' ? <View style={{ width: 18 * s, height: 18 * s, borderRadius: 9 * s, backgroundColor: knob === k && t.acc === t.ink ? ink : t.acc }} /> : k === 'icons' ? <Ic name={c.icons === 'dots' ? 'grid' : 'home'} size={20 * s} color={ink} /> : <Ic name="dock" size={20 * s} color={ink} />)}
                  </Key>
                ))
              : (Object.keys(ALLOW) as Allow[]).map(k => (
                  <Key key={k} on={c[k]} label={`${ALLOW[k][0]}, ${c[k] ? 'on' : 'off'}`} onPress={() => onAllow(k)}>
                    {ink => <Ic name={ALLOW_ICON[k]} size={20 * s} color={ink} />}
                  </Key>
                ))}
          </View>
          <Text style={{ position: 'absolute', left: 0, right: 0, top: top + 566 * s, textAlign: 'center', fontFamily: SANS, fontSize: 15 * s, color: t.ink }}>
            {n === 1 ? sw[0] : ALLOW[last][0]} <Text style={{ color: t.mut }}>{n === 1 ? sw[1] : c[last] ? 'on' : 'off'}</Text>
          </Text>
          {n === 2 ? <Text style={{ position: 'absolute', left: 20 * s, right: 20 * s, top: top + 590 * s, textAlign: 'center', fontFamily: SANS, fontSize: 13 * s, color: t.mut }}>{`${ALLOW[last][1]}. it stays on the phone.`}</Text> : null}
        </>
      )}

      <Foot step={n + 1} bottom={bottom + 30 * s} onBack={onBack} onNext={onNext} />
    </View>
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
 * the home, small, with air round it: the clock in dots, the widgets of the layout chosen as plain shapes, the four
 * apps, the dock. shown: on "allow", each thing switched on leaves a mark where it will be seen (never a made-up
 * name or number: the real ones come with the real home)
 */
function Mini({ c, apps, shown, top }: { c: Choices; apps: AppInfo[]; shown: boolean; top: number }) {
  const t = useTheme();
  const { s } = useLayout();
  const clock = useMemo(() => dotText('09:41', 4.2, 1.75), []);
  const wid = SETS[LAYOUTS[c.layout][0]].filter(x => x.k !== 'clock');
  const tray = c.tray.map(p => apps.find(a => a.packageName === p)).filter((a): a is AppInfo => !!a);
  const cell = 30 * s;
  const step = 35 * s;
  return (
    <View style={{ position: 'absolute', alignSelf: 'center', top, width: 170 * s, height: 318 * s, borderRadius: 30 * s, borderWidth: 1.3, borderColor: t.key }}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 30 * s, alignItems: 'center' }}>
        <Svg width={clock.width * s} height={clock.height * s} viewBox={`0 0 ${Math.max(1, clock.width)} ${clock.height}`}>
          <Path d={clock.paths.join('')} fill={t.ink} />
        </Svg>
        {shown && c.cal ? <Text style={{ marginTop: 5 * s, fontFamily: SANS, fontSize: 10 * s, color: t.lab }}>next today</Text> : null}
      </View>
      {wid.map((x, i) => (
        <View key={i} style={{ position: 'absolute', left: 17 * s + x.c * step, top: 86 * s + (x.r - 2) * step, width: x.w * cell + (x.w - 1) * 5 * s, height: x.h * cell + (x.h - 1) * 5 * s, borderRadius: 9 * s, backgroundColor: t.sf, alignItems: 'center', justifyContent: 'center' }}>
          {shown && c.loc && x.k === 'weather' ? <Sun size={16 * s} color={t.ink} /> : shown && c.msg && x.k === 'music' ? <Ic name="play" size={14 * s} color={t.ink} /> : null}
        </View>
      ))}
      {[0, 1, 2, 3].map(i => (
        <View key={i} style={{ position: 'absolute', left: 17 * s + i * step, top: 230 * s }}>
          {shown && c.people && i === 3 ? (
            <View style={{ width: cell, height: cell, borderRadius: cell / 2, backgroundColor: t.sf, alignItems: 'center', justifyContent: 'center' }}>
              <Ic name="person" size={15 * s} color={t.ink} />
            </View>
          ) : tray[i] ? (
            <AppButton app={tray[i]} size={30} tile onPress={() => {}} />
          ) : (
            <View style={{ width: cell, height: cell, borderRadius: 10 * s, backgroundColor: t.sf }} />
          )}
        </View>
      ))}
      <View style={{ position: 'absolute', left: 17 * s, top: 272 * s, width: cell, height: cell, borderRadius: cell / 2, backgroundColor: t.sf }} />
      <View style={{ position: 'absolute', left: 52 * s, top: 272 * s, width: 65 * s, height: cell, borderRadius: cell / 2, backgroundColor: t.sf, alignItems: 'center', justifyContent: 'center' }}>
        {shown && c.msg ? <View style={{ width: 6 * s, height: 6 * s, borderRadius: 3 * s, backgroundColor: t.acc }} /> : null}
      </View>
      <View style={{ position: 'absolute', left: 122 * s, top: 272 * s, width: cell, height: cell, borderRadius: cell / 2, backgroundColor: t.sf }} />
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
