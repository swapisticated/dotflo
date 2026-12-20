import React from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { CLOCKS, MSG_STYLES, PILL_SHOW, type Clock, type MsgStyle, type PillOpt, type PillShow } from '../lib/store';
import { ACCENTS, SANS, type Scheme } from '../lib/theme';
import { SETNAMES, SETS, type SetName, type Wid } from '../lib/widgets';
import { Thumb } from './Instruments';
import { useLayout, useTheme } from './kit';

// the choices, inside the phone: one sheet with two pages. a hold on the wallpaper opens the home's page, a hold on
// the pill the pill's. the owner's rule: every variant is a choice for the user, so each one is a control here.

export type Page = 'home' | 'pill';
type Props = {
  page: Page;
  onPage: (p: Page) => void;
  kb: number;
  // the home
  set: SetName | 'own';
  own: Wid[] | null;
  onSet: (s: SetName | 'own') => void;
  clock: Clock;
  onClock: (c: Clock) => void;
  scheme: Scheme;
  onScheme: (s: Scheme) => void;
  wallColours: { wall: string; quiet: string } | null; // null: this phone does not give the wallpaper's colours
  acc: string;
  onAcc: (c: string) => void;
  picture: boolean;
  onPicture: (v: boolean) => void;
  line: 'date' | 'own';
  onLine: (l: 'date' | 'own') => void;
  words: string;
  onWords: (w: string) => void;
  onEdit: () => void;
  onMore: () => void;
  // the pill
  pill: PillOpt;
  onPill: (p: PillOpt) => void;
};

const SHOW: Record<PillShow, string> = {
  messages: 'messages',
  codes: 'codes from messages',
  calls: 'calls',
  apps: 'live updates from other apps',
  timer: 'timer',
  alarm: 'an alarm about to ring',
  torch: 'torch on',
  battery: 'battery: charging, low',
  music: 'music',
};

function Sec({ children }: { children: string }) {
  const t = useTheme();
  const { s } = useLayout();
  return <Text style={{ fontFamily: SANS, fontSize: 10 * s, letterSpacing: 0.6, color: t.mut, marginTop: 15 * s, marginBottom: 4 * s }}>{children}</Text>;
}
// a chosen one is shown by inversion (ink behind, background colour on top), not by the accent
function Seg<T extends string>({ items, value, onChange }: { items: [T, string, string?][]; value: T; onChange: (k: T) => void }) {
  const t = useTheme();
  const { s } = useLayout();
  return (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 * s, minHeight: 40 * s, alignItems: 'center' }}>
    {items.map(([k, name, dot]) => (
      <Pressable
        key={k}
        accessibilityRole="button"
        accessibilityState={{ selected: k === value }}
        onPress={() => onChange(k)}
        style={{ height: 32 * s, paddingHorizontal: 16 * s, borderRadius: 16 * s, flexDirection: 'row', alignItems: 'center', gap: 7 * s, backgroundColor: k === value ? t.ink : t.key }}>
        {dot ? <View style={{ width: 9 * s, height: 9 * s, borderRadius: 5 * s, backgroundColor: dot }} /> : null}
        <Text style={{ fontFamily: SANS, fontSize: 13 * s, fontWeight: k === value ? '700' : '400', color: k === value ? t.bg : t.lab }}>{name}</Text>
      </Pressable>
    ))}
  </View>
  );
}
function Switch({ name, on, onChange }: { name: string; on: boolean; onChange: (v: boolean) => void }) {
  const t = useTheme();
  const { s } = useLayout();
  return (
  <Pressable accessibilityRole="switch" accessibilityLabel={name} accessibilityState={{ checked: on }} onPress={() => onChange(!on)} style={{ height: 38 * s, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
    <Text style={{ fontFamily: SANS, fontSize: 15 * s, color: t.ink }}>{name}</Text>
    <View style={{ width: 46 * s, height: 28 * s, borderRadius: 14 * s, backgroundColor: on ? t.acc : t.key, justifyContent: 'center' }}>
      <View style={{ width: 22 * s, height: 22 * s, borderRadius: 11 * s, marginLeft: (on ? 21 : 3) * s, backgroundColor: on ? t.on : t.lab }} />
    </View>
  </Pressable>
  );
}
function Button({ name, onPress }: { name: string; onPress: () => void }) {
  const t = useTheme();
  const { s } = useLayout();
  return (
  <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ flex: 1, height: 44 * s, borderRadius: 22 * s, borderWidth: 1, borderColor: t.mut, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.96 : 1 }] })}>
    <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 14 * s, color: t.ink }}>{name}</Text>
  </Pressable>
  );
}

