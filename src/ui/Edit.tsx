import React from 'react';
import { SANS } from '../lib/theme';
import { Pressable, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { ABOUT, KIND, KINDS, NAME, dims, nameOf, spot, sz, type Kind, type Wid } from '../lib/widgets';
import { Head, Ic, useLayout, useTheme } from './kit';

/** a size drawn as its shape: circle, pill, square, wide. filled when it is the current one */
function Shape({ size, small, on, off, onPress, label }: { size: string; small?: boolean; on?: boolean; off?: boolean; onPress: () => void; label?: string }) {
  const t = useTheme();
  const { s } = useLayout();
  const [w, h] = dims(size);
  const u = (small ? 18 : 26) * s; // one cell
  const g = (small ? 2 : 4) * s;
  const width = w * u + (w - 1) * g;
  const height = h * u + (h - 1) * g;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={size}
      accessibilityState={{ selected: !!on, disabled: !!off }}
      disabled={off}
      onPress={onPress}
      style={{ alignItems: 'center', gap: 5 * s, padding: (small ? 5 : 8) * s, opacity: off ? 0.3 : 1 }}>
      <View
        style={{
          width,
          height,
          borderRadius: w === 1 && h === 1 ? width / 2 : h === 1 ? height / 2 : (small ? 10 : 14) * s,
          borderWidth: 1.5,
          borderColor: on ? t.ink : t.mut,
          backgroundColor: on ? t.ink : 'transparent',
        }}
      />
      <Text style={{ fontFamily: SANS, fontSize: 11 * s, color: on ? t.ink : t.lab }}>{label ?? size}</Text>
    </Pressable>
  );
}

const Btn = ({ label, onPress }: { label: string; onPress: () => void }) => {
  const t = useTheme();
  const { s } = useLayout();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({ flex: 1, height: 46 * s, borderRadius: 23 * s, borderWidth: 1, borderColor: t.mut, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.96 : 1 }] })}>
      <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 14 * s, color: t.ink }}>{label}</Text>
    </Pressable>
  );
};

const cap = (k: string) => k[0].toUpperCase() + k.slice(1);

/** the sheet for one widget while editing: its sizes, then move, change, remove */
export function WidgetSheet({ wid, i, onSize, onMove, onChange, onRemove }: { wid: Wid[]; i: number; onSize: (size: string) => void; onMove: () => void; onChange: () => void; onRemove: () => void }) {
  const { s } = useLayout();
  const x = wid[i];
  if (!x) {
    return null;
  }
  return (
    <View>
      <Head a={cap(nameOf(x))} b={`${ABOUT[x.k]}, ${sz(x)}`} size={28} style={{ marginBottom: 14 * s }} />
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: 10 * s }}>
        {KIND[x.k].map(size => {
          const [w, h] = dims(size);
          return <Shape key={size} size={size} label={NAME[`${x.k} ${size}`]} on={size === sz(x)} off={!spot(wid, w, h, i, x.c, x.r)} onPress={() => onSize(size)} />;
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 * s }}>
        <Btn label="move" onPress={onMove} />
        <Btn label="change" onPress={onChange} />
        <Btn label="remove" onPress={onRemove} />
      </View>
    </View>
  );
}

/** pick a widget and its size. sizes with no room anywhere are greyed out */
export function Picker({ wid, skip, change, onPick }: { wid: Wid[]; skip: number; change: boolean; onPick: (k: Kind, size: string) => void }) {
  const t = useTheme();
  const { s } = useLayout();
  return (
    <View>
      <Head a={change ? 'Change widget' : 'Add a widget'} b="pick one and its size" size={28} style={{ marginBottom: 8 * s }} />
      {KINDS.map(k => (
        <View key={k} style={{ minHeight: 50 * s, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 16 * s, color: t.ink }}>{ABOUT[k]}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
            {KIND[k].map(size => {
              const [w, h] = dims(size);
              return <Shape key={size} size={size} label={NAME[`${k} ${size}`]} small off={!spot(wid, w, h, skip)} onPress={() => onPick(k, size)} />;
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

/** a free cell while editing: one small plus, so twenty of them stay quiet. while a widget is being moved, a dotted square in the accent */
export function FreeCell({ c, r, moving, onPress }: { c: number; r: number; moving: boolean; onPress: () => void }) {
  const t = useTheme();
  const { s } = useLayout();
  const z = 76 * s;
  const col = moving ? t.acc : t.mut;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={moving ? 'put it here' : 'add a widget here'}
      onPress={onPress}
      style={{ position: 'absolute', left: c * 84 * s, top: r * 84 * s, width: z, height: z, alignItems: 'center', justifyContent: 'center' }}>
      {moving ? (
        <Svg width={z} height={z} style={{ position: 'absolute' }}>
          <Rect x={0.5} y={0.5} width={z - 1} height={z - 1} rx={24 * s} fill="none" stroke={col} strokeWidth={1} strokeDasharray="1 4" strokeLinecap="round" />
        </Svg>
      ) : null}
      <Ic name="plus" size={(moving ? 20 : 12) * s} w={1.4} color={col} />
    </Pressable>
  );
}

/** while editing, the dock becomes: settings, done, add a widget */
export function EditBar({ onSettings, onDone, onAdd }: { onSettings: () => void; onDone: () => void; onAdd: () => void }) {
  const t = useTheme();
  const { s, bottom } = useLayout();
  const ring = { width: 54 * s, height: 54 * s, borderRadius: 27 * s, borderWidth: 1, borderStyle: 'dotted' as const, borderColor: t.mut, alignItems: 'center' as const, justifyContent: 'center' as const };
  return (
    <View
      style={{ position: 'absolute', left: 18 * s, right: 18 * s, bottom: Math.max(30 * s, bottom + 14 * s), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Pressable accessibilityRole="button" accessibilityLabel="settings" onPress={onSettings} style={ring}>
        <Ic name="settings" size={22 * s} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="done"
        onPress={onDone}
        style={({ pressed }) => ({ width: 136 * s, height: 54 * s, borderRadius: 27 * s, backgroundColor: t.ink, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.95 : 1 }] })}>
        <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 16 * s, color: t.bg }}>done</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="add a widget" onPress={onAdd} style={ring}>
        <Ic name="plus" size={24 * s} />
      </Pressable>
    </View>
  );
}
