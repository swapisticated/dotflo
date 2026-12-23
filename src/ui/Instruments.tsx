import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, Text, View, type TextStyle } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { dot, dotText } from '../lib/dots';
import {
  DP, HP, MONTHS, MP, NX, WEEK, busy, bx, clockOf, coming, dayAt, dayMin, dayStart, dayXY, hm, mmss, monthInfo, nextToday, polar, skyRows, slideOf,
  songFrac, station, tempFrac, todays, tuneAt, two, type Data, type Day,
} from '../lib/instr';
import { SANS, type Theme } from '../lib/theme';
import { SETNAMES, sz, type SetName, type Wid } from '../lib/widgets';
import type { Clock as ClockKind } from '../lib/store';
import { Bar, Stepper } from './Bars';
import { Hero, type Mark } from './Clock';
import { Ic, LayoutCtx, useLayout, useTheme, type IconName } from './kit';

// the instruments: what is drawn inside a widget. every one is a control taken from a real machine (docs/instruments.md).
// all sizes are in the units of the 360 by 800 drawing and scaled by s. nothing glows, nothing is labelled from above.

/** a drag on a widget, in units from its top left corner. x0, y0: where it began */
export type Drag = { x: number; y: number; x0: number; y0: number };
/** a tap on a widget. n counts the taps, so the same place twice is still two taps */
export type Tap = { x: number; y: number; n: number };
type P = { x: Wid; d: Data; drag: Drag | null; tap: Tap | null };

const useTap = (tap: Tap | null, f: (t: Tap) => void) => {
  const seen = useRef(tap?.n ?? 0);
  useEffect(() => {
    if (tap && tap.n !== seen.current) {
      seen.current = tap.n;
      f(tap);
    }
  });
};

const tn: TextStyle = { fontVariant: ['tabular-nums'], includeFontPadding: false };

/** a round key, 58 across in a 76 cell, with a value printed under it when it has one */
function Key({ children, legend, lit, label }: { children: React.ReactNode; legend?: string; lit?: boolean; label: string }) {
  const t = useTheme();
  const { s } = useLayout();
  return (
    <View accessibilityLabel={label} style={{ flex: 1, alignItems: 'center', justifyContent: legend == null ? 'center' : 'flex-start', gap: 6 * s }}>
      <View style={{ width: 58 * s, height: 58 * s, borderRadius: 29 * s, backgroundColor: lit ? t.acc : t.key, alignItems: 'center', justifyContent: 'center' }}>{children}</View>
      {legend == null ? null : (
        <Text numberOfLines={1} style={[tn, { fontFamily: SANS, fontSize: 10 * s, lineHeight: 12 * s, letterSpacing: 0.3, color: t.mut }]}>
          {legend}
        </Text>
      )}
    </View>
  );
}

const Count = ({ n }: { n: number }) => {
  const t = useTheme();
  const { s } = useLayout();
  return (
    <View style={{ position: 'absolute', top: -1 * s, right: -1 * s, minWidth: 17 * s, height: 17 * s, borderRadius: 9 * s, backgroundColor: t.acc, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 * s }}>
      <Text style={[tn, { fontFamily: SANS, fontWeight: '700', fontSize: 10 * s, color: t.on }]}>{n}</Text>
    </View>
  );
};

const Body = ({ children, r, style }: { children: React.ReactNode; r: number; style?: object }) => {
  const t = useTheme();
  const { s } = useLayout();
  return <View style={[{ flex: 1, borderRadius: r * s, backgroundColor: t.sf, overflow: 'hidden' }, style]}>{children}</View>;
};

// ---------- band: the whole day as one tuning scale, the needle is now ----------
function Band({ d, drag }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const list = todays(d.events, d.now);
  const now = dayMin(d.now);
  const tune = drag ? tuneAt(drag.x) : null;
  const hit = tune == null ? null : station(list, tune, 40);
  const at = tune == null ? now : hit ? hit[0] : tune;
  const nx = nextToday(d.events, d.now);
  const B = { color: t.ink, fontWeight: '700' as const };
  return (
    <View style={{ flex: 1 }}>
      <Svg width={328 * s} height={76 * s} viewBox="0 0 328 76">
        {Array.from({ length: 25 }, (_, h) =>
          h % 6 === 0 ? (
            <Rect key={h} x={bx(h * 60) - 0.75} y={40} width={1.5} height={11} rx={0.75} fill={t.ink} opacity={h * 60 <= now ? 0.6 : 0.3} />
          ) : (
            <Circle key={h} cx={bx(h * 60)} cy={45.5} r={1.5} fill={t.ink} opacity={h * 60 <= now ? 0.6 : 0.2} />
          ),
        )}
        {list.map(([m], n) => (
          <Rect key={n} x={bx(m) - 2.5} y={28.5} width={5} height={5} transform={`rotate(45 ${bx(m)} 31)`} fill={t.ink} opacity={m < now ? 0.3 : 1} />
        ))}
        <Rect x={bx(at) - 1} y={27} width={2} height={30} rx={1} fill={t.acc} />
        {[0, 6, 12, 18, 24].map(h => (
          <SvgText key={h} x={h === 0 ? 0 : h === 24 ? 328 : bx(h * 60)} y={64} fontSize={9} fontFamily={SANS} fill={t.mut} textAnchor={h === 0 ? 'start' : h === 24 ? 'end' : 'middle'}>
            {two(h)}
          </SvgText>
        ))}
      </Svg>
      <Text numberOfLines={1} style={[tn, { position: 'absolute', left: 0, right: 0, top: 8 * s, fontFamily: SANS, fontSize: 12 * s, lineHeight: 14 * s, color: t.lab }]}>
        {tune != null ? (
          <>
            <Text style={B}>{hm(at)}</Text> {hit ? hit[1] : 'free'}
          </>
        ) : !d.cal ? (
          'the calendar is off · tap to show your day'
        ) : nx ? (
          <>
            next · <Text style={B}>{hm(nx[0])}</Text> {nx[1]}
          </>
        ) : (
          'nothing left today'
        )}
      </Text>
    </View>
  );
}

