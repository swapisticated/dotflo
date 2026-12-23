import React, { useEffect, useMemo, useRef } from 'react';
import Svg, { Path } from 'react-native-svg';
import { dotText, fitName } from '../lib/dots';
import { SANS } from '../lib/theme';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { Ic, buzz, heldAt, touch, useLayout, useTheme, type IconName } from './kit';

export type PopItem = { label: string; onPress: () => void; outline?: boolean };

// what each action is drawn with. worked out from its words, so the places that build the lists stay plain
const ICONS: [RegExp, IconName][] = [
  [/^change size/, 'size'],
  [/^move/, 'move'],
  [/^remove/, 'close'],
  [/^uninstall/, 'trash'],
  [/info$/, 'info'],
  [/^(rename|edit)/, 'edit'],
  [/^hide/, 'hide'],
  [/^add/, 'plus'],
  [/^change/, 'swap'],
  [/settings$/, 'settings'],
];
const iconFor = (label: string): IconName => ICONS.find(([r]) => r.test(label))?.[1] ?? 'open';
/** these take something away. they stand apart at the end, quieter */
const away = (label: string) => /^(remove|uninstall|hide)/.test(label);
/** the one action that cannot be taken back. it alone is red (the owner's call, 2026-12-23): red means only this in the launcher */
const gone = (label: string) => /^uninstall/.test(label);
const RED = '#e5484d';

/** the same few things every app and widget can do. they share one row of small keys at the foot of the card; what is the thing's own stays a line */
const KEYS: [RegExp, string][] = [[/^add to home/, 'add'], [/^change app$/, 'change'], [/^rename$/, 'rename'], [/^app info$/, 'info'], [/^move$/, 'move'], [/^hide$/, 'hide'], [/^uninstall$/, 'uninstall'], [/^remove$/, 'remove']];
const keyName = (label: string) => KEYS.find(([r]) => r.test(label))?.[1];

// sizes after looking at the hold menus of pixel, ios, one ui and oxygenos (docs/research/long-press.md): a card a bit
// over half the screen wide, rows of 48, the shared actions on a darker band at the foot instead of under a line
const ROW = 48;
const DOTTY = /^[a-z0-9 :.%+\-/]+$/i;

/** a word of the card, in dots like the rest of the launcher. a name the dot letters cannot spell (another script, an emoji) stays in type */
function Word({ label, pitch, room, color, type }: { label: string; pitch: number; room: number; color: string; type: number }) {
  const { s } = useLayout();
  const g = useMemo(() => {
    if (!DOTTY.test(label)) {
      return null;
    }
    const f = fitName(label, pitch, room);
    return dotText(f.text, f.pitch, f.pitch * 0.42);
  }, [label, pitch, room]);
  return g ? (
    <Svg width={g.width * s} height={g.height * s} viewBox={`0 0 ${Math.max(1, g.width)} ${g.height}`}>
      <Path d={g.paths.join('')} fill={color} />
    </Svg>
  ) : (
    <Text numberOfLines={1} style={{ fontFamily: SANS, fontSize: type * s, color, maxWidth: room * s }}>
      {label}
    </Text>
  );
}
const KEY = 60;

/**
 * what a hold on a widget or an app opens: a small card beside the finger. what was held is its title, the thing's own
 * actions are lines, and the actions everything has are a row of keys under them. a tap outside closes it.
 */
