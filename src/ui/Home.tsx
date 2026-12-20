import React from 'react';
import { Pressable, Text, View, type GestureResponderEvent } from 'react-native';
import { DotField } from './DotField';
import { Disc, PillDots } from './Disc';
import { AppButton, Head, Mono, useLayout, useTheme } from './kit';
import type { Face } from '../lib/faces';
import type { AppInfo } from '../lib/search';

export type Slot = { kind: 't' | 'd'; i: number };

type Props = {
  face: Face;
  faceName: string;
  faceNo: number;
  faceCount: number;
  tray: (AppInfo | null)[];
  dock: (AppInfo | null)[];
  unread: number;
  playing: boolean;
  bars: number[];
  caption: [string, string] | null;
  heldSlot: string | null;
  dimmed: boolean;
  onTapField: (row: number) => void;
  onHoldField: () => void;
  onSwipeField: (d: 1 | -1) => void;
  onDisc: () => void;
  onApp: (a: AppInfo, e: GestureResponderEvent) => void;
  onHoldApp: (a: AppInfo, slot: Slot, e: GestureResponderEvent) => void;
  onAdd: (slot: Slot) => void;
  onPill: () => void;
  onEmptyHold: () => void;
  whatsAppPkg: (a: AppInfo) => boolean;
};

export function Home(p: Props) {
  const t = useTheme();
  const { s, dy, top, bottom } = useLayout();
  const y = (n: number) => dy + n * s;
  const headTop = Math.max(y(58), top + 20 * s);
  const slotBtn = (a: AppInfo | null, slot: Slot, size: number, dotted: boolean) =>
    a ? (
      <AppButton
        key={slot.kind + slot.i}
        app={a}
        size={size}
        dotted={dotted}
        flat={dotted}
        held={p.heldSlot === slot.kind + slot.i}
        badge={p.unread > 0 && p.whatsAppPkg(a)}
        badgeRing={t.tray}
        onPress={e => p.onApp(a, e)}
        onLongPress={e => p.onHoldApp(a, slot, e)}
      />
    ) : (
      <AppButton key={slot.kind + slot.i} size={size} plus onPress={() => p.onAdd(slot)} />
    );
  return (
    <View style={{ flex: 1 }}>
      {/* empty space: hold for settings */}
      <Pressable accessible={false} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} delayLongPress={520} onLongPress={p.onEmptyHold} />
      <View pointerEvents="box-none" style={{ flex: 1, opacity: p.dimmed ? 0.15 : 1 }}>
        <View pointerEvents="none" style={{ position: 'absolute', left: 20 * s, right: 20 * s, top: headTop }}>
          <Head a={p.face.line1} b={p.face.line2} />
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', right: 20 * s, top: headTop + 6 * s, flexDirection: 'row', alignItems: 'center', gap: 7 * s }}>
          <Mono>{`${p.faceName} ${p.faceNo}/${p.faceCount}`}</Mono>
          <View style={{ width: 7 * s, height: 7 * s, backgroundColor: t.acc }} />
        </View>
        <View style={{ position: 'absolute', left: 18 * s, top: y(146) }}>
          <DotField face={p.face} label={p.faceName} onTap={p.onTapField} onHold={p.faceName === 'tasks' ? p.onHoldField : undefined} onSwipe={p.onSwipeField} />
        </View>
        <View style={{ position: 'absolute', left: 18 * s, right: 18 * s, top: y(382), flexDirection: 'row', justifyContent: 'space-between' }}>
          <Disc playing={p.playing} onPress={p.onDisc} />
          <View
            style={{
              width: 154 * s,
              height: 154 * s,
              borderRadius: 38 * s,
              backgroundColor: t.tray,
              flexDirection: 'row',
              flexWrap: 'wrap',
              padding: 9 * s,
            }}>
            {p.tray.map((a, i) => (
              <View key={i} style={{ width: '50%', height: '50%', alignItems: 'center', justifyContent: 'center' }}>
                {slotBtn(a, { kind: 't', i }, 60, false)}
              </View>
            ))}
          </View>
        </View>
        {p.caption ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: 20 * s, right: 20 * s, top: y(552) }}>
            <Head a={p.caption[0]} b={p.caption[1]} size={17} />
          </View>
        ) : null}
      </View>
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          left: 18 * s,
          right: 18 * s,
          bottom: Math.max(30 * s, bottom + 14 * s),
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
        {slotBtn(p.dock[0], { kind: 'd', i: 0 }, 54, true)}
        <Pressable
          onPress={p.onPill}
          accessibilityRole="button"
          accessibilityLabel="search"
          style={({ pressed }) => ({
            width: 136 * s,
            height: 54 * s,
            borderRadius: 27 * s,
            backgroundColor: t.sf,
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ scale: pressed ? 0.95 : 1 }],
          })}>
          <PillDots unread={p.unread} bars={p.bars} />
        </Pressable>
        {slotBtn(p.dock[1], { kind: 'd', i: 1 }, 54, true)}
      </View>
      <Text style={{ display: 'none' }}>{''}</Text>
    </View>
  );
}