// ---------- bands: hours, days and months slide under one fixed needle ----------
function Bands({ d, drag }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const now = dayMin(d.now);
  const a = dayStart(d.now);
  // timed events from six hours back to a day and a half ahead, as minutes from today's midnight
  const list: [number, string][] = d.events.filter(e => !e.allDay).map(e => [Math.round((e.t - a) / 60000), e.name] as [number, string]).filter(([m]) => m > now - 400 && m < now + 1200);
  const slide = drag ? slideOf(drag.x - drag.x0, list, now) : 0;
  const h0 = Math.floor(now / 60);
  const txt = (x: number, y: number, label: string, on: boolean, anchor: 'start' | 'middle' = 'start') => (
    <SvgText key={label + x} x={x} y={y} fontSize={10} fontFamily={SANS} fontWeight={on ? '700' : '400'} fill={on ? t.ink : t.mut} textAnchor={anchor}>
      {label}
    </SvgText>
  );
  const tick = (x: number, y: number, h: number) => <Rect key={`t${x}`} x={x - 0.75} y={y} width={1.5} height={h} rx={0.75} fill={t.ink} opacity={0.35} />;
  const hours: React.ReactNode[] = [];
  for (let h = h0 - 8; h <= h0 + 22; h++) {
    const x = NX + (h * 60 - now) * HP;
    hours.push(tick(x, 35, 9), <Circle key={`u${h}`} cx={x + 20.5} cy={39.5} r={1.5} fill={t.ink} opacity={0.2} />, txt(x, 56, two(((h % 24) + 24) % 24), h === h0, 'middle'));
  }
  list.forEach(([m, name]) => {
    const x = NX + (m - now) * HP;
    hours.push(
      <G key={`e${m}${name}`} opacity={m < now ? 0.35 : 1}>
        <SvgText x={x} y={19} fontSize={10} fontFamily={SANS} fill={t.ink} textAnchor="middle">
          {name.length > 16 ? name.slice(0, 15) + '…' : name}
        </SvgText>
        <Rect x={x - 2} y={23} width={4} height={4} transform={`rotate(45 ${x} 25)`} fill={t.ink} />
      </G>,
    );
  });
  const days: React.ReactNode[] = [];
  for (let k = -3; k <= 5; k++) {
    const x = NX + (k * 1440 - now) * DP;
    const day = new Date(a + k * 86400000 + 43200000);
    days.push(tick(x, 3, 14), txt(x + 6, 14, `${WEEK[day.getDay()]} ${day.getDate()}`, k === 0));
  }
  const months: React.ReactNode[] = [];
  for (let k = -2; k <= 3; k++) {
    const first = new Date(d.now.getFullYear(), d.now.getMonth() + k, 1);
    const x = NX + ((first.getTime() - d.now.getTime()) / 60000) * MP;
    months.push(tick(x, 3, 14), txt(x + 6, 14, MONTHS[first.getMonth()], k === 0));
  }
  const at = now + slide;
  const dd = Math.floor(at / 1440);
  const here = station(list, at, 2);
  const nx = nextToday(d.events, d.now);
  const B = { color: t.ink, fontWeight: '700' as const };
  const row = (top: number, h: number, pp: number, kids: React.ReactNode[]) => (
    <View style={{ position: 'absolute', left: 0, right: 0, top: top * s, height: h * s, overflow: 'hidden' }}>
      <Svg width={328 * s} height={h * s} viewBox={`${slide * pp} 0 328 ${h}`}>
        {kids}
      </Svg>
    </View>
  );
  return (
    <View style={{ flex: 1 }}>
      <Text numberOfLines={1} style={[tn, { position: 'absolute', left: 0, right: 0, top: 8 * s, fontFamily: SANS, fontSize: 12 * s, lineHeight: 14 * s, color: t.lab }]}>
        {slide ? (
          <>
            {dd ? WEEK[(d.now.getDay() + dd + 70) % 7] + ' ' : ''}
            <Text style={B}>{hm(((at % 1440) + 1440) % 1440)}</Text> {here ? here[1] : 'free'}
          </>
        ) : !d.cal ? (
          'the calendar is off · tap to show your day'
        ) : nx ? (
          <>
            next · <Text style={B}>{hm(nx[0])}</Text> {nx[1]}
          </>
        ) : (
          'nothing left today'
        )}
      </Text>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 28 * s, height: 124 * s, borderRadius: 26 * s, backgroundColor: t.sf, overflow: 'hidden' }}>
        {row(4, 60, HP, hours)}
        {row(68, 20, DP, days)}
        {row(97, 20, MP, months)}
        <View style={{ position: 'absolute', left: 18 * s, right: 18 * s, top: 63 * s, height: 1, backgroundColor: t.ink, opacity: 0.08 }} />
        <View style={{ position: 'absolute', left: 18 * s, right: 18 * s, top: 92 * s, height: 1, backgroundColor: t.ink, opacity: 0.08 }} />
        {/* the scales fade out at both ends */}
        <Svg width={328 * s} height={124 * s} style={{ position: 'absolute' }} pointerEvents="none">
          <Defs>
            <LinearGradient id="bl" x1="0" x2="1" y1="0" y2="0">
              <Stop offset="0" stopColor={t.sf} stopOpacity="1" />
              <Stop offset="1" stopColor={t.sf} stopOpacity="0" />
            </LinearGradient>
            <LinearGradient id="br" x1="0" x2="1" y1="0" y2="0">
              <Stop offset="0" stopColor={t.sf} stopOpacity="0" />
              <Stop offset="1" stopColor={t.sf} stopOpacity="1" />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={46 * s} height={124 * s} fill="url(#bl)" />
          <Rect x={282 * s} y={0} width={46 * s} height={124 * s} fill="url(#br)" />
        </Svg>
        <View style={{ position: 'absolute', left: (NX - 1) * s, top: 6 * s, bottom: 6 * s, width: 2 * s, borderRadius: s, backgroundColor: t.acc }} />
      </View>
    </View>
  );
}

