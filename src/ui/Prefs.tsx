import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { HUES, SHAPES, hsl, type IconStyle } from '../lib/iconStyle';
import { Sys, useIconPacks } from '../lib/native';
import { CLOCKS, MSG_STYLES, PILL_SHOW, set as store, useStore, type Clock, type MsgStyle, type Persisted, type PillShow, type Rail } from '../lib/store';
import { REST, REST_WORDS, TIMED, type RestName } from '../lib/rest';
import { MORE } from '../lib/setup';
import { RestPeek } from './Pill';
import { ACCENTS, INK, SANS, type Scheme } from '../lib/theme';
import type { Data } from '../lib/instr';
import { ABOUT, ROWS, SETNAMES, SETS, type SetName, type Wid } from '../lib/widgets';
import { Instrument } from './Instruments';
import { Ic, LayoutCtx, useLayout, useTheme, type IconName } from './kit';

// settings: one page for the whole launcher. it replaces three older ones (a style sheet, a settings sheet with more
// settings behind it, and an icons sheet), which held some choices twice and others four taps deep.
//
// the way it is laid out comes from a desktop settings window the owner uses and likes (studied, not copied):
//   a full page, not a sheet                    search on top, filtering as you type
//   a first page that lists the parts           each with an icon and a line saying what is inside
//   a part has a title and one line of help     and its settings in groups under small headings
//   every setting is the same row               an icon, a name, sometimes a second line, the control at the right
//   a group is shape, not lines                 rows 2 apart, big corners outside, small corners inside
//   a change applies at once                    no save key
// what a phone changes: the two side lists become the first page; a choice of more than three goes under its name,
// full width; help is a visible second line, there is no hover.
//
// every setting is one entry in `rows` below. the page, the groups and the search are all drawn from that list, so a
// setting cannot be in two places and cannot be missing from search.

type Cat = 'home' | 'look' | 'icons' | 'list' | 'dock' | 'access';
const CATS: { k: Cat; name: string; icon: IconName; about: string; help: string }[] = [
  { k: 'home', name: 'home screen', icon: 'home', about: 'clock, apps, ready-made layouts', help: 'what is on the home screen and how it is arranged.' },
  { k: 'look', name: 'look', icon: 'palette', about: 'dark or light, colours, wallpaper', help: 'the colours of the whole launcher.' },
  { k: 'icons', name: 'icons', icon: 'grid', about: 'one colour or dots, shape, colour', help: 'how app icons are drawn, on the home screen and in the app list.' },
  { k: 'list', name: 'app list', icon: 'search', about: 'the alphabet at the edge, people in search', help: 'the list of all apps and its search.' },
  { k: 'dock', name: 'dock', icon: 'dock', about: 'what the display in the dock shows', help: 'the small display between the two keys at the bottom.' },
  { k: 'access', name: 'access', icon: 'shield', about: 'messages, contacts, calendar, location', help: 'what the launcher may read. each one is asked for only when you switch it on.' },
];

type Opt = [string, string, string?]; // value, label, a colour dot
type Row = {
  id: string;
  cat: Cat;
  sec: string;
  icon: IconName;
  title: string;
  help?: string;
  hide?: boolean;
  peek?: React.ReactNode; // a small still picture of what this choice looks like, under its words
} & (
  | { kind: 'switch'; on: boolean; set: (v: boolean) => void }
  | { kind: 'choice'; value: string; opts: Opt[]; set: (v: string) => void }
  | { kind: 'swatch'; value: string; colours: string[]; set: (v: string) => void }
  | { kind: 'text'; value: string; hint: string; set: (v: string) => void }
  | { kind: 'layouts'; value: string; set: (v: SetName | 'own') => void }
  | { kind: 'action'; go: () => void }
);

export type PrefsProps = {
  open: boolean;
  start: Cat | null; // open straight on a part, or on the first page
  kb: number;
  d: Data; // what the widgets show right now, for the small pictures of the layouts
  layout: SetName | 'own';
  own: Wid[] | null;
  wallColours: { wall: string; quiet: string } | null; // null: this phone does not give the wallpaper's colours
  msgAllowed: boolean;
  onClose: () => void;
  onLayout: (s: SetName | 'own') => void;
  onEdit: () => void;
  onWallpaper: () => void;
  wallSeed?: string; // the wallpaper's main colour, '' or absent when android does not give it
  onSetup: () => void;
  onMsg: (v: boolean) => void;
  onPeople: (v: boolean) => void;
  onCal: (v: boolean) => void;
  onLoc: (v: boolean) => void;
};

const REST_ICON: Record<RestName, IconName> = { next: 'alarm', hour: 'picture', weather: 'picture', day: 'arrow', today: 'grid', tape: 'play', hours: 'timer', ghost: 'person', plant: 'picture', heart: 'reply', meters: 'bolt', planet: 'moon', used: 'timer', night: 'moon' };
const DOCK: Record<PillShow, [string, IconName]> = {
  messages: ['messages', 'reply'],
  codes: ['one-time codes', 'check'],
  calls: ['calls', 'person'],
  apps: ['activity from other apps', 'arrow'],
  timer: ['timer', 'timer'],
  alarm: ['upcoming alarm', 'alarm'],
  torch: ['torch', 'torch'],
  battery: ['battery', 'bolt'],
  music: ['music', 'play'],
};

