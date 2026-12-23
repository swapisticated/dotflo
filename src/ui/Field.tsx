import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { MARK, tone } from '../lib/colour';
import { dot } from '../lib/dots';
import { spots } from '../lib/field';
import { TONES, type Tone } from '../lib/rest';
import { useLayout, useTheme } from './kit';

// the dock's field of fine dots as a drawing, by itself: the dock uses it (Pill.tsx), and so does the first run, which
// must not pull in the dock's moving parts to draw one still pill

export const DOCK = 60; // the one height of the dock: its two keys, the pill, the round display

/** k: the picture's dots are drawn k times as large (a 7 by 7 mark on the round display is doubled). cells may be empty: then it is only the field */
export const RestDots = React.memo(function RestDots({ cells, cols, rows, w, h, round, k = 1 }: { cells: Map<number, string>; cols: number; rows: number; w: number; h: number; round?: boolean; k?: number }) {
  const t = useTheme();
  const { s } = useLayout();
  const { pitch, list } = spots({ cols, rows, w, h, round, k });
  const paths: Record<string, string> = {};
  for (const p of list) {
    const tone = (p.cell >= 0 ? cells.get(p.cell) : undefined) ?? 'off';
    paths[tone] = (paths[tone] ?? '') + dot(p.cx, p.cy, pitch * (tone === 'off' ? 0.23 : 0.37));
  }
  return (
    <Svg width={w * s} height={h * s} viewBox={`0 0 ${w} ${h}`}>
      {paths.off ? <Path d={paths.off} fill={t.lab + (t.dark ? '30' : '1c')} /> : null}
      {/* the pastels of a face at rest, and the launcher's own three for whatever is live: ink, a quieter one, the accent */}
      {Object.keys(paths).map(key => (key === 'off' ? null : <Path key={key} d={paths[key]} fill={key === 'i' ? t.ink : key === 'm' ? t.lab : key === 'a' ? t.acc : t.dark ? TONES[key as Tone] : key === 'c' ? t.ink : tone(TONES[key as Tone], MARK.light, 1.8)} />))}
    </Svg>
  );
});