// ---------- board: what is coming up, one line each. when one passes, the lines flip ----------
function Board({ d }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const rows = coming(d.events, d.now, 4);
  const first = rows[0]?.key ?? '';
  const v = useRef(new Animated.Value(1)).current;
  const was = useRef(first);
  useEffect(() => {
    if (was.current !== first) {
      was.current = first;
      v.setValue(0);
      Animated.timing(v, { toValue: 1, duration: 420, useNativeDriver: true }).start();
    }
  }, [first, v]);
  const line = (n: number, a: React.ReactNode, style?: object) => (
    <Animated.View
      key={n}
      style={[
        { height: 34 * s, flexDirection: 'row', alignItems: 'center', gap: 10 * s, borderTopWidth: n ? 1 : 0, borderTopColor: t.ink + '14' },
        { transform: [{ perspective: 300 }, { rotateX: v.interpolate({ inputRange: [0, n * 0.16, Math.min(1, n * 0.16 + 0.52), 1], outputRange: ['90deg', '90deg', '0deg', '0deg'] }) }] },
        style,
      ]}>
      {a}
    </Animated.View>
  );
  const f = { fontFamily: SANS, fontSize: 13 * s, includeFontPadding: false } as const;
  return (
    <Body r={26} style={{ paddingHorizontal: 18 * s, paddingVertical: 12 * s }}>
      {!d.cal
        ? line(0, <Text style={[f, { color: t.lab }]}>the calendar is off · tap to show what is coming up</Text>)
        : rows.length === 0
          ? line(0, <Text style={[f, { color: t.lab }]}>nothing coming up this week</Text>)
          : rows.map((r, n) =>
              line(
                n,
                <>
                  <View style={{ width: 5 * s, height: 5 * s, transform: [{ rotate: '45deg' }], backgroundColor: n ? t.ink : t.acc, opacity: n ? 0.3 : 1 }} />
                  <Text style={[f, tn, { width: r.time.length > 5 ? 46 * s : 38 * s, fontWeight: '700', color: n ? t.lab : t.ink }]}>{r.time}</Text>
                  <Text numberOfLines={1} style={[f, { flex: 1, color: n ? t.lab : t.ink }]}>
                    {r.name}
                  </Text>
                  <Text style={[f, tn, { fontSize: 11 * s, color: t.mut }]}>{r.until}</Text>
                </>,
              ),
            )}
    </Body>
  );
}

// ---------- dial: the song as a ring of dots, the play key in the middle ----------
const RING = Array.from({ length: 60 }, (_, i) => {
  const a = -Math.PI / 2 + (i / 60) * 2 * Math.PI;
  return [80 + 71 * Math.cos(a), 80 + 71 * Math.sin(a)] as [number, number];
});
/** the small dots that move only while music plays. they move on the ui thread: nothing here is drawn again */
const VIZ = [1, 2, 3, 3, 3, 2, 1];
const Viz = React.memo(function Viz({ on }: { on: boolean }) {
  const t = useTheme();
  const { s } = useLayout();
  return (
    <View style={{ flexDirection: 'row', height: 21 * s }}>
      {VIZ.map((max, c) => (
        <Bar key={c} rows={3} max={max} pitch={7 * s} r={2 * s} color={t.acc} on={on} seed={c + 1} />
      ))}
    </View>
  );
});

function Dial({ d, drag }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const m = d.media;
  const [, tick] = useState(0);
  const frozen = useLayout().still;
  useEffect(() => {
    if (!m?.playing || frozen) {
      return;
    }
    const id = setInterval(() => tick(n => n + 1), Math.max(2000, Math.min(10000, (m.duration || 180000) / 60)));
    return () => clearInterval(id);
  }, [m?.playing, m?.duration, m?.at, frozen]);
  // a drag that starts on the rim seeks
  const seek = drag && Math.hypot(drag.x0 - 80, drag.y0 - 80) > 52 ? polar(drag.x, drag.y) : null;
  const k = Math.round((seek ?? songFrac(m, Date.now())) * 60) % 60;
  const ring = useMemo(() => {
    let past = '';
    let rest = '';
    RING.forEach(([x, y], i) => {
      if (i < k) {
        past += dot(x, y, 1.8);
      } else if (i > k) {
        rest += dot(x, y, 1.8);
      }
    });
    return { past, rest };
  }, [k]);
  const live = d.access && !!m;
  return (
    <Body r={80}>
      <Svg width={160 * s} height={160 * s} viewBox="0 0 160 160" style={{ position: 'absolute' }}>
        {ring.past ? <Path d={ring.past} fill={t.ink} opacity={live ? 0.6 : 0.16} /> : null}
        <Path d={ring.rest} fill={t.ink} opacity={0.16} />
        {live ? <Circle cx={RING[k][0]} cy={RING[k][1]} r={4} fill={t.acc} /> : <Circle cx={RING[k][0]} cy={RING[k][1]} r={1.8} fill={t.ink} opacity={0.16} />}
      </Svg>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 7 * s }}>
        <Viz on={live && !!m?.playing} />
        <View style={{ width: 50 * s, height: 50 * s, borderRadius: 25 * s, backgroundColor: t.ink, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', opacity: live ? 1 : 0.35 }}>
          {/* the record's own picture as the label in the middle, like the label of a record; darkened so the mark on it reads */}
          {live && m?.art ? (
            <>
              <Image source={{ uri: m.art }} resizeMode="cover" fadeDuration={0} style={{ position: 'absolute', width: 50 * s, height: 50 * s }} />
              <View style={{ position: 'absolute', width: 50 * s, height: 50 * s, backgroundColor: '#000', opacity: 0.38 }} />
            </>
          ) : null}
          <Svg width={17 * s} height={17 * s} viewBox="0 0 18 18">
            {m?.playing ? (
              <>
                <Rect x={4} y={3} width={3.5} height={12} rx={1} fill={live && m?.art ? '#fff' : t.sf} />
                <Rect x={10.5} y={3} width={3.5} height={12} rx={1} fill={live && m?.art ? '#fff' : t.sf} />
              </>
            ) : (
              <Path d="M5 3l10 6-10 6z" fill={live && m?.art ? '#fff' : t.sf} />
            )}
          </Svg>
        </View>
        <View style={{ width: 104 * s, alignItems: 'center' }}>
          <Text numberOfLines={1} style={{ fontFamily: SANS, fontWeight: '700', fontSize: 13 * s, lineHeight: 16 * s, color: live ? t.ink : t.lab }}>
            {!d.access ? 'music is off' : m ? m.title.toLowerCase() : 'nothing playing'}
          </Text>
          <Text numberOfLines={1} style={{ fontFamily: SANS, fontSize: 11 * s, lineHeight: 13 * s, color: t.lab }}>
            {!d.access ? 'tap to allow' : m ? m.artist.toLowerCase() : ''}
          </Text>
        </View>
      </View>
    </Body>
  );
}

