import React, { useEffect, useRef } from 'react';
import { SANS } from '../lib/theme';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { useLayout, useTheme } from './kit';

export type PopItem = { label: string; onPress: () => void; outline?: boolean };

/** a stack of small pills that rise from what was held */
export function Pop({ items, side, bottom, onClose }: { items: PopItem[]; side: 'left' | 'right' | 'center'; bottom: number; onClose: () => void }) {
  const t = useTheme();
  const { s } = useLayout();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 240, easing: Easing.bezier(0.2, 0.9, 0.2, 1), useNativeDriver: true }).start();
  }, [v]);
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 5 }}>
      <Pressable accessibilityLabel="close menu" style={{ flex: 1 }} onPress={onClose} />
      <Animated.View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          left: 18 * s,
          right: 18 * s,
          bottom,
          gap: 6 * s,
          alignItems: side === 'left' ? 'flex-start' : side === 'right' ? 'flex-end' : 'center',
          opacity: v,
          transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        }}>
        {items.map((it, i) => (
          <Pressable
            key={i}
            accessibilityRole="button"
            onPress={it.onPress}
            style={{
              height: 44 * s,
              paddingHorizontal: 18 * s,
              borderRadius: 22 * s,
              justifyContent: 'center',
              backgroundColor: it.outline ? t.bg : t.sf,
              borderWidth: it.outline ? 1 : 0,
              borderColor: t.mut,
            }}>
            <Text style={{ fontFamily: SANS, color: t.ink, fontWeight: '700', fontSize: 15 * s }}>{it.label}</Text>
          </Pressable>
        ))}
      </Animated.View>
    </View>
  );
}
