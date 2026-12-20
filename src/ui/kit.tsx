import React, { createContext, useContext, useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MONO, type Theme } from '../lib/theme';
import { useIcon } from '../lib/native';
import { GRID, dotArt, dotPaths } from '../lib/dotIcons';
import { lookFor } from '../lib/iconStyle';
import type { Look } from '../lib/iconStyle';
import { useStore } from '../lib/store';
import type { AppInfo } from '../lib/search';

// the prototype is drawn on a 360 by 800 phone. everything here is in those units and scaled.
export type Layout = { s: number; w: number; h: number; top: number; bottom: number; dy: number };

export const LayoutCtx = createContext<Layout>({ s: 1, w: 360, h: 800, top: 0, bottom: 0, dy: 0 });
export const ThemeCtx = createContext<Theme>(null as unknown as Theme);
export const useLayout = () => useContext(LayoutCtx);
export const useTheme = () => useContext(ThemeCtx);

/** the size of the real screen. `measured` is the root view's own size: on some phones the window
 *  height reports less than the view really covers, which left the closed app list peeking in */
export function useMakeLayout(measured: { width: number; height: number } | null): Layout {
  const win = useWindowDimensions();
  const ins = useSafeAreaInsets();
  const width = measured?.width || win.width;
  const height = Math.max(measured?.height ?? 0, win.height);
  return useMemo(() => {
    const s = Math.min(width / 360, height / 800);
    return { s, w: width, h: height, top: ins.top, bottom: ins.bottom, dy: Math.max(0, (height - 800 * s) / 2) };
  }, [width, height, ins.top, ins.bottom]);
}

export const Ink = ({ children, style, ...p }: React.ComponentProps<typeof Text>) => {
  const t = useTheme();
  return (
    <Text {...p} style={[{ color: t.ink }, style]}>
      {children}
    </Text>
  );
};

/** the two-line headline: first line ink, second line grey */
export function Head({ a, b, size = 34, style }: { a: string; b: string; size?: number; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const { s } = useLayout();
  const f = size * Math.min(1, s * 1.02);
  const base: TextStyle = {
    fontSize: f,
    lineHeight: f * 1.02,
    fontWeight: '700',
    letterSpacing: -1.2 * (f / 34),
    includeFontPadding: false,
  };
  return (
    <View style={style} accessible accessibilityRole="header" accessibilityLabel={`${a}, ${b}`}>
      <Text numberOfLines={1} style={[base, { color: t.ink }]}>
        {a}
      </Text>
      <Text numberOfLines={1} style={[base, { color: t.mut }]}>
        {b}
      </Text>
    </View>
  );
}

export const Mono = ({ children, style, ...p }: React.ComponentProps<typeof Text>) => {
  const t = useTheme();
  return (
    <Text {...p} style={[{ fontFamily: MONO, fontSize: 11, color: t.lab }, style]}>
      {children}
    </Text>
  );
};

// ---------- icons: drawn, not font glyphs ----------
const P = {
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM16 16l4.5 4.5',
  up: 'M12 19V5M6 11l6-6 6 6',
  check: 'M5 12.5l4.5 4.5L19 7',
  arrow: 'M5 12h14M13 6l6 6-6 6',
};

export function Ic({ name, size = 24, color }: { name: keyof typeof P; size?: number; color?: string }) {
  const t = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color ?? t.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d={P[name]} />
    </Svg>
  );
}

// ---------- the round app button ----------
type BtnProps = {
  app?: AppInfo | null;
  size?: number;
  label?: string;
  onPress?: (e: GestureResponderEvent) => void;
  onLongPress?: (e: GestureResponderEvent) => void;
  delay?: number;
  badge?: boolean;
  badgeRing?: string;
  invert?: boolean;
  dotted?: boolean;
  plus?: boolean;
  flat?: boolean;
  held?: boolean;
  children?: React.ReactNode;
};