const MINI_W = 148; // one small home in the strip
const MINI_K = (MINI_W - 20) / 328; // its scale: the grid is 328 wide

/** a layout as a small home: its widgets drawn for real, the apps and the dock hinted under them */
const Mini = React.memo(function Mini({ wid, d, on, own, set, name, real }: { wid: Wid[]; d: Data; on: boolean; own: boolean; set: (k: SetName | 'own') => void; name: SetName | 'own'; real: boolean }) {
  const onPress = () => set(name);
  const t = useTheme();
  const layout = useLayout();
  const { s } = layout;
  const small = useMemo(() => ({ ...layout, s: s * MINI_K, still: true }), [layout, s]); // a picture: nothing in it runs
  const u = s * MINI_K; // one unit of the home at this size
  const things = wid.filter(x => x.k !== 'clock');
  const names = [...new Set(things.map(x => ABOUT[x.k]))];
  const title = own ? 'yours' : !things.length ? 'clock only' : `${things.length} ${things.length === 1 ? 'widget' : 'widgets'}`;
  const sub = own ? 'your own arrangement' : !things.length ? 'nothing else on the home' : names.slice(0, 3).join(', ') + (names.length > 3 ? ` +${names.length - 3}` : '');
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`layout: ${title}, ${sub}`} accessibilityState={{ selected: on }} onPress={onPress} style={{ width: MINI_W * s, marginRight: 10 * s }}>
      <View style={{ height: (ROWS * 84 - 8 + 150) * u + 20 * s, borderRadius: 22 * s, backgroundColor: t.sf, borderWidth: 2, borderColor: on ? t.ink : 'transparent', padding: 10 * s - 2, overflow: 'hidden' }}>
        {/* kept as one flat picture on the graphics card: scrolling past it draws no vector again */}
        <View pointerEvents="none" renderToHardwareTextureAndroid style={{ width: 328 * u, height: (ROWS * 84 - 8) * u }}>
          <LayoutCtx.Provider value={small}>
            {wid.map(x => (
              <View key={`${x.k}${x.c}${x.r}`} style={{ position: 'absolute', left: x.c * 84 * u, top: x.r * 84 * u, width: (x.w * 76 + (x.w - 1) * 8) * u, height: (x.h * 76 + (x.h - 1) * 8) * u }}>
                {real ? (
                  <Instrument x={x} d={d} drag={null} tap={null} />
                ) : (
                  // until its turn comes: the widget's place as one plain shape
                  <View style={{ flex: 1, margin: x.k === 'clock' ? 30 * u : 0, borderRadius: (x.w === 1 && x.h === 1 ? 38 : 26) * u, backgroundColor: t.key }} />
                )}
              </View>
            ))}
          </LayoutCtx.Provider>
        </View>
        {/* the apps and the dock, only hinted */}
        <View pointerEvents="none" style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 * u }}>
          {[0, 1, 2, 3].map(i => (
            <View key={i} style={{ width: 72 * u, height: 72 * u, borderRadius: 22 * u, backgroundColor: t.key }} />
          ))}
        </View>
        <View pointerEvents="none" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 * u }}>
          <View style={{ width: 54 * u, height: 54 * u, borderRadius: 27 * u, backgroundColor: t.key }} />
          <View style={{ width: 136 * u, height: 50 * u, borderRadius: 25 * u, backgroundColor: t.key }} />
          <View style={{ width: 54 * u, height: 54 * u, borderRadius: 27 * u, backgroundColor: t.key }} />
        </View>
        {on ? (
          <View style={{ position: 'absolute', right: 8 * s, top: 8 * s, width: 24 * s, height: 24 * s, borderRadius: 12 * s, backgroundColor: t.ink, alignItems: 'center', justifyContent: 'center' }}>
            <Ic name="check" size={14 * s} w={2.4} color={t.bg} />
          </View>
        ) : null}
      </View>
      <Text numberOfLines={1} style={{ fontFamily: SANS, fontSize: 14 * s, fontWeight: on ? '700' : '400', color: t.ink, marginTop: 8 * s, paddingHorizontal: 4 * s }}>
        {title}
      </Text>
      <Text numberOfLines={2} style={{ fontFamily: SANS, fontSize: 12 * s, lineHeight: 16 * s, color: t.lab, marginTop: 2 * s, paddingHorizontal: 4 * s }}>
        {sub}
      </Text>
    </Pressable>
  );
});

/**
 * the strip of small homes. nothing in it is ever blank and nothing is drawn while a finger moves:
 * every card is there from the first frame as plain shapes (one block per widget, which costs nothing), and the real
 * widgets are drawn into the cards one card at a time afterwards, the one in use first. no list that draws on scroll.
 */
