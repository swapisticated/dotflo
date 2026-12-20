import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, AppState, FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { FACE, peopleFace, sampleInput, type Face, type FaceName } from '../lib/faces';
import { Sys, askContacts, askLocation } from '../lib/native';
import { set as saveStore } from '../lib/store';
import { nameOf, type AppInfo } from '../lib/search';
import { STEPS, stepIndex, canContinue, ctaFor, cycleFaces, emptyChoices, recap, suggestTray, toggleTray, type Choices } from '../lib/setup';
import { ACCENTS, SANS, makeTheme } from '../lib/theme';
import { DotField } from './DotField';
import { AppButton, Head, Pill, ThemeCtx, useLayout, useTheme } from './kit';

type Props = {
  apps: AppInfo[];
  access: boolean;
  onFinish: (c: Choices) => void;
};

const noop = () => {};

/** first run. dark only. the permission steps hand over to android's own screens */
export function Onboarding({ apps, access, onFinish }: Props) {
  const [c, setC] = useState<Choices>(emptyChoices);
  const [n, setN] = useState(0);
  const [hint, setHint] = useState('');
  const [waiting, setWaiting] = useState(false);
  const [tick, setTick] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;
  const touched = useRef(false);
  // set while the person is changing one choice from the summary: after it, go back there
  const [ret, setRet] = useState<number | null>(null);
  const st = STEPS[n];

  const dark = useMemo(() => makeTheme(true, c.acc), [c.acc]);
  const go = (i: number) => {
    setHint('');
    setWaiting(false);
    Animated.timing(fade, { toValue: 0, duration: 120, useNativeDriver: true }).start(() => {
      setN(Math.max(0, Math.min(STEPS.length - 1, i)));
      Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    });
  };
  const next = () => {
    const to = ret ?? n + 1;
    setRet(null);
    go(to);
  };
  const back = () => {
    const to = ret ?? n - 1;
    setRet(null);
    go(to);
  };
  const change = (id: Parameters<typeof stepIndex>[0]) => {
    setRet(STEPS.length - 1);
    go(stepIndex(id));
  };
  const set = (p: Partial<Choices>) => setC(x => ({ ...x, ...p }));

  // suggest a tray once the app list is there, unless the person already chose
  useEffect(() => {
    if (!touched.current && c.tray.length === 0 && apps.length) {
      set({ tray: suggestTray(apps.map(a => a.packageName)) });
    }
  }, [apps, c.tray.length]);

  // already home: skip the step. coming back from android's screens: read what happened
  useEffect(() => {
    if (st.id === 'home') {
      Sys.isDefaultHome().then(d => d && (set({ home: true }), next()));
    }
  }, [st.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const sub = AppState.addEventListener('change', async s => {
      if (s !== 'active') {
        return;
      }
      if (st.id === 'home' && waiting) {
        if (await Sys.isDefaultHome()) {
          set({ home: true });
          next();
        } else {
          setHint('That kept your old home screen. Press set as default again and pick dotflo.');
        }
      } else if (st.id === 'notif' && waiting) {
        const on = await Sys.hasNotificationAccess();
        if (on) {
          set({ notif: true });
          next();
        } else {
          setHint('Not turned on yet. Switch dotflo on, or press not now.');
        }
      }
    });
    return () => sub.remove();
  }, [st.id, waiting, n]); // eslint-disable-line react-hooks/exhaustive-deps

  // the display step cycles; every other step holds one face
  useEffect(() => {
    if (st.face !== 'cycle') {
      return;
    }
    const id = setInterval(() => setTick(t => t + 1), 1800);
    return () => clearInterval(id);
  }, [st.face]);

  const seq = cycleFaces(c.auto, c.notif);
  const cycled: FaceName = seq[tick % seq.length];
  const faceName = st.face === 'cycle' ? cycled : st.face;
  const face: Face | null = useMemo(() => {
    if (!faceName) {
      return null;
    }
    return faceName === 'people' ? peopleFace() : FACE[faceName](sampleInput(new Date()));
  }, [faceName]);

  const primary = async () => {
    switch (st.id) {
      case 'home':
        setWaiting(true);
        return Sys.requestDefaultHome();
      case 'notif':
        setWaiting(true);
        return Sys.openNotificationAccessSettings();
      case 'contacts':
        set({ contacts: await askContacts() });
        return next();
      case 'loc':
        set({ loc: await askLocation() });
        return next();
      case 'done':
        return onFinish(c);
      default:
        return next();
    }
  };
  const skip = () => {
    if (st.id === 'notif' || st.id === 'contacts' || st.id === 'loc') {
      set({ [st.id === 'loc' ? 'loc' : st.id]: false } as Partial<Choices>);
    }
    next();
  };

  return (
    <ThemeCtx.Provider value={dark}>
      <OnboardingBody
        n={n}
        c={c}
        hint={hint}
        fade={fade}
        face={face}
        faceName={faceName}
        apps={apps}
        access={access}
        onBack={back}
        onChange={change}
        onPrimary={primary}
        onSkip={skip}
        onAcc={acc => set({ acc })}
        onIcons={icons => (set({ icons }), saveStore({ icons }))}
        onAuto={auto => set({ auto })}
        onTray={pkg => {
          touched.current = true;
          set({ tray: toggleTray(c.tray, pkg) });
        }}
      />
    </ThemeCtx.Provider>
  );
}