// ---------- weather: a small picture on a key, a range in a pill, a needle meter in a square ----------
const useDay = (d: Data, tap: Tap | null): { w: (Day & { temp: number }) | null; tom: boolean } => {
  const [tom, setTom] = useState(false);
  useTap(tap, () => setTom(v => !v && !!d.weather?.tomorrow));
  const w = d.weather;
  if (!w) {
    return { w: null, tom: false };
  }
  // tomorrow is shown by its high: the needle rests at the top of that day's range
  return tom && w.tomorrow ? { w: { ...w.tomorrow, temp: w.tomorrow.hi }, tom: true } : { w, tom: false };
};
const why = (d: Data) => (d.loc ? 'no forecast yet' : 'location off · tap');

const rowsPath = (rows: string[]) => {
  let p = '';
  rows.forEach((row, j) => [...row].forEach((ch, i) => (p += ch === '#' ? dot(i * 4.4 + 1.5, j * 4.4 + 1.5, 1.5) : '')));
  return p;
};
function Sky({ d, tap }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const { w } = useDay(d, tap);
  const sky = w?.sky ?? 'cloud';
  const fill = { fill: t.ink, opacity: w ? 1 : 0.3 };
  const size = { width: 47 * s, height: 29.4 * s };
  const falls = sky === 'rain' || sky === 'snow';
  // the picture is drawn once. the cloud drifts one dot and the rain falls one row at a time, moved on the ui thread
  const top = useMemo(() => rowsPath(falls ? skyRows(sky, 0).slice(0, 4) : skyRows(sky, 0)), [sky, falls]);
  const drops = useMemo(() => (falls ? rowsPath([0, 1, 2, 3, 4, 5].map(j => skyRows(sky, 3 - (j % 3))[4])) : ''), [sky, falls]);
  return (
    <Key label="weather" legend={w ? `${w.temp}°` : '--°'}>
      <View style={size}>
        <Stepper dx={sky === 'cloud' ? 4.4 * s : 0} steps={2} ms={3250} on={!!w && sky === 'cloud'} style={{ position: 'absolute' }}>
          <Svg {...size} viewBox="0 0 47 29.4">
            <Path d={top} {...fill} />
          </Svg>
        </Stepper>
        {falls ? (
          <View style={{ position: 'absolute', left: 0, top: 4 * 4.4 * s, width: size.width, height: 3 * 4.4 * s, overflow: 'hidden' }}>
            <Stepper dy={4.4 * s} steps={3} ms={sky === 'rain' ? 650 : 1300} on={!!w} style={{ position: 'absolute', top: -3 * 4.4 * s }}>
              <Svg width={size.width} height={6 * 4.4 * s} viewBox="0 0 47 26.4">
                <Path d={drops} {...fill} />
              </Svg>
            </Stepper>
          </View>
        ) : null}
      </View>
    </Key>
  );
}

function Range({ d, tap }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const { w, tom } = useDay(d, tap);
  const k = w ? Math.round(tempFrac(w) * 7) : -1;
  return (
    <Body r={38} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 * s, paddingLeft: 18 * s, paddingRight: 16 * s }}>
      <Text style={[tn, { width: 50 * s, fontFamily: SANS, fontWeight: '700', fontSize: 28 * s, letterSpacing: -1, color: w ? t.ink : t.lab }]}>{w ? `${w.temp}°` : '--°'}</Text>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={{ fontFamily: SANS, fontSize: 11 * s, color: t.lab }}>
          {w ? (tom ? 'tomorrow · ' : '') + w.text : why(d)}
        </Text>
        <View style={{ flexDirection: 'row', gap: 4 * s, marginTop: 6 * s, marginBottom: 4 * s }}>
          {Array.from({ length: 8 }, (_, i) => (
            <View key={i} style={{ width: 5 * s, height: 5 * s, borderRadius: 3 * s, backgroundColor: i === k ? t.acc : t.ink, opacity: i === k ? 1 : i < k ? 0.55 : 0.15 }} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: 68 * s }}>
          <Text style={[tn, { fontFamily: SANS, fontSize: 9 * s, color: t.mut }]}>{w ? w.lo : ''}</Text>
          <Text style={[tn, { fontFamily: SANS, fontSize: 9 * s, color: t.mut }]}>{w ? w.hi : ''}</Text>
        </View>
      </View>
    </Body>
  );
}