export function AppButton({ app, size = 60, label, onPress, onLongPress, delay = 380, badge, badgeRing, invert, dotted, plus, flat, held, children }: BtnProps) {
  const t = useTheme();
  const { s } = useLayout();
  const d = size * s;
  const inv = invert || held;
  const ip = useStore(st => st.ip);
  const look = lookFor(flat ? { ...ip, fill: 'none' } : ip, t, app?.packageName ?? '', app?.name ?? '', d);
  const bg = dotted || plus ? 'transparent' : look.bg;
  const fg = plus ? t.mut : look.fg;
  const radius = plus || dotted ? d / 2 : look.radius;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? app?.name ?? 'add an app'}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={delay}
      style={({ pressed }) => [
        {
          width: d,
          height: d,
          borderRadius: radius,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ scale: pressed ? 0.9 : 1 }],
        },
        (dotted || plus) && { borderWidth: 1, borderStyle: 'dotted', borderColor: inv ? t.ink : t.mut },
        inv && !(dotted || plus) && { borderWidth: 1.5, borderColor: t.ink },
      ]}>
      {plus ? <Ic name="plus" color={fg} size={26 * s} /> : children ?? <Glyph app={app} size={d} look={look} />}
      {badge ? (
        <View
          style={{
            position: 'absolute',
            right: 2 * s,
            top: 2 * s,
            width: 11 * s,
            height: 11 * s,
            borderRadius: 6 * s,
            backgroundColor: t.acc,
            borderWidth: 2 * s,
            borderColor: badgeRing ?? t.tray,
          }}
        />
      ) : null}
    </Pressable>
  );
}

/** the app's icon: drawn in dots (the icon pack), or with the pack off, its themed one-colour icon or first letter */
export function Glyph({ app, size, look }: { app?: AppInfo | null; size: number; look: Look }) {
  const style = useStore(st => st.icons);
  const uri = useIcon(app?.packageName);
  const color = look.fg;
  if (!app) {
    return null;
  }
  if (style === 'dots') {
    return <DotIcon app={app} size={size * 0.68} look={look} />;
  }
  if (uri) {
    return <Image source={{ uri }} style={{ width: size * 0.62, height: size * 0.62, tintColor: color }} fadeDuration={0} />;
  }
  return (
    <Text style={{ fontFamily: MONO, fontWeight: '700', fontSize: size * 0.4, color, includeFontPadding: false }}>
      {app.name.trim().charAt(0).toLowerCase() || '?'}
    </Text>
  );
}

const PITCH = 10;
const pathCache = new Map<string, { on: string; off: string; halo: string }>();

/** one app icon on a 9 by 9 grid of dots: lit dots in the tone, the rest faint, with an optional glow */
export const DotIcon = React.memo(function DotIcon({ app, size, look }: { app: AppInfo; size: number; look: Look }) {
  const key = `${app.packageName}|${app.name}|${look.dotR}|${look.glow}`;
  let p = pathCache.get(key);
  if (!p) {
    const rows = dotArt(app.packageName, app.name).rows;
    const lit = dotPaths(rows, PITCH, look.dotR, 1.3);
    p = { ...lit, halo: look.glow ? dotPaths(rows, PITCH, look.dotR + (look.glow === 2 ? 3.4 : 2), 0).on : '' };
    pathCache.set(key, p);
  }
  const box = GRID * PITCH;
  return (
    <Svg width={(size * (box + 12)) / box} height={(size * (box + 12)) / box} viewBox={`-6 -6 ${box + 12} ${box + 12}`}>
      <Path d={p.off} fill={look.ghost} />
      {p.halo ? <Path d={p.halo} fill={look.fg} fillOpacity={look.glow === 2 ? 0.3 : 0.22} /> : null}
      <Path d={p.on} fill={look.fg} />
    </Svg>
  );
});

export const styles = StyleSheet.create({ fill: { ...StyleSheet.absoluteFillObject } });

/** the wide button: a dark surface with a thin line. primary has an ink outline and an arrow, ghost a dotted one */
export function Pill({ label, onPress, ghost, disabled }: { label: string; onPress: () => void; ghost?: boolean; disabled?: boolean }) {
  const t = useTheme();
  const { s } = useLayout();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: ghost ? 0.8 : 1.6,
        height: 58 * s,
        borderRadius: 29 * s,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10 * s,
        paddingHorizontal: 12 * s,
        backgroundColor: ghost ? 'transparent' : t.sf,
        borderWidth: 1,
        borderStyle: ghost ? 'dotted' : 'solid',
        borderColor: ghost ? t.mut : t.ink,
        opacity: disabled ? 0.35 : 1,
        transform: [{ scale: pressed ? 0.96 : 1 }],
      })}>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{ color: ghost ? t.lab : t.ink, fontWeight: '600', fontSize: 17 * s, letterSpacing: 0.2, includeFontPadding: false, textAlignVertical: 'center' }}>
        {label}
      </Text>
      {ghost ? null : <Ic name="arrow" size={20 * s} />}
    </Pressable>
  );
}
