import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { ACCENTS, SANS } from '../lib/theme';
import type { Task } from '../lib/faces';
import { useIconPacks, type Msg } from '../lib/native';
import { Head, Ic, AppButton, useLayout, useTheme } from './kit';
import { HUES, ICON_DEFAULTS, SHAPES, hsl } from '../lib/iconStyle';
import type { IconStyle } from '../lib/iconStyle';
import type { AppInfo } from '../lib/search';
import { set as saveChoice, useStore, type Rail } from '../lib/store';

export function Sheet({ open, onClose, kb, children }: { open: boolean; onClose: () => void; kb: number; children: React.ReactNode }) {
  const t = useTheme();
  const { s, h, bottom } = useLayout();
  const v = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
    }
    Animated.timing(v, { toValue: open ? 1 : 0, duration: 360, easing: Easing.bezier(0.2, 0.9, 0.2, 1), useNativeDriver: true }).start(
      ({ finished }) => finished && !open && setMounted(false),
    );
  }, [open, v]);
  if (!mounted) {
    return null;
  }
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 6 }} pointerEvents={open ? 'auto' : 'none'}>
      <Pressable accessibilityLabel="close" style={{ flex: 1 }} onPress={onClose} />
      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: kb,
          backgroundColor: t.sf,
          borderTopLeftRadius: 34 * s,
          borderTopRightRadius: 34 * s,
          paddingTop: 26 * s,
          paddingHorizontal: 20 * s,
          paddingBottom: kb ? 16 * s : Math.max(30 * s, bottom + 14 * s),
          transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [h + 120, 0] }) }],
        }}>
        {children}
      </Animated.View>
    </View>
  );
}

const Seg = ({ items, value, onChange }: { items: [string, string][]; value: string; onChange: (k: string) => void }) => {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 22, backgroundColor: t.bg }}>
      {items.map(([k, label]) => (
        <Pressable
          key={k}
          accessibilityRole="button"
          accessibilityState={{ selected: k === value }}
          onPress={() => onChange(k)}
          style={{ height: 36, paddingHorizontal: 15, borderRadius: 18, justifyContent: 'center', backgroundColor: k === value ? t.tray : 'transparent', borderWidth: k === value ? 1 : 0, borderColor: t.mut }}>
          <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 14, color: k === value ? t.ink : t.mut }}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
};

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => {
  const t = useTheme();
  return (
    <View style={{ minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <Text style={{ fontFamily: SANS, flex: 1, fontSize: 16, color: t.ink }}>{label}</Text>
      {children}
    </View>
  );
};

type SettingsProps = {
  dark: boolean;
  acc: string;
  auto: boolean;
  msg: boolean;
  msgAllowed: boolean;
  people: boolean;
  icons: 'dots' | 'plain';
  onDark: (v: boolean) => void;
  onAcc: (c: string) => void;
  onAuto: (v: boolean) => void;
  onMsg: (v: boolean) => void;
  onPeople: (v: boolean) => void;
  onSetup: () => void;
  onEdit: () => void;
  onIcons: (v: 'dots' | 'plain') => void;
  onCustomise: () => void;
};

export function Settings(p: SettingsProps) {
  const t = useTheme();
  const onOff: [string, string][] = [['1', 'on'], ['0', 'off']];
  return (
    <View>
      <Head a="Settings" b="or hold an empty spot on home" size={28} />
      <View style={{ height: 14 }} />
      <Row label="home screen">
        <Seg items={[['edit', 'edit']]} value="" onChange={p.onEdit} />
      </Row>
      <Row label="theme">
        <Seg items={[['dark', 'dark'], ['light', 'light']]} value={p.dark ? 'dark' : 'light'} onChange={k => p.onDark(k === 'dark')} />
      </Row>
      <Row label="accent">
        <View style={{ flexDirection: 'row', gap: 9 }}>
          {ACCENTS.map(c => (
            <Pressable
              key={c}
              accessibilityRole="button"
              accessibilityLabel={`accent ${c}`}
              accessibilityState={{ selected: c === p.acc }}
              onPress={() => p.onAcc(c)}
              style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: c, borderWidth: c === p.acc ? 2 : 0, borderColor: t.sf, outlineColor: t.ink, ...(c === p.acc ? { shadowColor: t.ink, elevation: 0 } : null) }}>
              {c === p.acc ? <View style={{ position: 'absolute', left: -5, top: -5, right: -5, bottom: -5, borderRadius: 20, borderWidth: 2, borderColor: t.ink }} /> : null}
            </Pressable>
          ))}
        </View>
      </Row>
      <Row label="display changes by itself">
        <Seg items={onOff} value={p.auto ? '1' : '0'} onChange={k => p.onAuto(k === '1')} />
      </Row>
      <Row label={p.msg && !p.msgAllowed ? 'messages and music (needs access)' : 'messages and music'}>
        <Seg items={onOff} value={p.msg ? '1' : '0'} onChange={k => p.onMsg(k === '1')} />
      </Row>
      <Row label="people in search">
        <Seg items={onOff} value={p.people ? '1' : '0'} onChange={k => p.onPeople(k === '1')} />
      </Row>
      <Row label="app icons">
        <Seg items={[['dots', 'dot matrix'], ['plain', 'plain']]} value={p.icons} onChange={k => p.onIcons(k as 'dots' | 'plain')} />
      </Row>
      {p.icons === 'dots' ? (
        <Row label="icon pack look">
          <Seg items={[['go', 'customise']]} value="" onChange={p.onCustomise} />
        </Row>
      ) : null}
      <Row label="first-run setup">
        <Seg items={[['run', 'run again']]} value="" onChange={p.onSetup} />
      </Row>
    </View>
  );
}