const ARC = Array.from({ length: 14 }, (_, i) => {
  const a = ((-140 + (100 * i) / 13) * Math.PI) / 180;
  return [80 + 84 * Math.cos(a), 116 + 84 * Math.sin(a)] as [number, number];
});
function Meter({ d, tap }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const { w, tom } = useDay(d, tap);
  const fr = w ? tempFrac(w) : 0.5;
  const turn = useRef(new Animated.Value(fr)).current;
  useEffect(() => {
    Animated.spring(turn, { toValue: fr, friction: 6, tension: 60, useNativeDriver: true }).start();
  }, [fr, turn]);
  const z = 160 * s;
  return (
    <Body r={30}>
      <Svg width={z} height={z} viewBox="0 0 160 160" style={{ position: 'absolute' }}>
        {ARC.map(([x, y], i) => (
          <Circle key={i} cx={x} cy={y} r={2} fill={t.ink} opacity={w && i <= fr * 13 ? 0.6 : 0.16} />
        ))}
        <SvgText x={12} y={82} fontSize={9} fontFamily={SANS} fill={t.mut}>
          {w ? w.lo : ''}
        </SvgText>
        <SvgText x={148} y={82} fontSize={9} fontFamily={SANS} fill={t.mut} textAnchor="end">
          {w ? w.hi : ''}
        </SvgText>
      </Svg>
      {/* the needle turns about its pivot at (80, 116): the view is a square centred on it */}
      <Animated.View style={{ position: 'absolute', left: (80 - 84) * s, top: (116 - 84) * s, width: 168 * s, height: 168 * s, opacity: w ? 1 : 0.3, transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['-50deg', '50deg'] }) }] }}>
        <Svg width={168 * s} height={168 * s} viewBox="0 0 168 168">
          <Line x1={84} y1={84} x2={84} y2={10} stroke={t.ink} strokeWidth={1.4} strokeLinecap="round" />
          <Circle cx={84} cy={6} r={3.6} fill={t.acc} />
        </Svg>
      </Animated.View>
      <Svg width={z} height={z} viewBox="0 0 160 160" style={{ position: 'absolute' }}>
        <Circle cx={80} cy={116} r={5} fill={t.key} stroke={t.ink} strokeWidth={1.2} />
      </Svg>
      <Text numberOfLines={1} style={{ position: 'absolute', left: 0, right: 0, bottom: 13 * s, textAlign: 'center', fontFamily: SANS, fontSize: 11 * s, color: t.lab }}>
        <Text style={[tn, { fontWeight: '700', fontSize: 22 * s, letterSpacing: -0.5, color: w ? t.ink : t.lab }]}>{w ? `${w.temp}°` : '--°'}</Text>
        {'  '}
        {w ? (tom ? 'tomorrow · ' : '') + w.text : why(d)}
      </Text>
    </Body>
  );
}

// ---------- keys: torch, timer, play. a key that is on stays lit in the accent ----------
const IconKey = ({ icon, lit, label, text }: { icon: IconName; lit?: boolean; label: string; text?: string }) => {
  const t = useTheme();
  const { s } = useLayout();
  return (
    <Key label={label} lit={lit}>
      {text ? <Text style={[tn, { fontFamily: SANS, fontWeight: '700', fontSize: 13 * s, color: t.on }]}>{text}</Text> : <Ic name={icon} size={22 * s} w={1.6} color={lit ? t.on : t.ink} />}
    </Key>
  );
};

// ---------- wind: the timer as a kitchen timer. turn it to set the minutes, let go and it starts ----------
function Wind({ d, drag }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const left = d.timerEnd - d.now.getTime();
  const run = left > 0 && !drag;
  const m = drag ? polar(drag.x, drag.y) * 60 : run ? left / 60000 : d.tmin;
  const k = Math.ceil(m) % 60;
  const ring = useMemo(() => {
    const o = { lit: '', five: '', rest: '' };
    RING.forEach(([x, y], i) => {
      if (i === k) {
        return;
      }
      if (i < m) {
        o.lit += dot(x, y, i % 5 ? 1.5 : 2.5);
      } else if (i % 5 === 0) {
        o.five += dot(x, y, 2.5);
      } else {
        o.rest += dot(x, y, 1.5);
      }
    });
    return o;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, Math.floor(m)]);
  return (
    <Body r={80}>
      <Svg width={160 * s} height={160 * s} viewBox="0 0 160 160" style={{ position: 'absolute' }}>
        {ring.lit ? <Path d={ring.lit} fill={t.ink} opacity={0.65} /> : null}
        {ring.five ? <Path d={ring.five} fill={t.ink} opacity={0.3} /> : null}
        {ring.rest ? <Path d={ring.rest} fill={t.ink} opacity={0.16} /> : null}
        <Circle cx={RING[k][0]} cy={RING[k][1]} r={4} fill={t.acc} />
        <Line x1={80} y1={18} x2={80} y2={27} stroke={t.ink} strokeWidth={1.6} strokeLinecap="round" opacity={0.75} transform={`rotate(${m * 6} 80 80)`} />
      </Svg>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={[tn, { fontFamily: SANS, fontWeight: '700', fontSize: 30 * s, letterSpacing: -1, color: t.ink }]}>{run ? mmss(left) : `${Math.round(m)}:00`}</Text>
        <Text style={{ fontFamily: SANS, fontSize: 11 * s, color: t.lab }}>{run ? 'running' : drag ? 'let go to start' : 'turn to set'}</Text>
      </View>
    </Body>
  );
}

// ---------- messages: a counter, and one line ----------
function Counter({ d }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const n = d.access ? Math.min(d.unread, 99) : 0;
  const g = useMemo(() => dotText(String(n), 6.2, 2.3), [n]);
  return (
    <Body r={38} style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={g.width * s} height={g.height * s} viewBox={`0 0 ${g.width} ${g.height}`}>
        <Path d={g.paths.join('')} fill={t.ink} opacity={n ? 1 : 0.25} />
      </Svg>
    </Body>
  );
}
function MsgLine({ d }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const some = d.access && !!d.sender;
  return (
    <Body r={38} style={{ paddingLeft: 24 * s, paddingRight: 26 * s, justifyContent: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 * s }}>
        <Text numberOfLines={1} style={{ flex: 1, fontFamily: SANS, fontSize: 16 * s, fontWeight: d.unread && d.access ? '700' : '400', color: d.unread && d.access ? t.ink : t.lab }}>
          {!d.access ? 'messages are off' : d.sender ? d.sender.toLowerCase() : 'no messages'}
        </Text>
        {some ? <Text style={[tn, { fontFamily: SANS, fontSize: 11 * s, color: t.lab }]}>{(d.unread ? `${d.unread} new · ` : '') + clockOf(d.when)}</Text> : null}
      </View>
      <Text numberOfLines={1} style={{ fontFamily: SANS, fontSize: 13 * s, color: t.lab, marginTop: 2 * s }}>
        {!d.access ? 'tap to allow' : some ? d.last : 'a new one shows here'}
      </Text>
    </Body>
  );
}