function Strip({ all, value, own, d, set }: { all: (SetName | 'own')[]; value: SetName | 'own'; own: Wid[] | null; d: Data; set: (k: SetName | 'own') => void }) {
  const { s } = useLayout();
  const first = Math.max(0, all.indexOf(value));
  // the order the cards get their real widgets in: the one in use, then outwards from it
  const order = useMemo(() => all.map((_, i) => i).sort((a, b) => Math.abs(a - first) - Math.abs(b - first)), [all, first]);
  const [done, setDone] = useState(0);
  useEffect(() => {
    if (done >= all.length) {
      return;
    }
    const id = setTimeout(() => setDone(n => n + 1), done ? 90 : 260); // after the page has come in, then one at a time
    return () => clearTimeout(id);
  }, [done, all.length]);
  const real = new Set(order.slice(0, done));
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentOffset={{ x: Math.max(0, first * (MINI_W + 10) * s - 16 * s), y: 0 }} contentContainerStyle={{ paddingHorizontal: 16 * s }}>
      {all.map((k, i) => (
        <Mini key={k} wid={k === 'own' ? own ?? [] : SETS[k]} d={d} on={value === k} own={k === 'own'} set={set} name={k} real={real.has(i)} />
      ))}
    </ScrollView>
  );
}

export function Prefs(p: PrefsProps) {
  const t = useTheme();
  const { s, h, top, bottom } = useLayout();
  const saved = useStore(x => x);
  // a tap must answer at once. changing a setting can make the launcher behind this page draw a lot again (every icon,
  // the whole app list), and while it did, the button that was tapped stood there unchanged. so the page keeps what
  // was just chosen itself and shows it straight away; the launcher is told a moment later, after this page has drawn
  const [chosen, setChosen] = useState<Partial<Persisted>>({});
  const st = useMemo(() => ({ ...saved, ...chosen }), [saved, chosen]);
  const queue = useRef<Partial<Persisted>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const save = (patch: Partial<Persisted>) => {
    setChosen(m => ({ ...m, ...patch }));
    queue.current = { ...queue.current, ...patch };
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const q = queue.current;
      queue.current = {};
      store(q);
      setChosen({});
    }, 80);
  };
  const packs = useIconPacks();
  const [cat, setCat] = useState<Cat | null>(null);
  const [q, setQ] = useState('');
  const [lit, setLit] = useState(''); // the row a search led to, shown lit for a moment
  const [mounted, setMounted] = useState(p.open);
  const v = useRef(new Animated.Value(0)).current;
  const page = useRef(new Animated.Value(1)).current;
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const where = useRef<Record<string, number>>({}); // where each row is on its page
  // what the small homes show is taken once, when settings open. the live values are a new object on every tick of the
  // launcher, and each one made every small home draw all its widgets again
  const snap = useRef(p.d);
  const wasOpen = useRef(false);
  if (p.open && !wasOpen.current) {
    snap.current = p.d;
  }
  wasOpen.current = p.open;

  useEffect(() => {
    if (p.open) {
      setMounted(true);
      setCat(p.start);
      setQ('');
    }
    Animated.timing(v, { toValue: p.open ? 1 : 0, duration: 300, easing: Easing.bezier(0.2, 0.9, 0.2, 1), useNativeDriver: true }).start(({ finished }) => finished && !p.open && setMounted(false));
  }, [p.open, p.start, v]);
  // a new part comes in with a short rise
  useEffect(() => {
    page.setValue(0);
    Animated.timing(page, { toValue: 1, duration: 200, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [cat, page]);

  // ---------- every setting, once ----------
  const ip = (patch: Partial<IconStyle>) => save({ ip: { ...st.ip, ...patch } });
  const pill = (patch: Partial<Persisted['pill']>) => save({ pill: { ...st.pill, ...patch } });
  const hue = (x: number) => hsl(x, 62, t.dark ? 52 : 46);
  const dots = st.icons === 'dots';
  const fixed = st.scheme === 'fixed' || !p.wallColours;
  const rows: Row[] = useMemo(
    () => [
      // home screen
      { id: 'clock', cat: 'home', sec: 'clock', icon: 'alarm', title: 'style of the clock', help: 'hold the clock on the home screen to move, resize or remove it.', kind: 'choice', value: st.clock, opts: CLOCKS.map(c => [c, c === 'flap' ? 'flip' : c] as Opt), set: x => save({ clock: x as Clock }) },
      { id: 'line', cat: 'home', sec: 'clock', icon: 'edit', title: 'under the clock', kind: 'choice', value: st.line, opts: [['date', 'the date'], ['own', 'your own words']], set: x => save({ line: x as 'date' | 'own' }) },
      { id: 'words', cat: 'home', sec: 'clock', icon: 'edit', title: 'your own words', kind: 'text', hide: st.line !== 'own', value: st.words, hint: 'a line of your own', set: x => save({ words: x.slice(0, 80) }) },
      { id: 'cols', cat: 'home', sec: 'apps', icon: 'grid', title: 'apps in a row', help: 'three in a row are larger tiles.', kind: 'choice', value: String(st.cols), opts: [['4', '4'], ['3', '3']], set: x => save({ cols: x === '3' ? 3 : 4 }) },
      { id: 'layouts', cat: 'home', sec: 'ready-made layouts', icon: 'grid', title: 'ready-made layouts', help: 'a starting point, drawn with what your widgets show now. tap one to use it, then change anything on the home screen.', kind: 'layouts', value: p.layout, set: p.onLayout },
      { id: 'edit', cat: 'home', sec: 'arrange it yourself', icon: 'move', title: 'rearrange the home screen', help: 'move, resize, add and remove by hand.', kind: 'action', go: p.onEdit },
      // look
      { id: 'dark', cat: 'look', sec: 'colours', icon: 'moon', title: 'dark or light', kind: 'choice', value: st.dark ? 'dark' : 'light', opts: [['dark', 'dark'], ['light', 'light']], set: x => save({ dark: x === 'dark' }) },
      { id: 'scheme', cat: 'look', sec: 'colours', icon: 'palette', title: 'where the colours come from', help: 'the wallpaper, a calmer tone of it, or one colour you choose.', hide: !p.wallColours, kind: 'choice', value: st.scheme, opts: [['wall', 'picture', p.wallColours?.wall], ['quiet', 'muted', p.wallColours?.quiet], ['fixed', 'mine', st.acc]], set: x => save({ scheme: x as Scheme }) },
      { id: 'dotIcons', cat: 'look', sec: 'dots', icon: 'grid', title: 'small icons in dots', help: 'the launcher\'s own icons, in widgets, keys and here, as lines of dots.', kind: 'switch', on: st.dotIcons, set: v => save({ dotIcons: v }) },
      { id: 'dotText', cat: 'look', sec: 'dots', icon: 'edit', title: 'text in dots', help: 'every word in the launcher\'s own dot letters, all capitals. small words are harder to read.', kind: 'switch', on: st.dotText, set: v => save({ dotText: v }) },
      { id: 'acc', cat: 'look', sec: 'colours', icon: 'palette', title: 'the one colour', hide: !fixed, kind: 'swatch', value: st.acc, colours: [INK, ...ACCENTS], set: x => save({ acc: x }) },
      // off also makes the phone's own home wallpaper plain, by itself (the owner's call: no second switch). the colour of
      // the picture that was there is kept in `plain`, and the tones are still made from it
      {
        id: 'wall', cat: 'look', sec: 'wallpaper', icon: 'picture', title: 'show the wallpaper',
        help: 'off: a plain background, and your home wallpaper is replaced by that colour so no picture flashes on the way home. the picture is not kept; choose one again below.',
        kind: 'switch', on: st.wall,
        set: x => (save({ wall: x, plain: x ? '' : p.wallSeed ?? '' }), x && Sys.forgetPlainWallpaper?.()),
      },
      { id: 'wallpick', cat: 'look', sec: 'wallpaper', icon: 'picture', title: 'change the wallpaper', kind: 'action', go: p.onWallpaper },
      // icons
      { id: 'icons', cat: 'icons', sec: 'style', icon: 'grid', title: 'kind of icon', help: 'dotted: each app\'s icon as a line of dots. dot tiles: a few drawings on a tile of dots, heavier to draw.', kind: 'choice', value: st.icons, opts: [['line', 'dotted'], ['plain', 'one colour'], ['dots', 'dot tiles']], set: x => save({ icons: x as 'dots' | 'plain' | 'line' }) },
      { id: 'pack', cat: 'icons', sec: 'style', icon: 'grid', title: 'icon pack', help: 'an installed icon pack, for one-colour icons.', hide: dots || !packs.length, kind: 'choice', value: st.pack, opts: [['', 'the phone\'s own'], ...packs.map(k => [k.pkg, k.name.toLowerCase()] as Opt)], set: x => save({ pack: x }) },
      { id: 'shape', cat: 'icons', sec: 'shape and colour', icon: 'size', title: 'shape', kind: 'choice', value: st.ip.shape, opts: SHAPES.map(k => [k, k] as Opt), set: x => ip({ shape: x as IconStyle['shape'] }) },
      { id: 'tone', cat: 'icons', sec: 'shape and colour', icon: 'palette', title: 'colour', kind: 'choice', value: st.ip.tone, opts: [['ink', 'one tone'], ['app', 'each app\'s own'], ['accent', 'the accent'], ['custom', 'your own']], set: x => ip({ tone: x as IconStyle['tone'] }) },
      { id: 'hue', cat: 'icons', sec: 'shape and colour', icon: 'palette', title: 'your own colour', hide: st.ip.tone !== 'custom', kind: 'swatch', value: hue(st.ip.hue), colours: HUES.map(hue), set: x => ip({ hue: HUES[HUES.map(hue).indexOf(x)] ?? st.ip.hue }) },
      { id: 'fill', cat: 'icons', sec: 'shape and colour', icon: 'grid', title: dots ? 'tile' : 'background', kind: 'choice', value: st.ip.fill, opts: [['solid', 'solid'], ['dim', 'tinted'], ['none', 'none']], set: x => ip({ fill: x as IconStyle['fill'] }) },
      { id: 'dotsize', cat: 'icons', sec: 'dot icons', icon: 'grid', title: 'dot size', hide: !dots, kind: 'choice', value: String(st.ip.dots), opts: [['0', 'small'], ['1', 'medium'], ['2', 'large']], set: x => ip({ dots: Number(x) as IconStyle['dots'] }) },
      { id: 'glow', cat: 'icons', sec: 'dot icons', icon: 'bolt', title: 'glow', hide: !dots, kind: 'choice', value: String(st.ip.glow), opts: [['0', 'off'], ['1', 'soft'], ['2', 'strong']], set: x => ip({ glow: Number(x) as IconStyle['glow'] }) },
      { id: 'ghost', cat: 'icons', sec: 'dot icons', icon: 'grid', title: 'faint dots behind', hide: !dots, kind: 'switch', on: st.ip.ghost, set: x => ip({ ghost: x }) },
      // app list
      { id: 'view', cat: 'list', sec: 'layout', icon: 'grid', title: 'apps are shown as', hide: true, kind: 'choice', value: st.view, opts: [['list', 'a list'], ['text', 'names only'], ['grid', 'a grid'], ['icons', 'icons only'], ['dial', 'a dial and a knob']], set: x => save({ view: x as Persisted['view'] }) },
      { id: 'listText', cat: 'list', sec: 'size', icon: 'edit', title: 'size of the names', help: 'a larger name leaves room for fewer letters; a name too long for its line is drawn finer.', kind: 'choice', value: st.listText, opts: [['s', 'small'], ['m', 'medium'], ['l', 'large']], set: x => save({ listText: x as 's' | 'm' | 'l' }) },
      { id: 'listIcon', cat: 'list', sec: 'size', icon: 'grid', title: 'size of the icons', kind: 'choice', value: st.listIcon, opts: [['s', 'small'], ['m', 'medium'], ['l', 'large']], set: x => save({ listIcon: x as 's' | 'm' | 'l' }) },
      { id: 'rail', cat: 'list', sec: 'layout', icon: 'arrow', title: 'alphabet at the edge', help: 'slide a finger along it to jump to a letter.', kind: 'choice', value: st.rail, opts: [['dots', 'dots'], ['scale', 'letters'], ['keys', 'letter keys']], set: x => save({ rail: x as Rail }) },
      { id: 'people', cat: 'list', sec: 'search', icon: 'person', title: 'people in search', help: 'type a name to call. needs your contacts.', kind: 'switch', on: st.people, set: p.onPeople },
      // dock
      ...PILL_SHOW.map((k): Row => ({ id: 'show-' + k, cat: 'dock', sec: 'show in the dock', icon: DOCK[k][1], title: DOCK[k][0], kind: 'switch', on: st.pill.show[k], set: x => pill({ show: { ...st.pill.show, [k]: x } }) })),
      { id: 'msgstyle', cat: 'dock', sec: 'how it shows', icon: 'reply', title: 'a new message', help: 'words: who wrote. scroll: the text runs past. wide: the display opens for a moment.', kind: 'choice', value: st.pill.msg, opts: MSG_STYLES.map(m => [m, m] as Opt), set: x => pill({ msg: x as MsgStyle }) },
      { id: 'split', cat: 'dock', sec: 'how it shows', icon: 'grid', title: 'two things at once', help: 'the second one gets a small round display beside it.', kind: 'switch', on: st.pill.split, set: x => pill({ split: x }) },
      { id: 'ring', cat: 'dock', sec: 'how it shows', icon: 'bolt', title: 'animation when something finishes', kind: 'switch', on: st.pill.ring, set: x => pill({ ring: x }) },
      // what the display is when nothing is live, in two groups whose names say the whole rule: the two that come at
      // their own time, then the ones that take turns. no other switch
      ...[...TIMED, ...REST.filter(n => !TIMED.includes(n))].map((k): Row => ({
        id: 'rest-' + k,
        cat: 'dock',
        sec: k === 'next' ? 'shows by itself in the three hours before an alarm' : k === 'night' ? 'shows by itself late at night' : 'when nothing is going on: the ones you switch on take turns',
        icon: REST_ICON[k],
        title: REST_WORDS[k][0],
        help: REST_WORDS[k][1],
        peek: <RestPeek name={k} />,
        kind: 'switch',
        on: st.pill.rest.includes(k),
        set: x => {
          pill({ rest: REST.filter(n => (n === k ? x : st.pill.rest.includes(n))) });
          if (k === 'used' && x) {
            // android gives the hours used only after the owner allows it on its own page
            Sys.screenTime?.().then(v => typeof v === 'number' && v < 0 && Sys.openUsageAccess?.());
          }
        },
      })),
      // access
      { id: 'msg', cat: 'access', sec: 'what the launcher may read', icon: 'reply', title: 'messages and music', help: st.msg && !p.msgAllowed ? 'switched on here, but android has not given notification access yet. tap to open it. if the switch there is grey: android settings, apps, dotflo, the three dots, "allow restricted settings".' : 'notification access: the newest message, and what is playing.', kind: 'switch', on: st.msg, set: p.onMsg },
      { id: 'people2', cat: 'access', sec: 'what the launcher may read', icon: 'person', title: 'contacts', help: 'for people in search and the contact keys.', kind: 'switch', on: st.people, set: p.onPeople },
      { id: 'cal', cat: 'access', sec: 'what the launcher may read', icon: 'cal', title: 'calendar', help: 'read only: the names and times of your events.', kind: 'switch', on: st.cal, set: p.onCal },
      { id: 'loc', cat: 'access', sec: 'what the launcher may read', icon: 'pin', title: 'location', help: 'approximate, for the weather only.', kind: 'switch', on: st.loc, set: p.onLoc },
      // the two that are switched on in android's own settings: here too, so that everything the launcher may use is
      // in this one list (they were asked for elsewhere, each at its own odd moment)
      { id: 'used', cat: 'access', sec: 'switched on in android\'s settings', icon: 'timer', title: MORE.used[0], help: `${MORE.used[1]}. android calls it ${MORE.used[2]}.`, kind: 'action', go: () => Sys.openUsageAccess?.() },
      { id: 'lock', cat: 'access', sec: 'switched on in android\'s settings', icon: 'shield', title: MORE.lock[0], help: `${MORE.lock[1]}. android calls it ${MORE.lock[2]}; the launcher uses it for nothing else.`, kind: 'action', go: () => Sys.openAccessibilitySettings?.() },
      { id: 'setup', cat: 'access', sec: 'start again', icon: 'open', title: 'run the first setup again', kind: 'action', go: p.onSetup },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [st, packs, p.layout, p.wallColours, p.msgAllowed, t.dark],
  );
  const shown = rows.filter(r => !r.hide);

  // ---------- search: rows by their words, as you type ----------
  const term = q.trim().toLowerCase();
  const found = term ? shown.filter(r => `${r.title} ${r.help ?? ''} ${r.sec} ${CATS.find(c => c.k === r.cat)!.name}`.toLowerCase().includes(term)) : [];
  const jump = (r: Row) => {
    setQ('');
    setCat(r.cat);
    setLit(r.id);
    setTimeout(() => scroll.current?.scrollTo({ y: Math.max(0, (where.current[r.id] ?? 0) - 90 * s), animated: true }), 260);
    setTimeout(() => setLit(''), 1600);
  };

  if (!mounted) {
    return null;
  }

  // ---------- the controls ----------
  const sw = (on: boolean) => (
    <View style={{ width: 48 * s, height: 28 * s, borderRadius: 14 * s, backgroundColor: on ? t.acc : t.bg, justifyContent: 'center' }}>
      <View style={{ width: 20 * s, height: 20 * s, borderRadius: 10 * s, marginLeft: (on ? 24 : 4) * s, backgroundColor: on ? t.on : t.lab }} />
    </View>
  );
  // every choice is the same control in the same place: a bar under the name, from the name's left edge to the row's
  // right edge. up to three choices stand side by side in equal parts. more than three stand one under the other, one
  // to a line, with a tick on the chosen one: never two to a line with one left over. the chosen part is in the ink colour
  const chips = (r: Extract<Row, { kind: 'choice' }>) => {
    const across = r.opts.length <= 3;
    return (
      <View accessibilityRole="radiogroup" accessibilityLabel={r.title} style={{ borderRadius: 16 * s, backgroundColor: t.bg, padding: 3 * s, gap: 3 * s, flexDirection: across ? 'row' : 'column' }}>
        {r.opts.map(([k, name, dot]) => {
          const on = k === r.value;
          return (
            <Pressable key={k} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => r.set(k)} style={{ flex: across ? 1 : undefined, height: 38 * s, borderRadius: 13 * s, flexDirection: 'row', alignItems: 'center', justifyContent: across ? 'center' : 'flex-start', gap: 8 * s, paddingHorizontal: (across ? 6 : 14) * s, backgroundColor: on ? t.ink : 'transparent' }}>
              {dot ? <View style={{ width: 9 * s, height: 9 * s, borderRadius: 5 * s, backgroundColor: dot, borderWidth: on ? 1 : 0, borderColor: t.bg }} /> : null}
              <Text numberOfLines={1} style={{ flex: across ? undefined : 1, flexShrink: 1, fontFamily: SANS, fontSize: (across && r.opts.length === 3 ? 13 : 14) * s, fontWeight: on ? '700' : '400', color: on ? t.bg : t.ink }}>
                {name}
              </Text>
              {!across && on ? <Ic name="check" size={15 * s} w={2.2} color={t.bg} /> : null}
            </Pressable>
          );
        })}
      </View>
    );
  };
  const label = (r: Row) => (
    <View style={{ flex: 1, minWidth: 0 }}>
      <Text style={{ fontFamily: SANS, fontSize: 16 * s, color: t.ink, includeFontPadding: false }}>{r.title}</Text>
      {r.help ? <Text style={{ fontFamily: SANS, fontSize: 12.5 * s, lineHeight: 17 * s, color: t.lab, marginTop: 3 * s }}>{r.help}</Text> : null}
      {r.peek ?? null}
    </View>
  );
  // one row. its corners say where it stands in its group: big outside, small between rows, a pill when alone
  const draw = (r: Row, i: number, n: number) => {
    const big = (n === 1 ? 28 : 20) * s;
    const small = 8 * s;
    const box = {
      minHeight: 64 * s,
      paddingHorizontal: 16 * s,
      paddingVertical: 14 * s,
      backgroundColor: lit === r.id ? t.key : t.sf,
      borderTopLeftRadius: i === 0 ? big : small,
      borderTopRightRadius: i === 0 ? big : small,
      borderBottomLeftRadius: i === n - 1 ? big : small,
      borderBottomRightRadius: i === n - 1 ? big : small,
    };
    const head = (right?: React.ReactNode) => (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 * s }}>
        <Ic name={r.icon} size={22 * s} w={1.6} color={t.lab} />
        {label(r)}
        {right}
      </View>
    );
    const at = (e: { nativeEvent: { layout: { y: number } } }) => (where.current[r.id] = e.nativeEvent.layout.y);
    if (r.kind === 'switch') {
      return (
        <Pressable key={r.id} onLayout={at} accessibilityRole="switch" accessibilityLabel={r.title} accessibilityState={{ checked: r.on }} onPress={() => r.set(!r.on)} style={[box, { justifyContent: 'center' }]}>
          {head(sw(r.on))}
        </Pressable>
      );
    }
    if (r.kind === 'action') {
      return (
        <Pressable key={r.id} onLayout={at} accessibilityRole="button" accessibilityLabel={r.title} onPress={r.go} style={({ pressed }) => [box, { justifyContent: 'center' }, pressed && { backgroundColor: t.key }]}>
          {head(<Ic name="chev" size={18 * s} w={1.8} color={t.lab} />)}
        </Pressable>
      );
    }
    if (r.kind === 'layouts') {
      // not a row like the others: a strip of small real homes, edge to edge. each one is the layout drawn with the
      // widgets as they are right now, so the choice is made by looking, not by a name
      const all = (p.own || r.value === 'own' ? [...SETNAMES, 'own'] : SETNAMES) as (SetName | 'own')[];
      return (
        <View key={r.id} onLayout={at} style={{ marginHorizontal: -16 * s }}>
          <Text style={{ fontFamily: SANS, fontSize: 12.5 * s, lineHeight: 17 * s, color: t.lab, paddingHorizontal: 24 * s, marginBottom: 12 * s }}>{r.help}</Text>
          <Strip all={all} value={r.value as SetName | 'own'} own={p.own} d={snap.current} set={r.set} />
        </View>
      );
    }
    return (
      <View key={r.id} onLayout={at} style={[box, { gap: 12 * s, justifyContent: 'center' }]}>
        {head()}
        {r.kind === 'choice' ? <View style={{ paddingLeft: 38 * s }}>{chips(r)}</View> : null}
        {r.kind === 'swatch' ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 * s, paddingLeft: 38 * s }}>
            {r.colours.map(c => (
              // the chosen one changes shape as well as getting a ring
              <Pressable key={c} accessibilityRole="radio" accessibilityLabel={`colour ${c}`} accessibilityState={{ selected: c === r.value }} hitSlop={4} onPress={() => r.set(c)} style={{ width: 34 * s, height: 34 * s, borderRadius: (c === r.value ? 11 : 17) * s, backgroundColor: c === INK ? t.ink : c, borderWidth: c === r.value ? 2 : 0, borderColor: c === INK ? t.lab : t.ink }} />
            ))}
          </View>
        ) : null}
        {r.kind === 'text' ? (
          <TextInput value={r.value} onChangeText={r.set} placeholder={r.hint} placeholderTextColor={t.mut} maxLength={80} accessibilityLabel={r.title} selectionColor={t.acc} style={{ fontFamily: SANS, fontSize: 15 * s, color: t.ink, backgroundColor: t.bg, borderRadius: 24 * s, height: 48 * s, paddingHorizontal: 18 * s, marginLeft: 38 * s }} />
        ) : null}
      </View>
    );
  };
  const group = (list: Row[]) => <View style={{ gap: 2 * s }}>{list.map((r, i) => draw(r, i, list.length))}</View>;

  const here = cat ? CATS.find(c => c.k === cat)! : null;
  const mine = cat ? shown.filter(r => r.cat === cat) : [];
  const secs = [...new Set(mine.map(r => r.sec))];
  const round = { width: 48 * s, height: 48 * s, borderRadius: 24 * s, backgroundColor: t.sf, alignItems: 'center' as const, justifyContent: 'center' as const };

  return (
    <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 8, backgroundColor: t.bg, paddingTop: top + 10 * s, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [h * 0.12, 0] }) }] }}>
      {/* the top: back or nothing, the search, close. the same on every page */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 * s, paddingHorizontal: 16 * s, height: 56 * s }}>
        {cat && !term ? (
          <Pressable accessibilityRole="button" accessibilityLabel="back to all settings" onPress={() => setCat(null)} style={round}>
            <Ic name="back" size={20 * s} w={1.8} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1, height: 52 * s, borderRadius: 26 * s, backgroundColor: t.sf, flexDirection: 'row', alignItems: 'center', gap: 10 * s, paddingHorizontal: 18 * s }}>
          <Ic name="search" size={19 * s} color={t.lab} />
          <TextInput value={q} onChangeText={setQ} placeholder="search settings" placeholderTextColor={t.mut} accessibilityLabel="search settings" autoCapitalize="none" autoCorrect={false} selectionColor={t.acc} style={{ flex: 1, minWidth: 0, fontFamily: SANS, fontSize: 16 * s, color: t.ink, padding: 0 }} />
          {q ? (
            <Pressable accessibilityRole="button" accessibilityLabel="clear" hitSlop={12} onPress={() => setQ('')}>
              <Ic name="close" size={16 * s} color={t.lab} />
            </Pressable>
          ) : null}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="close settings" onPress={p.onClose} style={round}>
          <Ic name="close" size={20 * s} w={1.8} />
        </Pressable>
      </View>

      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 * s, paddingTop: 18 * s, paddingBottom: Math.max(bottom, p.kb) + 40 * s }}>
        <Animated.View style={{ opacity: page, transform: [{ translateY: page.interpolate({ inputRange: [0, 1], outputRange: [20 * s, 0] }) }] }}>
          {term ? (
            // what was typed: the settings that have those words, each with where it lives
            found.length ? (
              <View style={{ gap: 2 * s }}>
                {found.map((r, i) => {
                  const n = found.length;
                  const big = (n === 1 ? 28 : 20) * s;
                  return (
                    <Pressable key={r.id} accessibilityRole="button" accessibilityLabel={r.title} onPress={() => jump(r)} style={({ pressed }) => ({ minHeight: 64 * s, paddingHorizontal: 16 * s, flexDirection: 'row', alignItems: 'center', gap: 16 * s, backgroundColor: pressed ? t.key : t.sf, borderTopLeftRadius: i ? 8 * s : big, borderTopRightRadius: i ? 8 * s : big, borderBottomLeftRadius: i === n - 1 ? big : 8 * s, borderBottomRightRadius: i === n - 1 ? big : 8 * s })}>
                      <Ic name={r.icon} size={22 * s} w={1.6} color={t.lab} />
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: SANS, fontSize: 16 * s, color: t.ink }}>{r.title}</Text>
                        <Text style={{ fontFamily: SANS, fontSize: 12.5 * s, color: t.lab, marginTop: 2 * s }}>{`${CATS.find(c => c.k === r.cat)!.name} · ${r.sec}`}</Text>
                      </View>
                      <Ic name="chev" size={18 * s} w={1.8} color={t.lab} />
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <Text style={{ fontFamily: SANS, fontSize: 15 * s, color: t.lab, textAlign: 'center', marginTop: 40 * s }}>no setting has those words</Text>
            )
          ) : here ? (
            // one part: its title, a line of help, then its settings in groups
            <View>
              <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 28 * s, letterSpacing: -0.8, color: t.ink, paddingHorizontal: 8 * s }}>{here.name}</Text>
              <Text style={{ fontFamily: SANS, fontSize: 14 * s, lineHeight: 19 * s, color: t.lab, marginTop: 4 * s, paddingHorizontal: 8 * s }}>{here.help}</Text>
              {secs.map(sec => (
                <View key={sec} style={{ marginTop: 24 * s }}>
                  <Text style={{ fontFamily: SANS, fontSize: 12 * s, letterSpacing: 1.1, color: t.lab, paddingHorizontal: 8 * s, marginBottom: 10 * s }}>{sec}</Text>
                  {group(mine.filter(r => r.sec === sec))}
                </View>
              ))}
            </View>
          ) : (
            // the first page: the parts
            <View>
              <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 28 * s, letterSpacing: -0.8, color: t.ink, paddingHorizontal: 8 * s }}>settings</Text>
              <Text style={{ fontFamily: SANS, fontSize: 14 * s, color: t.lab, marginTop: 4 * s, marginBottom: 20 * s, paddingHorizontal: 8 * s }}>everything about the launcher, in one place.</Text>
              <View style={{ gap: 2 * s }}>
                {CATS.map((c, i) => (
                  <Pressable key={c.k} accessibilityRole="button" accessibilityLabel={c.name} onPress={() => setCat(c.k)} style={({ pressed }) => ({ minHeight: 72 * s, paddingHorizontal: 16 * s, flexDirection: 'row', alignItems: 'center', gap: 16 * s, backgroundColor: pressed ? t.key : t.sf, borderTopLeftRadius: (i ? 8 : 20) * s, borderTopRightRadius: (i ? 8 : 20) * s, borderBottomLeftRadius: (i === CATS.length - 1 ? 20 : 8) * s, borderBottomRightRadius: (i === CATS.length - 1 ? 20 : 8) * s })}>
                    <View style={{ width: 40 * s, height: 40 * s, borderRadius: 20 * s, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center' }}>
                      <Ic name={c.icon} size={20 * s} w={1.6} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: SANS, fontSize: 17 * s, color: t.ink }}>{c.name}</Text>
                      {/* something switched on here that android has not given: said on the first page, so it is seen without looking for it */}
                      <Text style={{ fontFamily: SANS, fontSize: 12.5 * s, color: c.k === 'access' && st.msg && !p.msgAllowed ? t.acc : t.lab, marginTop: 2 * s }}>{c.k === 'access' && st.msg && !p.msgAllowed ? 'messages: android has not given it yet' : c.about}</Text>
                    </View>
                    <Ic name="chev" size={18 * s} w={1.8} color={t.lab} />
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </Animated.View>
  );
}