function ReplyBar({ placeholder, onSend, max, icon, autoFocus }: { placeholder: string; onSend: (v: string) => void; max?: number; icon: 'up' | 'plus'; autoFocus?: boolean }) {
  const t = useTheme();
  const [v, setV] = useState('');
  const send = () => {
    const x = v.trim();
    if (x) {
      onSend(x);
      setV('');
    }
  };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: 54, borderRadius: 27, backgroundColor: t.bg, paddingLeft: 20, paddingRight: 6 }}>
      <TextInput
        value={v}
        onChangeText={setV}
        onSubmitEditing={send}
        blurOnSubmit={false}
        autoFocus={autoFocus}
        maxLength={max}
        placeholder={placeholder}
        placeholderTextColor={t.lab}
        accessibilityLabel={placeholder}
        selectionColor={t.acc}
        autoCorrect={false}
        style={{ fontFamily: SANS, flex: 1, minWidth: 0, fontSize: 17, color: t.ink, padding: 0 }}
      />
      <Pressable accessibilityRole="button" accessibilityLabel={icon === 'up' ? 'send' : 'add task'} onPress={send} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: t.sf, borderWidth: 1, borderColor: t.ink, alignItems: 'center', justifyContent: 'center' }}>
        <Ic name={icon} size={22} />
      </Pressable>
    </View>
  );
}

const Outline = ({ label, onPress }: { label: string; onPress: () => void }) => {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ flex: 1, height: 46, borderRadius: 23, borderWidth: 1, borderColor: t.mut, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 14, color: t.ink }}>{label}</Text>
    </Pressable>
  );
};

export function MessageSheet({ msg, appName, onSend, onOpen, onDone }: { msg: Msg; appName: string; onSend: (t: string) => void; onOpen: () => void; onDone: () => void }) {
  const t = useTheme();
  return (
    <View>
      <Head a={msg.sender || 'Message'} b={`${appName} · ${msg.lines.length} new`} size={28} />
      <ScrollView style={{ maxHeight: 150, marginTop: 20, marginBottom: 18 }}>
        {msg.lines.map((l, i) => (
          <Text key={i} style={{ fontFamily: SANS, fontSize: 19, fontWeight: '700', letterSpacing: -0.3, lineHeight: 25, marginBottom: 6, color: t.ink }}>
            {l}
          </Text>
        ))}
      </ScrollView>
      {msg.canReply ? <ReplyBar placeholder="reply" onSend={onSend} icon="up" autoFocus /> : <Text style={{ fontFamily: SANS, color: t.lab, fontSize: 14 }}>this app does not allow replies from here</Text>}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
        <Outline label="open chat" onPress={onOpen} />
        <Outline label="mark as read" onPress={onDone} />
      </View>
    </View>
  );
}