// ---------- the date on two flaps, and the month as a field of dots ----------
function Flap({ d }: P) {
  const t = useTheme();
  const { s } = useLayout();
  return (
    <View style={{ flex: 1, borderRadius: 20 * s, backgroundColor: t.sf, alignItems: 'center' }}>
      <View style={{ height: 44 * s, marginTop: 7 * s, justifyContent: 'center' }}>
        <Text style={[tn, { fontFamily: SANS, fontWeight: '700', fontSize: 38 * s, lineHeight: 44 * s, letterSpacing: -1, color: t.ink }]}>{d.now.getDate()}</Text>
        <View style={{ position: 'absolute', left: -8 * s, right: -8 * s, top: 22 * s - 0.75, height: 1.5, backgroundColor: t.sf }} />
      </View>
      <Text style={{ fontFamily: SANS, fontSize: 10 * s, letterSpacing: 0.3, color: t.mut, marginTop: 9 * s }}>
        {WEEK[d.now.getDay()]} · {MONTHS[d.now.getMonth()]}
      </Text>
    </View>
  );
}
function Month({ d, tap }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const today = d.now.getDate();
  const [sel, setSel] = useState(0);
  useTap(tap, p => setSel(dayAt(p.x, p.y, d.now)));
  useEffect(() => {
    if (!sel) {
      return;
    }
    const id = setTimeout(() => setSel(0), 3000);
    return () => clearTimeout(id);
  }, [sel]);
  const { n, first, rows } = monthInfo(d.now);
  const marks = busy(d.events, d.now);
  const paths = useMemo(() => {
    const o = { past: '', rest: '' };
    for (let day = 1; day <= n; day++) {
      if (day === today || day === sel) {
        continue;
      }
      const [x, y] = dayXY(day, first, rows);
      const p = dot(x, y, marks.has(day) ? 4.4 : 3);
      if (day < today) {
        o.past += p;
      } else {
        o.rest += p;
      }
    }
    return o;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, first, rows, today, sel, [...marks.keys()].join()]);
  const [tx, ty] = dayXY(today, first, rows);
  const k = marks.get(sel) ?? 0;
  const month = d.now.toLocaleDateString('en', { month: 'long' }).toLowerCase();
  return (
    <Body r={30}>
      <Svg width={160 * s} height={160 * s} viewBox="0 0 160 160">
        {['m', 't', 'w', 't', 'f', 's', 's'].map((l, c) => (
          <SvgText key={c} x={23 + c * 19} y={26} fontSize={9} fontFamily={SANS} fill={t.mut} textAnchor="middle">
            {l}
          </SvgText>
        ))}
        {paths.past ? <Path d={paths.past} fill={t.ink} opacity={0.6} /> : null}
        {paths.rest ? <Path d={paths.rest} fill={t.ink} opacity={0.2} /> : null}
        <Circle cx={tx} cy={ty} r={4.4} fill={t.acc} />
        {sel && sel !== today ? <Circle cx={dayXY(sel, first, rows)[0]} cy={dayXY(sel, first, rows)[1]} r={5.2} fill={t.ink} /> : null}
      </Svg>
      <Text numberOfLines={1} style={{ position: 'absolute', left: 0, right: 0, bottom: 12 * s, textAlign: 'center', fontFamily: SANS, fontSize: 11 * s, color: t.lab }}>
        {sel && sel !== today ? (
          <>
            <Text style={{ color: t.ink, fontWeight: '700' }}>
              {WEEK[new Date(d.now.getFullYear(), d.now.getMonth(), sel).getDay()]} {sel}
            </Text>
            {' · '}
            {d.cal ? (k ? `${k} ${k > 1 ? 'things' : 'thing'}` : 'free') : 'calendar is off'}
          </>
        ) : (
          <>
            <Text style={{ color: t.ink, fontWeight: '700' }}>{month}</Text> · {n - today} days left
          </>
        )}
      </Text>
    </Body>
  );
}

// ---------- tasks: things to do, as latching keys. the next one has its ring in the accent ----------
export const TASK_TOP = 14;
export const TASK_ROW = 34;
function Tasks({ d }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const list = d.tasks.slice(0, 3);
  const nx = list.findIndex(x => !x[1]);
  return (
    <Body r={30} style={{ paddingTop: TASK_TOP * s, paddingHorizontal: 16 * s }}>
      {list.length === 0 ? (
        <Text style={{ fontFamily: SANS, fontSize: 13 * s, lineHeight: TASK_ROW * s, color: t.lab }}>nothing to do</Text>
      ) : (
        list.map(([name, done], n) => (
          <View key={n} accessibilityRole="checkbox" accessibilityState={{ checked: done }} style={{ height: TASK_ROW * s, flexDirection: 'row', alignItems: 'center', gap: 10 * s }}>
            <View style={{ width: 16 * s, height: 16 * s, borderRadius: 8 * s, borderWidth: 1.5, borderColor: done ? t.ink : n === nx ? t.acc : t.lab, backgroundColor: done ? t.ink : 'transparent' }} />
            <Text numberOfLines={1} style={{ flex: 1, fontFamily: SANS, fontSize: 13 * s, color: done ? t.mut : t.ink, textDecorationLine: done ? 'line-through' : 'none' }}>
              {name}
            </Text>
          </View>
        ))
      )}
      <Text style={{ position: 'absolute', left: 0, right: 0, bottom: 12 * s, textAlign: 'center', fontFamily: SANS, fontSize: 11 * s, color: t.lab }}>
        {d.tasks.length ? `${d.tasks.filter(x => x[1]).length} of ${d.tasks.length} done` : 'tap to add one'}
      </Text>
    </Body>
  );
}

