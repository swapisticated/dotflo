import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View, type GestureResponderEvent } from 'react-native';
import { SANS } from '../lib/theme';
import type { Data } from '../lib/instr';
import type { AppInfo } from '../lib/search';
import type { Clock } from '../lib/store';
import { freeCells, usedRows, type Wid } from '../lib/widgets';
import { Hero, type Mark } from './Clock';
import { EditBar, FreeCell } from './Edit';
import type { Drag } from './Instruments';
import { AppButton, useLayout, useTheme } from './kit';
import { Widget } from './Widget';

export type Slot = { kind: 't' | 'd'; i: number };

type Props = {
  // the top: the clock, one serif line, small marks
  clock: Clock;
  now: Date;
  line: string;
  marks: Mark[];
  tall: boolean; // the line is the user's own words and may take two lines
  // the instruments
  wid: Wid[];
  sigs: string[];
  d: Data;
  tray: (AppInfo | null)[];
  dock: (AppInfo | null)[];
  unread: number;
  heldSlot: string | null;
  dimmed: boolean;
  onWidget: (i: number, x: number, y: number) => void;
  onHoldWidget: (i: number) => void;
  onSwipeWidget: (i: number, d: 1 | -1) => void;
  onDragWidget: (i: number, g: Drag, done: boolean) => void;
  onApp: (a: AppInfo, e: GestureResponderEvent) => void;
  onHoldApp: (a: AppInfo, slot: Slot, e: GestureResponderEvent) => void;
  onAdd: (slot: Slot) => void;
  onEmptyHold: () => void;
  whatsAppPkg: (a: AppInfo) => boolean;
  pill: React.ReactNode; // the live pill, drawn over the middle of the dock
  small: boolean; // the style is being chosen: the home shrinks and stays in view above the sheet
  tip: boolean; // nobody has held the home yet: one line says how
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

/**
 * the home as the face of a device (docs/instruments.md): the clock, the instruments on a 4-column grid,
 * the apps as round keys right under them, the dock with the live pill.
 */
export function Home(p: Props) {
  const t = useTheme();
  const { s, dy, top, bottom } = useLayout();
  const y = (n: number) => dy + n * s;
  const beside = p.clock === 'cut' || p.clock === 'hands';
  const heroTop = Math.max(y(beside ? 42 : 52), top + 12 * s);
  const gridTop = y(p.tall && !beside ? 276 : 236) + Math.max(0, heroTop - y(beside ? 42 : 52));
  // the apps sit right under the last row that holds something. with a row to spare there are two rows of them
  const rows = p.edit ? 4 : usedRows(p.wid);
  const trayRows = rows <= 3 ? 2 : 1;
  const dockBottom = Math.max(30 * s, bottom + 14 * s);
  const slotBtn = (a: AppInfo | null, slot: Slot, size: number, dotted: boolean) =>
    a ? (
      <AppButton
        key={slot.kind + slot.i}
        app={a}
        size={size}
        dotted={dotted}
        flat={dotted}
        round
        held={p.heldSlot === slot.kind + slot.i}
        badge={p.unread > 0 && p.whatsAppPkg(a)}
        badgeRing={t.bg}
        onPress={e => p.onApp(a, e)}
        onLongPress={e => p.onHoldApp(a, slot, e)}
      />
    ) : (
      <AppButton key={slot.kind + slot.i} size={size} plus onPress={() => p.onAdd(slot)} />
    );
  const z = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.timing(z, { toValue: p.small ? 0.48 : 1, duration: 340, easing: Easing.bezier(0.2, 0.9, 0.2, 1), useNativeDriver: true }).start();
  }, [p.small, z]);
  return (
    <Animated.View style={{ flex: 1, transformOrigin: 'top', transform: [{ scale: z }] }}>
      {/* a picture gets one flat layer over it, so the clock and the serif line stay readable */}
      {t.pic ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: t.dark ? '#000' : '#fff', opacity: t.dim }} /> : null}
      {/* empty space: hold for the options of the home */}
      <Pressable accessible={false} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} delayLongPress={520} onLongPress={p.edit ? undefined : p.onEmptyHold} />
      <View pointerEvents="box-none" style={{ flex: 1, opacity: p.dimmed ? 0.15 : 1 }}>
        <View pointerEvents="none" style={{ position: 'absolute', left: 22 * s, right: 16 * s, top: heroTop }}>
          <Hero kind={p.clock} now={p.now} line={p.line} marks={p.marks} tall={p.tall} />
        </View>
        {/* the instruments: 4 by 4 cells of 76 with gaps of 8 */}
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 16 * s, top: gridTop, width: 328 * s, height: 328 * s }}>
          {p.wid.map((x, i) => (
            <Widget
              key={`${x.k}${x.c}${x.r}${x.w}${x.h}`}
              i={i}
              x={x}
              d={p.d}
              sig={p.sigs[i]}
              onTap={p.onWidget}
              onHold={p.onHoldWidget}
              onSwipe={p.onSwipeWidget}
              onDrag={p.onDragWidget}
              edit={p.edit}
              sel={p.sel === i}
              moving={p.mv === i}
              onDrop={p.onDrop}
            />
          ))}
          {p.edit ? freeCells(p.wid).map(([c, r]) => <FreeCell key={`${c}${r}`} c={c} r={r} moving={p.mv != null} onPress={() => p.onCell(c, r)} />) : null}
        </View>
        {/* the apps: the same round keys */}
        <View
          pointerEvents={p.edit ? 'none' : 'box-none'}
          style={{ position: 'absolute', left: 16 * s, top: gridTop + (rows ? rows * 84 + 8 : 0) * s, width: 328 * s, flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 * s, opacity: p.edit ? 0.2 : 1 }}>
          {p.tray.slice(0, trayRows * 4).map((a, i) => (
            <View key={i} style={{ width: '25%', alignItems: 'center' }}>
              {slotBtn(a, { kind: 't', i }, 58, false)}
            </View>
          ))}
        </View>
      </View>
      {p.edit ? <EditBar onSettings={p.onEditSettings} onDone={p.onDone} onAdd={p.onAddWidget} /> : null}
      <View
        pointerEvents="box-none"
        style={{ display: p.edit ? 'none' : 'flex', position: 'absolute', left: 22 * s, right: 22 * s, bottom: dockBottom, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        {slotBtn(p.dock[0], { kind: 'd', i: 0 }, 54, true)}
        {slotBtn(p.dock[1], { kind: 'd', i: 1 }, 54, true)}
      </View>
      {p.tip && !p.edit ? (
        <Text pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: dockBottom + 64 * s, textAlign: 'center', fontFamily: SANS, fontSize: 12 * s, color: t.mut }}>
          touch and hold to customise
        </Text>
      ) : null}
      {p.edit ? null : p.pill}
    </Animated.View>
  );
}
