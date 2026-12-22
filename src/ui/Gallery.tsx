import React, { useEffect, useRef } from 'react';
import { Animated, Easing, FlatList, Linking, Pressable, Text, View } from 'react-native';
import type { Data } from '../lib/instr';
import { Sys } from '../lib/native';
import { SANS } from '../lib/theme';
import { ABOUT, KIND, KINDS, NAME, dims, sz, type Kind, type Wid } from '../lib/widgets';
import { Instrument } from './Instruments';
import { Ic, LayoutCtx, useLayout, useTheme, type IconName } from './kit';

// what a hold on the wallpaper leads to, done the way other launchers do it:
// a bar along the bottom (widgets, wallpaper, style, settings), and a gallery where every widget is drawn as it is.

export type MenuKey = 'widgets' | 'wallpaper' | 'settings';
const TILES: [MenuKey, IconName][] = [['widgets', 'grid'], ['wallpaper', 'picture'], ['settings', 'settings']];

/** the user's photos in android's picker, then the phone's crop screen. a build made before this opens the phone's wallpaper apps instead */
export const pickWallpaper = () => (Sys.pickWallpaper ? Sys.pickWallpaper() : Linking.sendIntent('android.intent.action.SET_WALLPAPER').catch(() => {}));

/** the bar that comes up on a hold: three plain choices */
export function HomeMenu({ open, onPick, onClose }: { open: boolean; onPick: (k: MenuKey) => void; onClose: () => void }) {
  const t = useTheme();
  const { s, bottom } = useLayout();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: open ? 1 : 0, duration: 240, easing: Easing.bezier(0.2, 0.9, 0.2, 1), useNativeDriver: true }).start();
  }, [open, v]);
  return (
    <View pointerEvents={open ? 'auto' : 'none'} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 6 }}>
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#000', opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] }) }} />
      <Pressable accessibilityLabel="close" style={{ flex: 1 }} onPress={onClose} />
      <Animated.View
        style={{ position: 'absolute', left: 12 * s, right: 12 * s, bottom: Math.max(22 * s, bottom + 8 * s), flexDirection: 'row', gap: 6 * s, padding: 8 * s, borderRadius: 30 * s, backgroundColor: t.sf, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [24 * s, 0] }) }] }}>
        {TILES.map(([k, icon]) => (
          <Pressable key={k} accessibilityRole="button" accessibilityLabel={k} onPress={() => onPick(k)} style={({ pressed }) => ({ flex: 1, height: 84 * s, borderRadius: 22 * s, alignItems: 'center', justifyContent: 'center', gap: 9 * s, backgroundColor: pressed ? t.key : 'transparent' })}>
            <Ic name={icon} size={24 * s} w={1.6} />
            <Text style={{ fontFamily: SANS, fontSize: 12 * s, color: t.ink }}>{k}</Text>
          </Pressable>
        ))}
      </Animated.View>
    </View>
  );
}

// one row per kind of widget, its sizes side by side. the previews are the real widgets drawn at 55%,
// so a whole row fits the width and a page shows five or six kinds instead of two
const PREVIEW = 0.55;

/** a sheet over the home: what the widget is, then each size it comes in. a tap on a size adds it */
export function Gallery({ open, wid, d, onPick, onClose }: { open: boolean; wid: Wid[]; d: Data; onPick: (k: Kind, size: string) => void; onClose: () => void }) {
  const t = useTheme();
  const layout = useLayout();
  const { s, h, top, bottom } = layout;
  const small = React.useMemo(() => ({ ...layout, s: s * PREVIEW, still: true }), [layout, s]); // previews are pictures: nothing in them runs
  const v = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = React.useState(open);
  // the sheet comes up at once and empty; the drawings go in after it has started to move. drawing every widget first
  // held the whole home still for over a second
  const [filled, setFilled] = React.useState(false);
  useEffect(() => {
    const id = open ? setTimeout(() => setFilled(true), 120) : undefined;
    if (!open) {
      setFilled(false);
    }
    return () => clearTimeout(id);
  }, [open]);
  useEffect(() => {
    if (open) {
      setMounted(true);
    }
    Animated.timing(v, { toValue: open ? 1 : 0, duration: 320, easing: Easing.bezier(0.2, 0.9, 0.2, 1), useNativeDriver: true }).start(({ finished }) => finished && !open && setMounted(false));
  }, [open, v]);
  if (!mounted) {
    return null;
  }
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 7 }} pointerEvents={open ? 'auto' : 'none'}>
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#000', opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }) }} />
      <Pressable accessibilityLabel="close" style={{ height: top + 56 * s }} onPress={onClose} />
      <Animated.View style={{ flex: 1, backgroundColor: t.sf, borderTopLeftRadius: 34 * s, borderTopRightRadius: 34 * s, overflow: 'hidden', transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [h, 0] }) }] }}>
        <View style={{ alignItems: 'center', paddingTop: 10 * s }}>
          <View style={{ width: 36 * s, height: 4 * s, borderRadius: 2 * s, backgroundColor: t.lab, opacity: 0.5 }} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22 * s, paddingTop: 12 * s, paddingBottom: 6 * s }}>
          <View>
            <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 22 * s, letterSpacing: -0.4, color: t.ink }}>widgets</Text>
            <Text style={{ fontFamily: SANS, fontSize: 12 * s, color: t.lab }}>tap one to add it to the home screen</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="close" onPress={onClose} hitSlop={10} style={{ width: 40 * s, height: 40 * s, borderRadius: 20 * s, backgroundColor: t.key, alignItems: 'center', justifyContent: 'center' }}>
            <Ic name="close" size={18 * s} w={1.8} />
          </Pressable>
        </View>
        <FlatList
          data={filled ? KINDS : []}
          keyExtractor={k => k}
          initialNumToRender={2}
          maxToRenderPerBatch={2}
          windowSize={7}
          contentContainerStyle={{ paddingHorizontal: 14 * s, paddingBottom: bottom + 30 * s }}
          renderItem={({ item: k }) => (
            <View style={{ marginTop: 10 * s, borderRadius: 24 * s, backgroundColor: t.bg, paddingHorizontal: 14 * s, paddingTop: 12 * s, paddingBottom: 14 * s }}>
              <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 14 * s, color: t.ink, marginBottom: 10 * s }}>{ABOUT[k]}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', columnGap: 14 * s, rowGap: 12 * s }}>
                {KIND[k].map(size => {
                  const [w, hh] = dims(size);
                  const has = wid.some(x => x.k === k && sz(x) === size);
                  return (
                    <Pressable key={size} accessibilityRole="button" accessibilityLabel={`add ${NAME[`${k} ${size}`]}`} disabled={has} onPress={() => onPick(k, size)} style={({ pressed }) => ({ alignItems: 'center', gap: 6 * s, opacity: has ? 0.35 : 1, transform: [{ scale: pressed ? 0.96 : 1 }] })}>
                      <View pointerEvents="none" style={{ width: (w * 76 + (w - 1) * 8) * small.s, height: (hh * 76 + (hh - 1) * 8) * small.s }}>
                        <LayoutCtx.Provider value={small}>
                          <Instrument x={{ k, c: 0, r: 0, w, h: hh, l: 0 }} d={d} drag={null} tap={null} />
                        </LayoutCtx.Provider>
                      </View>
                      <Text style={{ fontFamily: SANS, fontSize: 11 * s, color: t.lab }}>{has ? 'added' : size.replace('x', ' × ')}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}
        />
      </Animated.View>
    </View>
  );
}