// ---------- battery: ten cells. the last one breathes while charging ----------
function Cells({ d }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const k = d.level < 0 ? 0 : Math.max(d.level > 0 ? 1 : 0, Math.round(d.level / 10));
  const v = useRef(new Animated.Value(1)).current;
  const frozenC = useLayout().still;
  useEffect(() => {
    if (!d.charging || frozenC) {
      v.setValue(1);
      return;
    }
    const a = Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 0.25, duration: 800, useNativeDriver: true }), Animated.timing(v, { toValue: 1, duration: 800, useNativeDriver: true })]));
    a.start();
    return () => a.stop();
  }, [d.charging, v, frozenC]);
  return (
    <Body r={38} style={{ paddingTop: 19 * s, paddingHorizontal: 22 * s }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {Array.from({ length: 10 }, (_, i) => {
          const last = d.charging && i === k - 1;
          return <Animated.View key={i} style={{ width: 7 * s, height: 7 * s, borderRadius: 4 * s, backgroundColor: last ? t.acc : t.ink, opacity: last ? v : i < k ? 0.6 : 0.15 }} />;
        })}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 9 * s }}>
        <Text style={[tn, { fontFamily: SANS, fontWeight: '700', fontSize: 16 * s, color: t.ink }]}>{d.level < 0 ? '--%' : `${d.level}%`}</Text>
        <Text style={{ fontFamily: SANS, fontSize: 11 * s, color: t.lab }}>{d.charging ? 'charging' : 'on battery'}</Text>
      </View>
    </Body>
  );
}

// ---------- alarm: a small clock face with a mark on the rim ----------
function Alarm({ d }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const c = 29;
  const pt = (a: number, r: number): [number, number] => [c + r * Math.sin((a * Math.PI) / 180), c - r * Math.cos((a * Math.PI) / 180)];
  const m = dayMin(d.now);
  const [hx, hy] = pt(((m / 60) % 12) * 30, 10);
  const [mx, my] = pt((m % 60) * 6, 16);
  const at = d.alarm ? new Date(d.alarm) : null;
  const [ax, ay] = pt(at ? ((at.getHours() % 12) + at.getMinutes() / 60) * 30 : 210, 22);
  // an alarm later than tomorrow says its day, not a time that reads as today's
  const far = at ? Math.round((dayStart(at) - dayStart(d.now)) / 86400000) > 1 : false;
  return (
    <Key label="alarm" legend={at ? (far ? WEEK[at.getDay()] + ' ' : '') + clockOf(at) : 'off'}>
      <Svg width={58 * s} height={58 * s} viewBox="0 0 58 58">
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = pt(i * 30, 22);
          return <Circle key={i} cx={x} cy={y} r={1.3} fill={t.ink} opacity={0.3} />;
        })}
        <Line x1={c} y1={c} x2={hx} y2={hy} stroke={t.ink} strokeWidth={1.5} strokeLinecap="round" />
        <Line x1={c} y1={c} x2={mx} y2={my} stroke={t.ink} strokeWidth={1.5} strokeLinecap="round" />
        <Circle cx={c} cy={c} r={1.8} fill={t.ink} />
        <Circle cx={ax} cy={ay} r={3.4} fill={at ? t.acc : t.ink} opacity={at ? 1 : 0.3} />
      </Svg>
    </Key>
  );
}

// ---------- fader: media volume against a printed scale ----------
export const faderAt = (y: number) => Math.max(0, Math.min(1, (126 - y) / 100));
function Fader({ d, drag }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const v = drag ? faderAt(drag.y) : Math.max(0, d.volume);
  return (
    <Body r={38}>
      {Array.from({ length: 11 }, (_, i) => (
        <View key={i} style={{ position: 'absolute', left: 17 * s, top: (26 + i * 10) * s - 0.75, width: (i % 5 === 0 ? 11 : 7) * s, height: 1.5, borderRadius: 1, backgroundColor: t.ink, opacity: i % 5 === 0 ? 0.55 : 0.3 }} />
      ))}
      <View style={{ position: 'absolute', left: 45 * s, top: 26 * s, width: 2 * s, height: 100 * s, borderRadius: s, backgroundColor: t.ink + '26', justifyContent: 'flex-end' }}>
        <View style={{ height: 100 * v * s, borderRadius: s, backgroundColor: t.ink, opacity: 0.6 }} />
      </View>
      <View style={{ position: 'absolute', left: 30 * s, top: (10 + 100 * (1 - v)) * s, width: 32 * s, height: 32 * s, borderRadius: 16 * s, backgroundColor: t.ink }} />
      <Text style={[tn, { position: 'absolute', left: 0, right: 0, bottom: 10 * s, textAlign: 'center', fontFamily: SANS, fontSize: 10 * s, color: t.mut }]}>{d.volume < 0 && !drag ? '--' : Math.round(v * 100)}</Text>
    </Body>
  );
}

// ---------- selector: one knob, a few printed positions. it says which set is on the home ----------
function Selector({ d }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const n = SETNAMES.indexOf(d.set as SetName);
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 * s }}>
      <Svg width={76 * s} height={62 * s} viewBox="0 0 76 62">
        {SETNAMES.map((name, i) => {
          const a = ((i - (SETNAMES.length - 1) / 2) * 30 * Math.PI) / 180;
          return <Circle key={name} cx={38 + 31 * Math.sin(a)} cy={38 - 31 * Math.cos(a)} r={2.4} fill={i === n ? t.acc : t.ink} opacity={i === n ? 1 : 0.3} />;
        })}
        <Circle cx={38} cy={38} r={22} fill={t.key} />
        <Line x1={38} y1={22} x2={38} y2={31} stroke={t.ink} strokeWidth={1.8} strokeLinecap="round" opacity={n < 0 ? 0.3 : 1} transform={`rotate(${n < 0 ? 0 : (n - (SETNAMES.length - 1) / 2) * 30} 38 38)`} />
      </Svg>
      <Text style={{ fontFamily: SANS, fontSize: 10 * s, lineHeight: 12 * s, letterSpacing: 0.3, color: t.mut }}>{n < 0 ? 'your own' : d.set}</Text>
    </View>
  );
}