export function Options(p: Props) {
  const t = useTheme();
  const { s, h } = useLayout();
  const sets: (SetName | 'own')[] = p.own || p.set === 'own' ? [...SETNAMES, 'own'] : SETNAMES;
  const pill = (patch: Partial<PillOpt>) => p.onPill({ ...p.pill, ...patch });
  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 18 * s, alignItems: 'baseline' }}>
        {(['home', 'pill'] as Page[]).map(k => (
          <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: p.page === k }} onPress={() => p.onPage(k)}>
            <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 22 * s, letterSpacing: -0.4, color: p.page === k ? t.ink : t.mut }}>the {k}</Text>
          </Pressable>
        ))}
      </View>
      <ScrollView style={{ maxHeight: Math.max(200, h - p.kb - 150 * s) }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {p.page === 'home' ? (
          <>
            <Text style={{ fontFamily: SANS, fontSize: 12 * s, color: t.lab, marginTop: 2 * s }}>which set, which clock, which colours. hold the wallpaper to come back here.</Text>
            <Sec>set</Sec>
            <View style={{ flexDirection: 'row', gap: 9 * s, marginTop: 4 * s }}>
              {sets.map(k => (
                <Pressable key={k} accessibilityRole="button" accessibilityLabel={`set ${k}`} accessibilityState={{ selected: p.set === k }} onPress={() => p.onSet(k)} style={{ flex: 1, alignItems: 'center', gap: 6 * s }}>
                  <Thumb wid={k === 'own' ? p.own ?? [] : SETS[k]} on={p.set === k} t={t} />
                  <Text numberOfLines={1} style={{ fontFamily: SANS, fontSize: 11 * s, fontWeight: p.set === k ? '700' : '400', color: p.set === k ? t.ink : t.lab }}>
                    {k === 'own' ? 'yours' : k}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Sec>clock</Sec>
            <Seg items={CLOCKS.map(c => [c, c] as [Clock, string])} value={p.clock} onChange={p.onClock} />
            <Sec>colours</Sec>
            <Seg
              items={[...(p.wallColours ? ([['wall', 'wallpaper', p.wallColours.wall], ['quiet', 'quiet', p.wallColours.quiet]] as [Scheme, string, string][]) : []), ['fixed', 'one colour', p.acc] as [Scheme, string, string]]}
              value={p.wallColours ? p.scheme : 'fixed'}
              onChange={p.onScheme}
            />
            {p.scheme === 'fixed' || !p.wallColours ? (
              <View style={{ flexDirection: 'row', gap: 12 * s, height: 40 * s, alignItems: 'center' }}>
                {ACCENTS.map(c => (
                  <Pressable key={c} accessibilityRole="button" accessibilityLabel={`accent ${c}`} accessibilityState={{ selected: c === p.acc }} onPress={() => p.onAcc(c)} style={{ width: 28 * s, height: 28 * s, borderRadius: 14 * s, backgroundColor: c, borderWidth: c === p.acc ? 2 : 0, borderColor: t.ink }} />
                ))}
              </View>
            ) : null}
            <Switch name="the wallpaper behind the home" on={p.picture} onChange={p.onPicture} />
            <Sec>the line under the clock</Sec>
            <Seg items={[['date', 'the date'], ['own', 'your own words']]} value={p.line} onChange={p.onLine} />
            {p.line === 'own' ? (
              <TextInput
                value={p.words}
                onChangeText={p.onWords}
                placeholder="a line of your own"
                placeholderTextColor={t.mut}
                maxLength={80}
                multiline
                accessibilityLabel="your own words"
                style={{ fontFamily: SANS, fontSize: 15 * s, color: t.ink, backgroundColor: t.bg, borderRadius: 16 * s, paddingHorizontal: 14 * s, paddingVertical: 10 * s, marginTop: 6 * s }}
              />
            ) : null}
            <View style={{ flexDirection: 'row', gap: 8 * s, marginTop: 18 * s }}>
              <Button name="edit the home" onPress={p.onEdit} />
              <Button name="more settings" onPress={p.onMore} />
            </View>
          </>
        ) : (
          <>
            <Text style={{ fontFamily: SANS, fontSize: 12 * s, color: t.lab, marginTop: 2 * s }}>what it may show, and how. hold the pill to come back here.</Text>
            <Sec>show in the pill</Sec>
            {PILL_SHOW.map(k => (
              <Switch key={k} name={SHOW[k]} on={p.pill.show[k]} onChange={v => pill({ show: { ...p.pill.show, [k]: v } })} />
            ))}
            <Sec>a message</Sec>
            <Seg items={MSG_STYLES.map(m => [m, m] as [MsgStyle, string])} value={p.pill.msg} onChange={m => pill({ msg: m })} />
            <Sec>two live things</Sec>
            <Switch name="split the pill" on={p.pill.split} onChange={v => pill({ split: v })} />
            <Sec>when something finishes</Sec>
            <Switch name="a ring of dots" on={p.pill.ring} onChange={v => pill({ ring: v })} />
          </>
        )}
      </ScrollView>
    </View>
  );
}