type BodyProps = {
  n: number;
  c: Choices;
  hint: string;
  fade: Animated.Value;
  face: Face | null;
  faceName: string | null;
  apps: AppInfo[];
  access: boolean;
  onBack: () => void;
  onChange: (id: Parameters<typeof stepIndex>[0]) => void;
  onPrimary: () => void;
  onSkip: () => void;
  onAcc: (c: string) => void;
  onIcons: (v: 'dots' | 'plain') => void;
  onAuto: (v: boolean) => void;
  onTray: (pkg: string) => void;
};

function OnboardingBody({ n, c, hint, fade, face, faceName, apps, onBack, onChange, onPrimary, onSkip, onAcc, onIcons, onAuto, onTray }: BodyProps) {
  const t = useTheme();
  const { s, top, bottom, dy } = useLayout();
  const st = STEPS[n];
  const headTop = Math.max(dy + 58 * s, top + 20 * s);
  const byPkg = (pkg: string) => apps.find(a => a.packageName === pkg);
  const body = hint || st.body;
  const bodyTop = face ? dy + 392 * s : headTop + 90 * s;
  const cw = (360 * s - 40 * s) / 4;
  const sorted = useMemo(() => apps.slice().sort((a, b) => nameOf(a, {}).localeCompare(nameOf(b, {}))), [apps]);

  const headA = st.id === 'display' && face ? face.line1 : st.head[0];
  const headB = st.id === 'display' && face ? face.line2 : st.head[1];

  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 30, backgroundColor: t.bg }}>
      {n > 0 ? (
        <Pressable accessibilityRole="button" accessibilityLabel="back" onPress={onBack} style={{ position: 'absolute', left: 20 * s, top: Math.max(26 * s, top + 4), padding: 6 }}>
          <Text style={{ fontFamily: SANS, fontSize: 11, color: t.lab }}>‹ back</Text>
        </Pressable>
      ) : null}
      <Animated.View style={{ flex: 1, opacity: fade }}>
        <View style={{ position: 'absolute', left: 20 * s, right: 20 * s, top: headTop }}>
          <Head a={headA} b={headB} />
        </View>
        <View accessible accessibilityLabel={`step ${n + 1} of ${STEPS.length}`} style={{ position: 'absolute', right: 20 * s, top: headTop + 8 * s, flexDirection: 'row', alignItems: 'center', gap: 5 * s }}>
          {STEPS.map((x, i) =>
            i === n ? (
              <View key={x.id} style={{ width: 8 * s, height: 8 * s, backgroundColor: t.acc }} />
            ) : (
              <View key={x.id} style={{ width: 4 * s, height: 4 * s, borderRadius: 2 * s, backgroundColor: i < n ? t.ink : t.mut }} />
            ),
          )}
        </View>
        {face ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: 18 * s, top: dy + 146 * s }}>
            <DotField face={face} label={faceName ?? 'display'} onTap={noop} onSwipe={noop} />
          </View>
        ) : null}

        <View style={{ position: 'absolute', left: 20 * s, right: 20 * s, top: bodyTop, bottom: Math.max(30 * s, bottom + 14 * s) + 84 * s }}>
          {st.id === 'apps' ? (
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 * s, paddingHorizontal: 14 * s, borderRadius: 30 * s, backgroundColor: t.tray, marginBottom: 14 * s }}>
                {[0, 1, 2, 3].map(i => {
                  const a = byPkg(c.tray[i] ?? '');
                  return a ? <AppButton key={i} app={a} size={46} label={`remove ${a.name}`} onPress={() => onTray(a.packageName)} /> : <AppButton key={i} size={46} plus label="empty slot" onPress={() => {}} />;
                })}
              </View>
              <FlatList
                data={sorted}
                numColumns={4}
                keyExtractor={a => a.packageName}
                showsVerticalScrollIndicator={false}
                renderItem={({ item: a }) => {
                  const on = c.tray.includes(a.packageName);
                  return (
                    <View style={{ width: cw, alignItems: 'center', marginBottom: 14 * s, gap: 5 }}>
                      <AppButton app={a} invert={on} onPress={() => onTray(a.packageName)} />
                      <Text numberOfLines={1} style={{ fontFamily: SANS, fontSize: 12, color: on ? t.ink : t.mut, maxWidth: cw - 4 }}>
                        {nameOf(a, {})}
                      </Text>
                    </View>
                  );
                }}
              />
            </View>
          ) : st.id === 'accent' ? (
            <View>
              <Row label="accent">
                <View style={{ flexDirection: 'row', gap: 9 * s }}>
                  {ACCENTS.map(a => (
                    <Pressable
                      key={a}
                      accessibilityRole="button"
                      accessibilityLabel={`accent ${a}`}
                      accessibilityState={{ selected: a === c.acc }}
                      onPress={() => onAcc(a)}
                      style={{ width: 30 * s, height: 30 * s, borderRadius: 15 * s, backgroundColor: a, ...(a === c.acc ? { borderWidth: 3, borderColor: t.bg } : null) }}>
                      {a === c.acc ? <View style={{ position: 'absolute', left: -6, top: -6, right: -6, bottom: -6, borderRadius: 24, borderWidth: 1.5, borderColor: t.ink }} /> : null}
                    </Pressable>
                  ))}
                </View>
              </Row>
              <Row label="app icons">
                <View style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 22, backgroundColor: t.sf }}>
                  {(['dots', 'plain'] as const).map(k => (
                    <Pressable
                      key={k}
                      accessibilityRole="button"
                      accessibilityState={{ selected: c.icons === k }}
                      onPress={() => onIcons(k)}
                      style={{ paddingHorizontal: 16 * s, height: 38 * s, borderRadius: 19 * s, justifyContent: 'center', borderWidth: 1, borderColor: c.icons === k ? t.ink : 'transparent', backgroundColor: c.icons === k ? t.bg : 'transparent' }}>
                      <Text style={{ fontFamily: SANS, fontSize: 15, fontWeight: '600', color: c.icons === k ? t.ink : t.mut }}>{k === 'dots' ? 'dot matrix' : 'plain'}</Text>
                    </Pressable>
                  ))}
                </View>
              </Row>
              <Note text={st.body} />
            </View>
          ) : st.id === 'display' ? (
            <View>
              <Row label="changes by itself">
                <View style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 22, backgroundColor: t.sf }}>
                  {[
                    [true, 'on'],
                    [false, 'off'],
                  ].map(([v, l]) => (
                    <Pressable
                      key={String(l)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: c.auto === v }}
                      onPress={() => onAuto(v as boolean)}
                      style={{ height: 36, paddingHorizontal: 15, borderRadius: 18, justifyContent: 'center', backgroundColor: c.auto === v ? t.tray : 'transparent', borderWidth: c.auto === v ? 1 : 0, borderColor: t.mut }}>
                      <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 14, color: c.auto === v ? t.ink : t.mut }}>{l as string}</Text>
                    </Pressable>
                  ))}
                </View>
              </Row>
              {(
                [
                  ['1', 'a message, when one is unread', 'message', c.notif !== true],
                  ['2', 'the song, when one is playing', 'music', c.notif !== true],
                  ['3', 'otherwise the time', 'time', false],
                ] as const
              ).map(([k, text, f, off]) => (
                <View key={k} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 38 }}>
                  <Text style={{ width: 22, fontFamily: SANS, fontSize: 11, color: c.auto && faceName === f ? t.acc : t.lab }}>{k}</Text>
                  <Text style={{ fontFamily: SANS, fontSize: 15, color: off ? t.mut : t.ink, textDecorationLine: off ? 'line-through' : 'none' }}>{text}</Text>
                </View>
              ))}
              <Note text={c.notif === true ? 'The words above follow the display. Swipe it to any face.' : 'Messages and music are off, so it stays on the time. Swipe it for the rest.'} />
            </View>
          ) : st.id === 'done' ? (
            <ScrollView showsVerticalScrollIndicator={false}>
              {recap(c, p => nameOf(byPkg(p) ?? ({ name: p } as AppInfo), {})).map(r => (
                <Pressable
                  key={r.label}
                  accessibilityRole="button"
                  accessibilityHint="change this"
                  onPress={() => onChange(r.step)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46 * s, borderBottomWidth: 1, borderStyle: 'dotted', borderColor: t.mut }}>
                  <Text style={{ fontFamily: SANS, flex: 1, fontSize: 16, color: t.ink }}>{r.label}</Text>
                  <Text numberOfLines={1} style={{ flexShrink: 1, textAlign: 'right', fontFamily: SANS, fontSize: 11, color: r.off ? t.mut : t.lab }}>{r.value}</Text>
                  <Text style={{ fontFamily: SANS, fontSize: 14, color: t.mut }}>›</Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : (
            <View>
              <Text style={{ fontFamily: SANS, fontSize: 17 * Math.min(1, s * 1.05), lineHeight: 25 * Math.min(1, s * 1.05), color: t.lab }}>{body}</Text>
              {st.why && !hint ? (
                <View style={{ marginTop: 22 * s, gap: 12 }}>
                  <Why k="you get" v={st.why[0]} />
                  <Why k="without" v={st.why[1]} />
                </View>
              ) : null}
              {st.id === 'hello' ? <Note text="nothing here is permanent. hold an empty spot on home to change anything later." /> : null}
            </View>
          )}
        </View>
      </Animated.View>

      <View style={{ position: 'absolute', left: 20 * s, right: 20 * s, bottom: Math.max(30 * s, bottom + 14 * s), flexDirection: 'row', gap: 10 }}>
        {st.skip ? <Pill ghost label={st.skip} onPress={onSkip} /> : null}
        <Pill label={ctaFor(st, c)} disabled={!canContinue(st, c)} onPress={onPrimary} />
      </View>
    </View>
  );
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => {
  const t = useTheme();
  return (
    <View style={{ minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderBottomWidth: 1, borderStyle: 'dotted', borderColor: t.mut }}>
      <Text style={{ fontFamily: SANS, fontSize: 16, color: t.ink }}>{label}</Text>
      {children}
    </View>
  );
};

const Note = ({ text }: { text: string }) => {
  const t = useTheme();
  return <Text style={{ marginTop: 14, fontFamily: SANS, fontSize: 11, lineHeight: 17, color: t.lab }}>{text.toLowerCase()}</Text>;
};

const Why = ({ k, v }: { k: string; v: string }) => {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <Text style={{ width: 62, paddingTop: 2, fontFamily: SANS, fontSize: 11, color: t.lab }}>{k}</Text>
      <Text style={{ fontFamily: SANS, flex: 1, fontSize: 14, lineHeight: 19, color: t.ink }}>{v}</Text>
    </View>
  );
};