export function TasksSheet({ tasks, onTick, onRemove, onAdd }: { tasks: Task[]; onTick: (i: number) => void; onRemove: (i: number) => void; onAdd: (t: string) => void }) {
  const t = useTheme();
  return (
    <View>
      <Head a="Tasks" b={`${tasks.filter(x => x[1]).length} of ${tasks.length} done`} size={28} />
      <View style={{ marginTop: 20, marginBottom: 14 }}>
        {tasks.map(([name, done], i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: 14 }}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              accessibilityLabel={`done: ${name}`}
              onPress={() => onTick(i)}
              style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: done ? t.ink : t.mut, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              {done ? <Ic name="check" size={16} /> : null}
            </Pressable>
            <Text numberOfLines={1} style={{ fontFamily: SANS, flex: 1, fontSize: 17, color: done ? t.mut : t.ink, textDecorationLine: done ? 'line-through' : 'none' }}>
              {name}
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel={`remove ${name}`} onPress={() => onRemove(i)} hitSlop={10}>
              <Ic name="close" size={20} color={t.lab} />
            </Pressable>
          </View>
        ))}
      </View>
      {tasks.length < 5 ? <ReplyBar placeholder="add a task" onSend={onAdd} max={40} icon="plus" /> : <Text style={{ fontFamily: SANS, color: t.lab, fontSize: 14 }}>five is all the display can show</Text>}
    </View>
  );
}


const SAMPLE: AppInfo[] = [
  ['com.whatsapp', 'WhatsApp'], ['com.instagram.android', 'Instagram'], ['com.spotify.music', 'Spotify'],
  ['com.google.android.apps.maps', 'Maps'], ['in.swiggy.android', 'Swiggy'], ['com.phonepe.app', 'PhonePe'],
].map(([packageName, name]) => ({ packageName, name, className: '', updated: 0, system: false }));

/** a small caption above a control */
const Cap = ({ children }: { children: string }) => {
  const t = useTheme();
  return <Text style={{ fontFamily: SANS, fontSize: 11, letterSpacing: 1.4, color: t.lab, marginBottom: 8 }}>{children}</Text>;
};

