import React, { useEffect, useRef } from 'react';
import { SANS } from '../lib/theme';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { useLayout, useTheme } from './kit';

export type PopItem = { label: string; onPress: () => void; outline?: boolean };

/**
 * what a hold on a widget or an app opens: one card with what was held as its title and one plain row per action.
 * it rises from the bottom over a dimmed home, where the thumb already is. a tap outside closes it.
 */
export function Pop({ items, title, bottom, onClose }: { items: PopItem[]; title?: string; side?: 'left' | 'right' | 'center'; bottom: number; onClose: () => void }) {
  const t = useTheme();
  const { s } = useLayout();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 220, easing: Easing.bezier(0.2, 0.9, 0.2, 1), useNativeDriver: true }).start();
  }, [v]);
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 5 }}>
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#000', opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] }) }} />
      <Pressable accessibilityLabel="close menu" style={{ flex: 1 }} onPress={onClose} />
      <Animated.View
        style={{
          position: 'absolute',
          left: 12 * s,
          right: 12 * s,
          bottom: bottom - 46 * s,
          borderRadius: 30 * s,
          backgroundColor: t.sf,
          padding: 8 * s,
          opacity: v,
          transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [24 * s, 0] }) }],
        }}>
        {title ? (
          <Text numberOfLines={1} style={{ fontFamily: SANS, fontSize: 12 * s, color: t.lab, paddingHorizontal: 16 * s, paddingTop: 8 * s, paddingBottom: 4 * s }}>
            {title}
          </Text>
        ) : null}
        {items.map((it, i) => (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={it.label}
            onPress={it.onPress}
            style={({ pressed }) => ({ height: 50 * s, paddingHorizontal: 16 * s, borderRadius: 20 * s, justifyContent: 'center', backgroundColor: pressed ? t.key : 'transparent' })}>
            <Text numberOfLines={1} style={{ fontFamily: SANS, fontSize: 15 * s, color: it.label === 'remove' ? t.lab : t.ink }}>
              {it.label}
            </Text>
          </Pressable>
        ))}
      </Animated.View>
    </View>
  );
}