export function Pop({ items, title, onClose }: { items: PopItem[]; title?: string; side?: 'left' | 'right' | 'center'; bottom?: number; onClose: () => void }) {
  const t = useTheme();
  const { s, w, h, top } = useLayout();
  const v = useRef(new Animated.Value(0)).current;
  const at = useRef({ x: touch.x, y: touch.y }).current; // the place stays where the hold was, whatever is touched next
  // what was held, when it is known: the card lines up with its edge, 8 away, as ios and oxygenos do. otherwise it opens beside the finger
  const box = useRef(Date.now() - heldAt.t < 3000 ? { ...heldAt } : null).current;
  useEffect(() => {
    buzz();
    Animated.timing(v, { toValue: 1, duration: 200, easing: Easing.bezier(0.2, 0.9, 0.2, 1), useNativeDriver: true }).start();
  }, [v]);
  // a widget's other sizes are one row of small shapes, as ios shows them, not a line of words each
  const sizeOf = (label: string) => /^change size to (\d) × (\d)$/.exec(label);
  const sizes = items.filter(it => sizeOf(it.label));
  const lines = items.filter(it => !keyName(it.label) && !sizeOf(it.label));
  const keys = items.filter(it => keyName(it.label));
  const WIDTH = keys.length > 4 ? 272 : 232;
  const tall = (lines.length * ROW + (title ? 30 : 0) + (sizes.length ? 62 : 0) + (lines.length || title || sizes.length ? 12 : 0) + (keys.length ? KEY : 0)) * s;
  const edge = box ? (box.x + box.w / 2 < w / 2 ? box.x : box.x + box.w - WIDTH * s) : at.x - (WIDTH / 2) * s;
  const left = Math.max(12 * s, Math.min(w - (WIDTH + 12) * s, edge));
  // above it when there is room, so the hand does not cover the card. otherwise under it
  const upper = box ? box.y - 8 * s : at.y - 40 * s;
  const lower = box ? box.y + box.h + 8 * s : at.y + 40 * s;
  const above = upper - tall > top + 8 * s;
  const y = above ? upper - tall : Math.min(lower, h - tall - 12 * s);
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 5 }}>
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#000', opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 0.3] }) }} />
      <Pressable accessibilityLabel="close menu" style={{ flex: 1 }} onPress={onClose} />
      <Animated.View
        style={{
          position: 'absolute',
          left,
          top: y,
          width: WIDTH * s,
          borderRadius: 22 * s,
          backgroundColor: t.sf,
          overflow: 'hidden',
          opacity: v,
          transformOrigin: above ? 'bottom' : 'top',
          transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }],
        }}>
        <View style={{ padding: lines.length || title || sizes.length ? 6 * s : 0 }}>
        {title ? (
          <View style={{ height: 30 * s, paddingHorizontal: 12 * s, justifyContent: 'center' }}>
            <Word label={title} pitch={1.5} room={WIDTH - 36} color={t.lab} type={11} />
          </View>
        ) : null}
        {lines.map((it, i) => (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={it.label}
            onPress={it.onPress}
            style={({ pressed }) => ({ height: ROW * s, paddingHorizontal: 12 * s, borderRadius: 18 * s, flexDirection: 'row', alignItems: 'center', gap: 13 * s, backgroundColor: pressed ? t.key : 'transparent' })}>
            <Ic name={iconFor(it.label)} size={20 * s} w={1.5} color={gone(it.label) ? RED : t.lab} />
            <Word label={it.label} pitch={2} room={WIDTH - 70} color={gone(it.label) ? RED : t.ink} type={14} />
          </Pressable>
        ))}
        {sizes.length ? (
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 62 * s, paddingHorizontal: 8 * s, gap: 4 * s }}>
            {sizes.map((it, i) => {
              const [, cw, ch] = sizeOf(it.label)!;
              return (
                <Pressable key={i} accessibilityRole="button" accessibilityLabel={it.label} onPress={it.onPress} style={({ pressed }) => ({ minWidth: 52 * s, height: 62 * s, paddingHorizontal: 6 * s, alignItems: 'center', justifyContent: 'flex-end', gap: 6 * s, paddingBottom: 8 * s, opacity: pressed ? 0.5 : 1 })}>
                  <View style={{ width: (+cw * 11 + (+cw - 1) * 2) * s, height: (+ch * 11 + (+ch - 1) * 2) * s, borderRadius: 4 * s, borderWidth: 1.5, borderColor: t.ink }} />
                  <Word label={`${cw}x${ch}`} pitch={1.3} room={40} color={t.lab} type={11} />
                </Pressable>
              );
            })}
          </View>
        ) : null}
        </View>
        {keys.length ? (
          <View style={{ flexDirection: 'row', height: KEY * s, paddingHorizontal: 4 * s, backgroundColor: lines.length || title || sizes.length ? t.bg + '8c' : 'transparent' }}>
            {keys.map((it, i) => (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={it.label}
                onPress={it.onPress}
                style={({ pressed }) => ({ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 * s, opacity: pressed ? 0.5 : 1 })}>
                <Ic name={iconFor(it.label)} size={19 * s} w={1.6} color={gone(it.label) ? RED : away(it.label) ? t.lab : t.ink} />
                <Word label={keyName(it.label) ?? ''} pitch={1.2} room={(WIDTH - 8) / keys.length - 4} color={gone(it.label) ? RED : t.lab} type={11} />
              </Pressable>
            ))}
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
}