// ---------- words: one line of your own, in the serif. no box, it sits on the wallpaper ----------
function Words({ d }: P) {
  const t = useTheme();
  const { s } = useLayout();
  return (
    <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 6 * s }}>
      <Text numberOfLines={2} style={{ fontFamily: SANS, fontSize: 20 * s, lineHeight: 25 * s, color: t.lab, opacity: d.words ? 1 : 0.5, includeFontPadding: false }}>
        {d.words || 'tap to write a line of your own'}
      </Text>
    </View>
  );
}

// ---------- a person: the first letter in dots, the name under it, a count when they wrote ----------
function Person({ x, d }: P) {
  const t = useTheme();
  const { s } = useLayout();
  const who = d.fav[x.l ?? 0];
  const g = useMemo(() => dotText((who?.name.trim()[0] ?? '?').toUpperCase(), 4.2, 1.5), [who?.name]);
  const n = d.favNew[x.l ?? 0] ?? 0;
  return (
    <Key label={who?.name ?? 'choose a person'} legend={who ? who.name.split(' ')[0].toLowerCase() : 'choose'}>
      {who ? (
        <Svg width={g.width * s} height={g.height * s} viewBox={`0 0 ${g.width} ${g.height}`}>
          <Path d={g.paths.join('')} fill={t.ink} />
        </Svg>
      ) : (
        <Ic name="plus" size={22 * s} w={1.6} color={t.lab} />
      )}
      {n ? <Count n={n} /> : null}
    </Key>
  );
}

// ---------- the clock: no box, it sits on the wallpaper. 4x2 has the line and the marks under it, the others are the clock alone ----------
function ClockFace({ x, d }: P) {
  const layout = useLayout();
  const small = useMemo(() => ({ ...layout, s: layout.s * 0.62 }), [layout]);
  const hero = <Hero kind={d.clock as ClockKind} now={d.now} line={d.line} marks={d.marks as Mark[]} tall={d.line.length > 22} bare={x.h === 1} />;
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>{x.w === 2 ? <LayoutCtx.Provider value={small}>{hero}</LayoutCtx.Provider> : hero}</View>;
}

/** what a widget draws. every kind at every size it can take */
export function Instrument(p: P) {
  const { x, d } = p;
  const left = d.timerEnd - d.now.getTime();
  switch (`${x.k} ${sz(x)}`) {
    case 'clock 2x1':
    case 'clock 4x1':
    case 'clock 4x2':
      return <ClockFace {...p} />;
    case 'day 4x1':
      return <Band {...p} />;
    case 'day 4x2':
      return <Bands {...p} />;
    case 'board 4x2':
      return <Board {...p} />;
    case 'music 2x2':
      return <Dial {...p} />;
    case 'music 1x1':
      return <IconKey icon={!d.access ? 'musicOff' : d.media?.playing ? 'pause' : 'play'} label="music" />;
    case 'weather 1x1':
      return <Sky {...p} />;
    case 'weather 2x1':
      return <Range {...p} />;
    case 'weather 2x2':
      return <Meter {...p} />;
    case 'torch 1x1':
      return <IconKey icon="torch" lit={d.torch} label={`torch ${d.torch ? 'on' : 'off'}`} />;
    case 'timer 1x1':
      return <IconKey icon="timer" lit={left > 0} text={left > 0 ? mmss(left) : undefined} label="timer" />;
    case 'timer 2x2':
      return <Wind {...p} />;
    case 'message 1x1':
      return <Counter {...p} />;
    case 'message 3x1':
      return <MsgLine {...p} />;
    case 'month 1x1':
      return <Flap {...p} />;
    case 'month 2x2':
      return <Month {...p} />;
    case 'tasks 2x2':
      return <Tasks {...p} />;
    case 'battery 2x1':
      return <Cells {...p} />;
    case 'alarm 1x1':
      return <Alarm {...p} />;
    case 'volume 1x2':
      return <Fader {...p} />;
    case 'sets 1x1':
      return <Selector {...p} />;
    case 'words 4x1':
      return <Words {...p} />;
    case 'person 1x1':
      return <Person {...p} />;
    default:
      return null;
  }
}

/** kinds whose own drags mean something: the home leaves those drags to the widget */
export const drags = (x: Wid) => x.k === 'day' || x.k === 'volume' || (x.k === 'timer' && x.w === 2) || (x.k === 'music' && x.w === 2);

/** a small drawing of a layout, for choosing a set: every widget as its plain shape */
export function Thumb({ wid, on, t }: { wid: Wid[]; on: boolean; t: Theme }) {
  const shape = t.ink + '3d';
  return (
    <Svg width="100%" viewBox="0 0 360 800" style={{ aspectRatio: 0.45, borderRadius: 9, borderWidth: 1.5, borderColor: on ? t.ink : 'transparent' }}>
      <Rect width={360} height={800} fill={t.bg} />
      {wid.map((x, i) => {
        const key = x.w === 1 && x.h === 1;
        const w = x.w * 76 + (x.w - 1) * 8;
        const h = x.h * 76 + (x.h - 1) * 8;
        const X = 16 + x.c * 84;
        const Y = 104 + x.r * 84;
        if (x.k === 'clock') {
          return <Rect key={i} x={X + w / 2 - (x.w === 2 ? 50 : 78)} y={Y + h / 2 - 31} width={x.w === 2 ? 100 : 156} height={62} rx={8} fill={t.ink} opacity={0.75} />;
        }
        return key ? <Circle key={i} cx={X + 38} cy={Y + 29} r={29} fill={shape} /> : <Rect key={i} x={X} y={Y + (x.k === 'day' && x.h === 1 ? 36 : 0)} width={w} height={x.k === 'day' && x.h === 1 ? 3 : h} rx={x.k === 'music' || x.k === 'timer' ? 80 : x.h === 1 || x.w === 1 ? 38 : 28} fill={shape} />;
      })}
      <Rect x={112} y={712} width={136} height={54} rx={27} fill={shape} />
    </Svg>
  );
}
