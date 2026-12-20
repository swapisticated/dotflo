import React from 'react';
import { Pressable, Text, View, type GestureResponderEvent } from 'react-native';
import { PillDots } from './Disc';
import { Widget } from './Widget';
import { EditBar, FreeCell } from './Edit';
import { AppButton, Head, Mono, useLayout, useTheme } from './kit';
import { freeCells, type WOut, type Wid } from '../lib/widgets';
import type { AppInfo } from '../lib/search';

export type Slot = { kind: 't' | 'd'; i: number };

type Props = {
  head: [string, string];
  tag: string | null; // what is live, shown top right; null when the headline shows the date
  wid: Wid[];
  outs: WOut[];
  title: string;
  tray: (AppInfo | null)[];
  dock: (AppInfo | null)[];
  unread: number;
  playing: boolean;
  bars: number[];
  heldSlot: string | null;
  dimmed: boolean;
  onWidget: (i: number) => void;
  onHoldWidget: (i: number) => void;
  onSwipeWidget: (i: number, d: 1 | -1) => void;
  onApp: (a: AppInfo, e: GestureResponderEvent) => void;
  onHoldApp: (a: AppInfo, slot: Slot, e: GestureResponderEvent) => void;
  onAdd: (slot: Slot) => void;
  onPill: () => void;
  onEmptyHold: () => void;
  whatsAppPkg: (a: AppInfo) => boolean;
  // editing the home
  edit: boolean;
  sel: number | null; // the widget whose sheet is open
  mv: number | null; // the widget being moved by tap
  onCell: (c: number, r: number) => void;
  onDrop: (i: number, dc: number, dr: number) => void;
  onDone: () => void;
  onEditSettings: () => void;
  onAddWidget: () => void;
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
        badgeRing={t.bg}
        onPress={e => p.onApp(a, e)}
        onLongPress={e => p.onHoldApp(a, slot, e)}
      />
    ) : (
      <AppButton key={slot.kind + slot.i} size={size} plus onPress={() => p.onAdd(slot)} />
    );
  return (
    <View style={{ flex: 1 }}>
      {/* empty space: hold to edit the home */}
      <Pressable accessible={false} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} delayLongPress={520} onLongPress={p.edit ? undefined : p.onEmptyHold} />
      <View pointerEvents="box-none" style={{ flex: 1, opacity: p.dimmed ? 0.15 : 1 }}>
        <View pointerEvents="none" style={{ position: 'absolute', left: 20 * s, right: 20 * s, top: headTop }}>
          <Head a={p.head[0]} b={p.head[1]} />
        </View>
        {p.tag ? (
          <View pointerEvents="none" style={{ position: 'absolute', right: 20 * s, top: headTop + 6 * s, flexDirection: 'row', alignItems: 'center', gap: 7 * s }}>
            <Mono>{p.tag}</Mono>
            <View style={{ width: 7 * s, height: 7 * s, backgroundColor: t.acc }} />
          </View>
        ) : null}
        {/* the widget area: 4 by 4 cells of 76 with gaps of 8 */}
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 16 * s, top: y(146), width: 328 * s, height: 328 * s }}>
          {p.wid.map((x, i) => (
            <Widget
              key={`${x.k}${x.c}${x.r}${x.w}${x.h}`}
              i={i}
              x={x}
              o={p.outs[i]}
              title={p.title}
              playing={p.playing}
              onTap={() => p.onWidget(i)}
              onHold={() => p.onHoldWidget(i)}
              onSwipe={d => p.onSwipeWidget(i, d)}
              edit={p.edit}
              sel={p.sel === i}
              moving={p.mv === i}
              onDrop={(dc, dr) => p.onDrop(i, dc, dr)}
            />
          ))}
          {p.edit ? freeCells(p.wid).map(([c, r]) => <FreeCell key={`${c}${r}`} c={c} r={r} moving={p.mv != null} onPress={() => p.onCell(c, r)} />) : null}
        </View>
        {/* eight apps in two rows of four */}
        <View
          pointerEvents={p.edit ? 'none' : 'box-none'}
          style={{ position: 'absolute', left: 16 * s, top: y(482), width: 328 * s, flexDirection: 'row', flexWrap: 'wrap', opacity: p.edit ? 0.2 : 1 }}>
          {p.tray.map((a, i) => (
            <View key={i} style={{ width: '25%', alignItems: 'center', marginVertical: 8 * s }}>
              {slotBtn(a, { kind: 't', i }, 60, false)}
            </View>
          ))}
        </View>
      </View>
      {p.edit ? <EditBar onSettings={p.onEditSettings} onDone={p.onDone} onAdd={p.onAddWidget} /> : null}
      <View
        pointerEvents="box-none"
        style={{
          display: p.edit ? 'none' : 'flex',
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
