import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';
import { Head, ThemeCtx, useLayout, useTheme } from './kit';

export type OverlayHandle = { play: (x: number, y: number, name: string) => void };

/** opening an app: an ink circle grows from the touch point, then fades */
export const Overlay = forwardRef<OverlayHandle>(function Overlay(_, ref) {
  const t = useTheme();
  const { s, top, dy } = useLayout();
  const [at, setAt] = useState({ x: 0, y: 0, name: '' });
  const grow = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;
  useImperativeHandle(ref, () => ({
    play: (x, y, name) => {
      setAt({ x, y, name });
      grow.setValue(0);
      fade.setValue(1);
      Animated.sequence([
        Animated.timing(grow, { toValue: 1, duration: 380, easing: Easing.bezier(0.3, 0.8, 0.3, 1), useNativeDriver: true }),
        Animated.delay(420),
        Animated.timing(fade, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
    },
  }));
  const R = 60;
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, opacity: fade, zIndex: 20, overflow: 'hidden' }}>
      <Animated.View
        style={{
          position: 'absolute',
          left: at.x - R,
          top: at.y - R,
          width: R * 2,
          height: R * 2,
          borderRadius: R,
          backgroundColor: t.ink,
          transform: [{ scale: grow.interpolate({ inputRange: [0, 1], outputRange: [0.01, 30] }) }],
        }}
      />
      <Animated.View style={{ position: 'absolute', left: 20 * s, right: 20 * s, top: Math.max(dy + 58 * s, top + 20 * s), opacity: grow.interpolate({ inputRange: [0.5, 1], outputRange: [0, 1], extrapolate: 'clamp' }) }}>
        <ThemeCtx.Provider value={{ ...t, ink: t.bg }}>
          <Head a="Opening" b={at.name} />
        </ThemeCtx.Provider>
      </Animated.View>
    </Animated.View>
  );
});
