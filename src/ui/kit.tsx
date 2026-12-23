import React, { createContext, useContext, useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { PermissionsAndroid, Vibration } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SANS, type Theme } from '../lib/theme';
import { useIcon } from '../lib/native';
import { GRID, dotArt, iconPaths } from '../lib/dotIcons';
import type { IconPaths } from '../lib/dotIcons';
import { mark } from '../lib/colour';
import { lookFor, type IconStyle } from '../lib/iconStyle';
import type { Look } from '../lib/iconStyle';
import { useStore } from '../lib/store';
import type { AppInfo } from '../lib/search';

// the prototype is drawn on a 360 by 800 phone. everything here is in those units and scaled.
/** still: this is a small picture of a widget (a preview), not the widget in use. nothing in it may run an animation or a timer */
export type Layout = { s: number; w: number; h: number; top: number; bottom: number; dy: number; still?: boolean };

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
    <Text {...p} style={[{ fontFamily: SANS, color: t.ink }, style]}>
      {children}
    </Text>
  );
};

/** the two-line headline: first line bold in ink, second line regular in grey. no italics anywhere: the owner's call */
export function Head({ a, b, size = 34, style }: { a: string; b: string; size?: number; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const { s } = useLayout();
  const f = size * Math.min(1, s * 1.02);
  const first: TextStyle = {
    fontFamily: SANS,
    fontSize: f,
    lineHeight: f * 1.02,
    fontWeight: '700',
    letterSpacing: -1.2 * (f / 34),
    includeFontPadding: false,
    color: t.ink,
  };
  // the serif is drawn smaller than it looks, so it gets 12% more size to sit level with the sans
  const second: TextStyle = { fontFamily: SANS, fontWeight: '400', fontSize: f, lineHeight: f * 1.1, includeFontPadding: false, color: t.mut };
  return (
    <View style={style} accessible accessibilityRole="header" accessibilityLabel={`${a}, ${b}`}>
      <Text numberOfLines={1} style={first}>
        {a}
      </Text>
      <Text numberOfLines={1} style={second}>
        {b}
      </Text>
    </View>
  );
}

export const Mono = ({ children, style, ...p }: React.ComponentProps<typeof Text>) => {
  const t = useTheme();
  return (
    <Text {...p} style={[{ fontFamily: SANS, fontSize: 11, color: t.lab }, style]}>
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
  torch: 'M8 3h8v3l-2 4v11h-4V10L8 6zM12 13v3',
  timer: 'M10 2h4M12 9v5l3 2M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16z',
  play: 'M8 5l11 7-11 7z',
  pause: 'M8 5v14M16 5v14',
  stop: 'M7 7h10v10H7z',
  hang: 'M3.5 14.500c5-4.6 12-4.6 17 0l-2.2 2.3-3-1.300v-2.200a9 9 0 0 0-6.6 0v2.200l-3 1.300z',
  mute: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.500V21M4 4l16 16',
  speaker: 'M4 9.500v5h3.500l4.5 4v-13l-4.5 4zM15.5 9a4 4 0 0 1 0 6M18 6.500a7.5 7.5 0 0 1 0 11',
  musicOff: 'M9 18V6l10-2v9M3 3l18 18M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  settings: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4',
  alarm: 'M12 8v4l2.5 2M5 3L2.5 5.5M19 3l2.5 2.5M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14',
  bolt: 'M13 3L6 13h5l-1 8 7-10h-5z',
  prev: 'M6 5v14M19 5l-10 7 10 7z',
  next: 'M18 5v14M5 5l10 7-10 7z',
  reply: 'M10 8L5 12l5 4M5 12h9a5 5 0 0 1 5 5v1',
  read: 'M2 13l4 4 8-9M10 16l1 1 9-10',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  move: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3',
  size: 'M4 10V4h6M20 14v6h-6M4 4l7 7M20 20l-7-7',
  swap: 'M4 8h14l-4-4M20 16H6l4 4',
  hide: 'M3 3l18 18M10.6 6.2A9.5 9.5 0 0 1 21 12a13 13 0 0 1-2.3 3M6.2 7.5A13 13 0 0 0 3 12a9.5 9.5 0 0 0 12 4.6',
  open: 'M9 5H5v14h14v-4M13 5h6v6M19 5l-8 8',
  home: 'M4 11l8-7 8 7v9h-5v-6h-6v6H4z',
  dock: 'M3 14h18v6H3zM7.5 17h.01M12 17h.01M16.5 17h.01',
  shield: 'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z',
  moon: 'M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1-4 4-6 8-6s7 2 8 6',
  cal: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4',
  pin: 'M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  chev: 'M9 6l6 6-6 6',
  back: 'M15 6l-6 6 6 6',
  picture: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.01',
  palette: 'M12 3a9 9 0 1 0 0 18c1.6 0 2-1 2-2s-.6-2 1-2h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8zM7.5 12h.01M9.5 8h.01M14.5 7.5h.01',
};
export type IconName = keyof typeof P;

// one short tick for the hand. only when the build has the permission: without it android refuses the call.
// under about 12 ms the motor of a moto g34 does not get going at all
let canBuzz = false;
PermissionsAndroid.check('android.permission.VIBRATE' as never).then(ok => (canBuzz = ok), () => {});
export const buzz = (ms = 30) => {
  if (canBuzz) {
    Vibration.vibrate(ms);
  }
};

/** set while a widget is being dragged (a fader, a dial): the home then does not take the drag for its swipe up */
export const gesture = { busy: false };
/** where the screen was last touched: a card opened by a hold comes up beside that place */
export const touch = { x: 0, y: 0 };
/** the thing that was just held, in the window, and when: a card lines itself up with it. older than a moment, it is not used */
export const heldAt = { x: 0, y: 0, w: 0, h: 0, t: 0 };
/** note where a view is, then go on. used right before a hold opens its card */
export const noteHeld = (view: unknown, then: () => void) => {
  const v = view as { getBoundingClientRect?: () => { x: number; y: number; width: number; height: number }; measureInWindow?: (f: (x: number, y: number, w: number, h: number) => void) => void } | null;
  const set = (x: number, y: number, w: number, h: number) => (w > 0 && h > 0 ? Object.assign(heldAt, { x, y, w, h, t: Date.now() }) : null);
  if (v?.getBoundingClientRect) {
    const r = v.getBoundingClientRect();
    set(r.x, r.y, r.width, r.height);
    return then();
  }
  if (!v?.measureInWindow) {
    return then();
  }
  v.measureInWindow((x, y, w, h) => {
    set(x, y, w, h);
    then();
  });
};

export function Ic({ name, size = 24, color, w = 2 }: { name: keyof typeof P; size?: number; color?: string; w?: number }) {
  const t = useTheme();
  // in dots (settings, look): the same line, walked with round dots. a dot is a little wider than the line was, so the
  // icon keeps its weight
  const dots = useStore(st => st.dotIcons);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color ?? t.ink} strokeWidth={dots ? w * 1.1 : w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dots ? [0.01, w * 1.85] : undefined}>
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
  round?: boolean; // a round key, whatever shape the icon style gives buttons elsewhere
  glyph?: number; // how big the icon itself is drawn, in units, whatever the size of the button: one icon size across the home
  tile?: boolean; // a rounded square tile, as on the home: the owner's call, like the tiles of a handheld console
  children?: React.ReactNode;
  preview?: { ip: IconStyle; pack: 'dots' | 'plain' | 'line' }; // the look sheet's draft, not yet saved
};

export function AppButton({ app, size = 60, label, onPress, onLongPress, delay = 380, badge, badgeRing, invert, dotted, plus, flat, held, round, tile, glyph, children, preview }: BtnProps) {
  const t = useTheme();
  const { s } = useLayout();
  const d = size * s;
  const self = React.useRef<React.ComponentRef<typeof Pressable>>(null); // an event from a hold does not say which view it was
  const inv = invert || held;
  const savedIp = useStore(st => st.ip);
  const savedPack = useStore(st => st.icons);
  const ip = preview?.ip ?? savedIp;
  const pack = preview?.pack ?? savedPack;
  const look = lookFor(ip, t, app?.packageName ?? '', app?.name ?? '', d);
  // with the dot pack the icon is its own tile. with one-colour icons the look's colour and tile apply to the
  // button: solid = the usual surface with the glyph in the colour, dim = a light wash of the colour behind it
  // (the material you look of themed icons), none = the glyph alone
  // tinted: like themed icons on material you, a pastel glyph on a dark wash (dark theme), a deep glyph on a light one
  const plainBg = ip.fill === 'solid' ? t.sf : look.tile;
  const plainGlyph =
    ip.fill === 'solid' ? look.tile : ip.fill === 'dim' ? mark(look.glyph, t.dark) : look.glyph;
  const bg = tile && !plus ? t.sf : dotted || plus || flat ? 'transparent' : pack === 'dots' ? 'transparent' : plainBg;
  const fg = plus ? t.mut : t.ink;
  const radius = round ? d / 2 : tile ? d * 0.3 : plus || dotted ? d / 2 : look.radius;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? app?.name ?? 'add an app'}
      onPress={onPress}
      ref={self}
      onLongPress={onLongPress ? e => noteHeld(self.current, () => onLongPress(e)) : undefined}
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
      {plus ? <Ic name="plus" color={fg} size={26 * s} /> : children ?? <Glyph app={app} size={glyph && pack !== 'dots' ? (glyph * s) / 0.62 : d} look={{ ...look, glyph: pack === 'dots' ? look.glyph : plainGlyph }} pack={pack} />}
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
export function Glyph({ app, size, look, pack }: { app?: AppInfo | null; size: number; look: Look; pack?: 'dots' | 'plain' | 'line' }) {
  const saved = useStore(st => st.icons);
  const style = pack ?? saved;
  const uri = useIcon(app, style !== 'dots', style === 'line');
  const color = look.glyph;
  if (!app) {
    return null;
  }
  if (style === 'dots') {
    return <DotIcon app={app} size={size} look={look} />;
  }
  if (uri === undefined) {
    // not known yet: an empty button for a moment, not a letter that turns into an icon
    return null;
  }
  if (uri && uri.endsWith('_d.png')) {
    // the logo as a line of dots: a little larger than a solid one, which looks heavier at the same size
    return <Image source={{ uri }} resizeMethod="scale" style={{ width: size * 0.74, height: size * 0.74, tintColor: color }} fadeDuration={0} />;
  }
  if (uri && uri.endsWith('_c.png')) {
    // a coloured icon from an icon pack: shown as it is, not tinted
    return <Image source={{ uri }} resizeMethod="scale" style={{ width: size * 0.66, height: size * 0.66 }} fadeDuration={0} />;
  }
  if (uri) {
    return <Image source={{ uri }} resizeMethod="scale" style={{ width: size * 0.62, height: size * 0.62, tintColor: color }} fadeDuration={0} />;
  }
  return (
    <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: size * 0.4, color, includeFontPadding: false }}>
      {app.name.trim().charAt(0).toLowerCase() || '?'}
    </Text>
  );
}