/** equal-width choices that fill the row */
function Choice({ items, value, onChange, label }: { items: [string, string][]; value: string; onChange: (k: string) => void; label: string }) {
  const t = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', padding: 3, borderRadius: 20, backgroundColor: t.bg }}>
      {items.map(([k, text]) => {
        const on = k === value;
        return (
          <Pressable
            key={k}
            accessibilityRole="radio"
            accessibilityLabel={text}
            accessibilityState={{ selected: on }}
            onPress={() => onChange(k)}
            style={{ flex: 1, height: 38, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? t.ink : 'transparent' }}>
            <Text numberOfLines={1} style={{ fontFamily: SANS, fontSize: 14, fontWeight: on ? '700' : '500', color: on ? t.bg : t.lab, includeFontPadding: false }}>
              {text}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** change how the dot-matrix icons and the app list look, with a live preview */
type Pack = 'dots' | 'plain';
type ListView = 'list' | 'text' | 'grid' | 'icons';

/**
 * How apps look. The sheet works on a draft: the preview follows every tap at once, and the rest of the
 * app is updated once the picking pauses (400 ms) or the sheet closes. Saving on every tap redrew every
 * icon behind the sheet each time, which made the sheet lag.
 */
export function IconPack({ value, view, pack, iconPack, onView, onPack, onIconPack, onChange }: { value: IconStyle; view: ListView; pack: Pack; iconPack: string; onView: (v: ListView) => void; onPack: (v: Pack) => void; onIconPack: (pkg: string) => void; onChange: (ip: IconStyle) => void }) {
  const t = useTheme();
  const { h } = useLayout();
  const [d, setD] = useState({ ip: value, pack, view, iconPack });
  const rail = useStore(st => st.rail); // shown only in the app list, so it is saved at once and needs no draft
  const packs = useIconPacks();
  const latest = useRef(d);
  latest.current = d;
  const apply = useRef((_: typeof d) => {});
  apply.current = x => {
    if (x.ip !== value) {
      onChange(x.ip);
    }
    if (x.pack !== pack) {
      onPack(x.pack);
    }
    if (x.view !== view) {
      onView(x.view);
    }
    if (x.iconPack !== iconPack) {
      onIconPack(x.iconPack);
    }
  };
  useEffect(() => {
    const id = setTimeout(() => apply.current(d), 400);
    return () => clearTimeout(id);
  }, [d]);
  useEffect(() => () => apply.current(latest.current), []);
  const set = (patch: Partial<IconStyle>) => setD(x => ({ ...x, ip: { ...x.ip, ...patch } }));
  const v = d.ip;
  const dots = d.pack === 'dots';
  const lv = (names: string[]): [string, string][] => names.map((n, i) => [String(i), n]);
  return (
    <View>
      <Head a="How apps look" b="changes show as you pick" size={28} />
      <View style={{ height: 14 }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderRadius: 24, backgroundColor: t.bg }}>
        {SAMPLE.map(a => (
          <AppButton key={a.packageName} app={a} size={46} preview={{ ip: v, pack: d.pack }} />
        ))}
      </View>
      <ScrollView style={{ maxHeight: h * 0.44, marginTop: 18 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 18, paddingBottom: 6 }}>
        <View>
          <Cap>ICONS</Cap>
          <Choice label="icons" items={[['plain', 'mono'], ['dots', 'dot matrix']]} value={d.pack} onChange={k => setD(x => ({ ...x, pack: k as Pack }))} />
        </View>
        {dots ? null : (
          <View>
            <Cap>ICON PACK</Cap>
            <Choice
              label="icon pack"
              items={[['', 'system'] as [string, string], ...packs.map(p => [p.pkg, p.name.toLowerCase()] as [string, string])]}
              value={d.iconPack}
              onChange={k => setD(x => ({ ...x, iconPack: k }))}
            />
            {packs.length ? null : (
              <Pressable
                accessibilityRole="link"
                onPress={() => Linking.openURL('market://details?id=app.lawnchair.lawnicons.play').catch(() => Linking.openURL('https://play.google.com/store/apps/details?id=app.lawnchair.lawnicons.play'))}
                style={{ marginTop: 10 }}>
                <Text style={{ fontFamily: SANS, fontSize: 13, color: t.lab }}>no icon pack installed. get lawnicons (free, open source) →</Text>
              </Pressable>
            )}
          </View>
        )}
        <View>
          <Cap>APP LIST</Cap>
          <Choice label="app list" items={[['list', 'icon + text'], ['text', 'text'], ['grid', 'grid'], ['icons', 'icons']]} value={d.view} onChange={k => setD(x => ({ ...x, view: k as ListView }))} />
        </View>
        <View>
          <Cap>ALPHABET AT THE EDGE</Cap>
          <Choice label="alphabet at the edge" items={[['dots', 'dots'], ['scale', 'letters'], ['keys', 'letter keys']]} value={rail} onChange={k => saveChoice({ rail: k as Rail })} />
        </View>
        <View>
          <Cap>SHAPE</Cap>
          <Choice label="shape" items={SHAPES.map(k => [k, k])} value={v.shape} onChange={k => set({ shape: k as IconStyle['shape'] })} />
        </View>
        <View>
          <Cap>COLOUR</Cap>
              <Choice label="colour" items={[['app', 'app'], ['ink', 'mono'], ['accent', 'accent'], ['custom', 'custom']]} value={v.tone} onChange={k => set({ tone: k as IconStyle['tone'] })} />
              {v.tone === 'custom' ? (
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
                  {HUES.map(hue => (
                    <Pressable
                      key={hue}
                      accessibilityRole="button"
                      accessibilityLabel={`hue ${hue}`}
                      accessibilityState={{ selected: hue === v.hue }}
                      onPress={() => set({ hue })}
                      style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: hsl(hue, 62, t.dark ? 52 : 46), borderWidth: hue === v.hue ? 2 : 0, borderColor: t.ink }}
                    />
                  ))}
                </View>
              ) : null}
        </View>
        <View>
          <Cap>{dots ? 'TILE' : 'BUTTON'}</Cap>
          <Choice
            label={dots ? 'tile' : 'button'}
            items={dots ? [['solid', 'solid'], ['dim', 'dim'], ['none', 'none']] : [['solid', 'surface'], ['dim', 'tinted'], ['none', 'none']]}
            value={v.fill}
            onChange={k => set({ fill: k as IconStyle['fill'] })}
          />
        </View>
        {dots ? (
          <>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Cap>DOT SIZE</Cap>
                <Choice label="dot size" items={lv(['s', 'm', 'l'])} value={String(v.dots)} onChange={k => set({ dots: Number(k) as IconStyle['dots'] })} />
              </View>
              <View style={{ flex: 1 }}>
                <Cap>GLOW</Cap>
                <Choice label="glow" items={lv(['off', 'soft', 'high'])} value={String(v.glow)} onChange={k => set({ glow: Number(k) as IconStyle['glow'] })} />
              </View>
            </View>
            <View>
              <Cap>FAINT DOTS</Cap>
              <Choice label="faint dots" items={[['1', 'on'], ['0', 'off']]} value={v.ghost ? '1' : '0'} onChange={k => set({ ghost: k === '1' })} />
            </View>
          </>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="reset to default"
          onPress={() => setD(x => ({ ...x, ip: ICON_DEFAULTS, pack: 'plain' }))}
          style={{ height: 44, borderRadius: 22, borderWidth: 1, borderStyle: 'dotted', borderColor: t.mut, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: SANS, fontSize: 14, color: t.lab }}>reset</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
