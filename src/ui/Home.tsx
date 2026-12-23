import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View, type GestureResponderEvent } from 'react-native';
import { SANS } from '../lib/theme';
import type { Data } from '../lib/instr';
import type { AppInfo } from '../lib/search';
import { APP_GAP, ROWS, appTile, freeCells, rowsFor, usedRows, type Wid } from '../lib/widgets';
import { EditBar, FreeCell } from './Edit';
import type { Drag } from './Instruments';
import { Carried, Place, useDragGeo, useDragOcc, type Slot } from './Drag';
import { AppButton, useLayout, useTheme } from './kit';
export type { Slot };
import { BACKDROP } from '../lib/native';
import { Widget } from './Widget';


type Props = {
  // the widgets, the clock among them
  wid: Wid[];
  sigs: string[];
  d: Data;
  tray: (AppInfo | null)[];
  cols: 3 | 4; // app tiles in a row
  dock: (AppInfo | null)[];
  unread: number;
  heldSlot: string | null;
  dimmed: boolean;
  onWidget: (i: number, x: number, y: number) => void;
  onHoldWidget: (i: number) => void;
  onSwipeWidget: (i: number, d: 1 | -1) => void;
  onDragWidget: (i: number, g: Drag, done: boolean) => void;
  onApp: (a: AppInfo, e: GestureResponderEvent) => void;
  onHoldApp: (a: AppInfo, slot: Slot) => void;
  onAdd: (slot: Slot) => void;
  onEmptyHold: () => void;
  onEmptyTwice?: () => void; // two taps on empty space, one after the other
  whatsAppPkg: (a: AppInfo) => boolean;
  pill: React.ReactNode; // the live pill, drawn over the middle of the dock
  small: boolean; // the style is being chosen: the home shrinks and stays in view above the sheet
  hint: string; // what to do while the home is rearranged. the clock carries it; without a clock it is one plain line at the top
  tip: boolean; // nobody has held the home yet: one line says how
  // editing the home
  edit: boolean;
  sel: number | null; // the widget whose sheet is open
  mv: number | null; // the widget being moved by tap
  onCell: (c: number, r: number) => void;
  onDrop: (i: number, dc: number, dr: number) => void;
  onCarry: (i: number) => void;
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
  const { s, dy, top, bottom, still, w, h } = useLayout();
  const y = (n: number) => dy + n * s;
  // the grid starts a good way down from the status bar and ends above the first row of apps
  const gridTop = Math.max(y(104), top + 40 * s);
  // the apps are a grid of tiles stacked at the bottom, above the dock, where the thumb is. only the ones that hold an app
  // show; while the home is rearranged the next free places show too
  const tile = appTile(p.cols);
  const last = p.tray.reduce((n, a, i) => (a ? i : n), -1);
  // while the home is rearranged one more place shows, for the next app: only if it does not start a row where a widget is
  const shown = p.edit && last < 15 && rowsFor(last + 2, p.cols) >= usedRows(p.wid) ? last + 2 : last + 1;
  const dockBottom = Math.max(30 * s, bottom + 14 * s);
  // the two keys beside the pill are round and solid like it: a ring alone was lost on a picture
  const slotBtn = (a: AppInfo | null, slot: Slot, size: number, dotted: boolean) =>
    a ? (
      // a hold opens the app's card; a hold and a move carries it to another place (Drag.tsx)
      <Carried key={slot.kind + slot.i} app={a} from={slot} onHold={() => p.onHoldApp(a, slot)}>
      <AppButton
        app={a}
        size={size}
        round={dotted}
        tile
        glyph={38}
        held={p.heldSlot === slot.kind + slot.i}
        badge={p.unread > 0 && p.whatsAppPkg(a)}
        badgeRing={t.bg}
        onPress={e => p.onApp(a, e)}
      />
      </Carried>
    ) : (
      <AppButton key={slot.kind + slot.i} size={size} plus round={dotted} tile onPress={() => p.onAdd(slot)} />
    );
  // where the places are, for an app that is being carried: every place of the apps that may be used (a new row may
  // not start where a widget is), and the dock's two keys
  const geo = useDragGeo();
  const used = usedRows(p.wid);
  let max = 0;
  for (let n = 1; n <= 16 && rowsFor(n, p.cols) >= used; n++) {
    max = n;
  }
  useEffect(() => {
    if (geo) {
      geo.value = { left: 24 * s, base: h - (dockBottom + 82 * s), tile: tile * s, step: (tile + APP_GAP) * s, cols: p.cols, max, dockTop: h - dockBottom - 60 * s, dock: 60 * s, right: w - 24 * s };
    }
  }, [geo, s, h, w, dockBottom, tile, p.cols, max]);
  const occ = useDragOcc();
  const occSig = p.tray.map(a => (a ? 1 : 0)).join('');
  useEffect(() => {
    if (occ) {
      occ.value = [...occSig].map(Number);
    }
  }, [occ, occSig]);
  const z = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.timing(z, { toValue: p.small ? 0.48 : 1, duration: 340, easing: Easing.bezier(0.2, 0.9, 0.2, 1), useNativeDriver: true }).start();
  }, [p.small, z]);
  // two taps on empty space within a third of a second
  const tapAt = useRef(0);
  const twice = () => {
    const now = Date.now();
    if (now - tapAt.current < 320) {
      tapAt.current = 0;
      p.onEmptyTwice?.();
    } else {
      tapAt.current = now;
    }
  };
  return (
    <View style={{ flex: 1 }}>
      {/* a picture gets one flat layer over it, so the clock and the line stay readable. it does not shrink with the home.
          on the real home the window draws it (native.ts BACKDROP); here only for a small preview, or an older build */}
      {t.pic && (still || !BACKDROP) ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: t.dark ? '#000' : '#fff', opacity: t.dim }} /> : null}
    <Animated.View style={{ flex: 1, transformOrigin: 'top', transform: [{ scale: z }] }}>
      {/* empty space: hold for the options of the home */}
      <Pressable accessible={false} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} delayLongPress={520} onLongPress={p.edit ? undefined : p.onEmptyHold} onPress={p.edit ? undefined : twice} />
      <View pointerEvents="box-none" style={{ flex: 1, opacity: p.dimmed ? 0.15 : 1 }}>
        {/* the widgets: cells of 66 with gaps of 16, margins of 24 */}
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 24 * s, top: gridTop, width: 312 * s, height: (ROWS * 82 - 16) * s }}>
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
              onCarry={p.onCarry}
            />
          ))}
          {p.edit ? freeCells(p.wid).filter(([, r]) => r < rowsFor(shown, p.cols)).map(([c, r]) => <FreeCell key={`${c}${r}`} c={c} r={r} moving={p.mv != null} onPress={() => p.onCell(c, r)} />) : null}
        </View>
        {/* the apps: tiles in a grid, stacked up from the dock. the first row is the bottom one, so a new row never moves the others */}
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 24 * s, bottom: dockBottom + 60 * s + 22 * s, width: 312 * s + 1, flexDirection: 'row', flexWrap: 'wrap-reverse', gap: APP_GAP * s }}>
          {p.tray.slice(0, shown).map((a, i) =>
            a || p.edit ? (
              <View key={i} pointerEvents={a && p.edit ? 'none' : 'auto'} style={{ width: tile * s - 0.5, opacity: a && p.edit ? 0.2 : 1 }}>
                <Place i={i} style={{ alignItems: 'center' }}>{slotBtn(a, { kind: 't', i }, tile, false)}</Place>
              </View>
            ) : (
              <View key={i} style={{ width: tile * s - 0.5 }} />
            ),
          )}
        </View>
      </View>
      {p.edit && !p.wid.some(x => x.k === 'clock') ? (
        <Text pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: top + 14 * s, textAlign: 'center', fontFamily: SANS, fontSize: 13 * s, color: t.lab }}>
          {p.hint}
        </Text>
      ) : null}
      {p.edit ? <EditBar onSettings={p.onEditSettings} onDone={p.onDone} onAdd={p.onAddWidget} /> : null}
      <View
        pointerEvents="box-none"
        style={{ display: p.edit ? 'none' : 'flex', position: 'absolute', left: 24 * s, right: 24 * s, bottom: dockBottom, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        {/* 60: the one height of the dock (the pill and its round display are the same, see ui/Pill.tsx DOCK). they were 64 beside a pill of 54 */}
        {slotBtn(p.dock[0], { kind: 'd', i: 0 }, 60, true)}
        {slotBtn(p.dock[1], { kind: 'd', i: 1 }, 60, true)}
      </View>
      {p.tip && !p.edit ? (
        <Text pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: dockBottom + 64 * s, textAlign: 'center', fontFamily: SANS, fontSize: 12 * s, color: t.mut }}>
          touch and hold to customise
        </Text>
      ) : null}
      {p.edit ? null : p.pill}
    </Animated.View>
    </View>
  );
}