const PITCH = 10;
const pathCache = new Map<string, IconPaths>();
const DASH = `0.01 ${PITCH}`;

/** one app icon: a tile of dots on a 19 by 19 grid with the app's glyph lit on it, like a real app icon */
export const DotIcon = React.memo(function DotIcon({ app, size, look }: { app: AppInfo; size: number; look: Look }) {
  const key = `${app.packageName}|${app.name}|${look.shape}`;
  let p = pathCache.get(key);
  if (!p) {
    p = iconPaths(dotArt(app.packageName, app.name).rows, look.shape, PITCH);
    pathCache.set(key, p);
  }
  const box = GRID * PITCH;
  const w = PITCH * look.dotR * 2;
  const dots = { strokeLinecap: 'round' as const, strokeDasharray: DASH, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${box} ${box}`}>
      {look.ghost !== 'transparent' ? <Path d={p.ghost} stroke={look.ghost} strokeWidth={2.4} {...dots} /> : null}
      {look.tile !== 'transparent' ? <Path d={p.tile} stroke={look.tile} strokeWidth={w} {...dots} /> : null}
      {look.glow ? <Path d={p.halo} stroke={look.glyph} strokeOpacity={look.glow === 2 ? 0.3 : 0.22} strokeWidth={w + (look.glow === 2 ? 6.4 : 3.6)} {...dots} /> : null}
      <Path d={p.glyph} stroke={look.glyph} strokeWidth={w} {...dots} />
    </Svg>
  );
});

export const styles = StyleSheet.create({ fill: StyleSheet.absoluteFill });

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
        style={{ fontFamily: SANS, color: ghost ? t.lab : t.ink, fontWeight: '600', fontSize: 17 * s, letterSpacing: 0.2, includeFontPadding: false, textAlignVertical: 'center' }}>
        {label}
      </Text>
      {ghost ? null : <Ic name="arrow" size={20 * s} />}
    </Pressable>
  );
}
