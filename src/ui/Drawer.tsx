import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, FlatList, PanResponder, Pressable, Text, TextInput, View, type GestureResponderEvent } from 'react-native';
import { AppButton, Head, Ic, useLayout, useTheme } from './kit';
import { SANS } from '../lib/theme';
import { allApps, mostUsed, nameOf, search, type AppInfo, type Hit } from '../lib/search';
import { Sys, askContacts } from '../lib/native';
import { okName, useStore } from '../lib/store';
import { clr } from '../lib/timer';
import { Pop } from './Pop';

type Cell = { key: string; label: string; app?: AppInfo; glyph?: string; top?: boolean; dim?: boolean; badge?: boolean; hit?: Hit; onPress: (e: GestureResponderEvent) => void; onLong?: () => void };
type Item = { t: 'sec'; text: string } | { t: 'cells'; cells: Cell[]; all?: boolean } | { t: 'btn'; text: string; onPress: () => void };

export type DrawerProps = {
  onLook: () => void;
  open: boolean;
  typing: boolean;
  pick: boolean;
  rename: AppInfo | null;
  apps: AppInfo[];
  hidden: string[];
  names: Record<string, string>;
  use: Record<string, number>;
  people: boolean;
  kb: number;
  unreadPkg: (a: AppInfo) => boolean;
  onClose: () => void;
  onOpenApp: (a: AppInfo, e: GestureResponderEvent) => void;
  onPick: (a: AppInfo) => void;
  onRenameDone: (a: AppInfo, name: string | null) => void;
  onRenameStart: (a: AppInfo) => void;
  onHide: (a: AppInfo) => void;
  onAddHome: (a: AppInfo) => void;
  onUnhide: (pkg: string) => void;
  onSum: (detail: string, value: string) => void;
  onCall: (number: string) => void;
};

const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

function DrawerView(p: DrawerProps) {
  const t = useTheme();
  const { s, h, top, bottom, dy } = useLayout();
  const view = useStore(st => st.view);
  const per = view === 'icons' ? 5 : view === 'grid' ? 4 : 1;
  const ROW = (view === 'grid' ? 104 : view === 'icons' ? 84 : view === 'list' ? 62 : 48) * s;
  const [q, setQ] = useState('');
  const [showHid, setShowHid] = useState(false);
  const [menu, setMenu] = useState<AppInfo | null>(null);
  // the held app's own shortcuts (new chat, new tab), read when its card opens
  const [cuts, setCuts] = useState<{ id: string; label: string }[]>([]);
  useEffect(() => {
    let live = true;
    setCuts([]);
    if (menu) {
      Sys.getShortcuts(menu.packageName).then(r => live && setCuts((r ?? []).slice(0, 4)), () => {});
    }
    return () => {
      live = false;
    };
  }, [menu]);
  const [warn, setWarn] = useState('');
  const [contacts, setContacts] = useState<{ name: string; number: string }[]>([]);
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const list = useRef<FlatList<Item>>(null);
  const scrollY = useRef(0);
  const slide = useRef(new Animated.Value(0)).current;
  const auto = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const hid = useMemo(() => new Set(p.hidden), [p.hidden]);
  const ctx = useMemo(() => ({ apps: p.apps, hidden: hid, names: p.names, use: p.use }), [p.apps, hid, p.names, p.use]);
  const query = p.rename ? '' : q;
  const hits = useMemo(() => (p.rename ? [] : search(query, ctx, contacts)), [p.rename, query, ctx, contacts]);

  useEffect(() => {
    Animated.timing(slide, { toValue: p.open ? 1 : 0, duration: 380, easing: Easing.bezier(0.2, 0.9, 0.2, 1), useNativeDriver: true }).start();
    if (p.open && p.typing) {
      setTimeout(() => input.current?.focus(), 120);
    }
    if (!p.open) {
      input.current?.blur();
      setQ('');
      setShowHid(false);
      setMenu(null);
      setWarn('');
      clr(auto.current);
    }
  }, [p.open, p.typing, slide]);

  useEffect(() => {
    if (p.rename) {
      setQ('');
      setTimeout(() => input.current?.focus(), 120);
    }
  }, [p.rename]);

  // people, only once the user has allowed contacts
  useEffect(() => {
    let live = true;
    if (!p.people || query.trim().length < 1) {
      setContacts([]);
      return;
    }
    Sys.searchContacts(query.trim()).then(r => live && setContacts(r ?? []));
    return () => {
      live = false;
    };
  }, [p.people, query]);

  // one match left after two letters: open it by itself
  useEffect(() => {
    clr(auto.current);
    const only = hits.length === 1 && hits[0].kind === 'app' ? hits[0] : null;
    if (p.open && !p.pick && !p.rename && query.trim().length > 1 && only && only.kind === 'app') {
      auto.current = setTimeout(() => p.onOpenApp(only.app, undefined as unknown as GestureResponderEvent), 450);
    }
    return () => clr(auto.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hits, p.open, p.pick, p.rename, query]);

  // handlers read the newest props when they run, so the rows are rebuilt only when what they show changes
  const cur = useRef(p);
  cur.current = p;
  const cellOfApp = useCallback(
    (a: AppInfo, extra: Partial<Cell> = {}): Cell => ({
      key: a.packageName,
      label: nameOf(a, p.names),
      app: a,
      badge: p.unreadPkg(a),
      onPress: e => (cur.current.pick ? cur.current.onPick(a) : cur.current.onOpenApp(a, e)),
      onLong: () => !cur.current.pick && setMenu(a),
      ...extra,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [p.names, p.unreadPkg],
  );

  const items: Item[] = useMemo(() => {
    const out: Item[] = [];
    if (p.rename) {
      out.push({ t: 'cells', cells: [cellOfApp(p.rename, { onPress: () => {}, onLong: undefined })] });
      return out;
    }
    if (query.trim()) {
      const cells = hits.map((x, i): Cell => {
        if (x.kind === 'app') {
          return cellOfApp(x.app, { top: i === 0 });
        }
        if (x.kind === 'sum') {
          return { key: 'sum', label: x.label, glyph: '=', top: i === 0, onPress: () => cur.current.onSum(x.detail, x.label.slice(2)) };
        }
        return { key: 'p' + x.number, label: x.label, glyph: x.label[0], top: i === 0, onPress: () => cur.current.onCall(x.number) };
      });
      return chunk(cells, per).map(c => ({ t: 'cells', cells: c }) as Item);
    }
    const top4 = mostUsed(ctx);
    const rest = allApps(ctx);
    if (top4.length) {
      out.push({ t: 'sec', text: 'most used' });
      chunk(top4.map(a => cellOfApp(a, { key: 'u' + a.packageName })), per).forEach(c => out.push({ t: 'cells', cells: c }));
    }
    out.push({ t: 'sec', text: 'all' });
    chunk(rest.map(a => cellOfApp(a)), per).forEach(c => out.push({ t: 'cells', cells: c, all: true }));
    if (hid.size) {
      out.push({ t: 'btn', text: showHid ? 'hide them again' : 'hidden · ' + hid.size, onPress: () => setShowHid(v => !v) });
      if (showHid) {
        const hv = p.apps.filter(a => hid.has(a.packageName)).map((a): Cell => ({ key: 'h' + a.packageName, label: nameOf(a, p.names), app: a, dim: true, onPress: () => cur.current.onUnhide(a.packageName) }));
        chunk(hv, per).forEach(c => out.push({ t: 'cells', cells: c }));
      }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.rename, p.apps, p.names, query, hits, ctx, hid, showHid, cellOfApp, per]);

  const letters = useMemo(() => {
    if (query.trim() || p.rename) {
      return [] as { l: string; row: number }[];
    }
    const seen = new Map<string, number>();
    items.forEach((it, i) => {
      if (it.t === 'cells' && it.all) {
        it.cells.forEach(c => {
          const l = c.label[0]?.toUpperCase() ?? '#';
          if (!seen.has(l)) {
            seen.set(l, i);
          }
        });
      }
    });
    return [...seen].map(([l, row]) => ({ l, row }));
  }, [items, query, p.rename]);

  // a heading is a short row, the rest are one height. where each row starts, for jumping and for the list's own maths
  const SEC = 40 * s;
  const offs = useMemo(() => {
    const o = [0];
    items.forEach(it => o.push(o[o.length - 1] + (it.t === 'sec' ? SEC : ROW)));
    return o;
  }, [items, SEC, ROW]);
  const [jump, setJump] = useState('');
  const rail = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: e => scrub(e.nativeEvent.locationY),
      onPanResponderMove: e => scrub(e.nativeEvent.locationY),
      onPanResponderRelease: () => setJump(''),
    }),
  ).current;
  const railState = useRef({ letters, offs, hh: 1 });
  railState.current = { letters, offs, hh: Math.max(1, h - dy - 150 * s - 104 * s) };
  function scrub(y: number) {
    const { letters: L, offs: O, hh } = railState.current;
    if (!L.length) {
      return;
    }
    const i = Math.max(0, Math.min(L.length - 1, Math.floor((y / hh) * L.length)));
    setJump(L[i].l);
    list.current?.scrollToOffset({ offset: Math.max(0, O[L[i].row] - 8), animated: false });
  }

  // pull down at the top of the list closes it
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => scrollRef.current <= 0 && g.dy > 14 && Math.abs(g.dy) > Math.abs(g.dx) * 1.5,
      onPanResponderRelease: (_, g) => g.dy > 80 && closeRef.current(),
    }),
  ).current;
  const scrollRef = scrollY;
  const closeRef = useRef(p.onClose);
  closeRef.current = p.onClose;

  const submit = () => {
    if (p.rename) {
      const v = q.trim().toLowerCase();
      if (v && !okName(v)) {
        setWarn('letters and numbers, up to 20');
        return;
      }
      p.onRenameDone(p.rename, v || null);
      setQ('');
      return;
    }
    const x = hits[0];
    if (!x) {
      return;
    }
    if (x.kind === 'app') {
      p.onOpenApp(x.app, undefined as unknown as GestureResponderEvent);
    } else if (x.kind === 'sum') {
      p.onSum(x.detail, x.label.slice(2));
    } else {
      p.onCall(x.number);
    }
  };

  const title = p.rename ? 'Rename' : p.pick ? 'Pick an app' : query.trim() ? 'Search' : 'All apps';
  const sub = warn || (p.rename ? q.trim() || 'type a new name' : query.trim() ? hits[0]?.label ?? 'nothing found' : p.pick ? 'for this spot' : `${allApps(ctx).length} installed`);
  // the keyboard's height is counted from above the gesture bar, the screen's from its very bottom
  const barBottom = p.kb > 0 ? p.kb + bottom + 8 * s : Math.max(30 * s, bottom + 14 * s);
  const cw = (360 * s - 36 * s) / per;
  const searching = !!query.trim() || !!p.rename;
  const showPeopleHint = p.open && !p.people && query.trim().length > 0 && !p.rename;

  const renderItem = useCallback(
    ({ item }: { item: Item }) => <ListRow item={item} draw={drawRow} view={view} theme={t} />,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ROW, SEC, cw, t, s, view],
  );
  const drawRow = (item: Item) => {
          if (item.t === 'sec') {
            return (
              <View style={{ height: SEC, justifyContent: 'flex-end', paddingHorizontal: 8 * s, paddingBottom: 14 * s }}>
                <Text style={{ fontFamily: SANS, fontSize: 11, color: t.lab, letterSpacing: 1.4 }}>{item.text}</Text>
              </View>
            );
          }
          if (item.t === 'btn') {
            return (
              <View style={{ height: ROW, alignItems: 'center', justifyContent: 'center' }}>
                <Pressable onPress={item.onPress} accessibilityRole="button" style={{ paddingVertical: 9, paddingHorizontal: 16, borderRadius: 18, borderWidth: 1, borderStyle: 'dotted', borderColor: t.mut }}>
                  <Text style={{ fontFamily: SANS, color: t.ink, fontSize: 13 }}>{item.text}</Text>
                </Pressable>
              </View>
            );
          }
          return (
            <View style={{ height: ROW, flexDirection: 'row', alignItems: view === 'grid' ? 'flex-start' : 'center' }}>
              {item.cells.map(c => {
                const icon = (
                  <AppButton app={c.app} size={view === 'list' ? 44 : view === 'icons' ? 56 : 60} label={c.label} invert={c.top} badge={c.badge} badgeRing={t.bg} onPress={c.onPress} onLongPress={c.onLong} delay={420}>
                    {c.glyph ? <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 24 * s, color: t.ink }}>{c.glyph}</Text> : undefined}
                  </AppButton>
                );
                const row = view === 'list' || view === 'text';
                return (
                  <Pressable
                    key={c.key}
                    onPress={c.onPress}
                    onLongPress={c.onLong}
                    delayLongPress={420}
                    accessibilityRole="button"
                    accessibilityLabel={c.label}
                    style={
                      row
                        ? { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 16 * s, paddingHorizontal: 8 * s, height: ROW, opacity: c.dim ? 0.45 : 1 }
                        : { width: cw, alignItems: 'center', gap: 7 * s, opacity: c.dim ? 0.45 : 1 }
                    }>
                    {view === 'text' ? (c.badge ? <View style={{ width: 8 * s, height: 8 * s, borderRadius: 4 * s, backgroundColor: t.acc }} /> : null) : icon}
                    {view === 'icons' ? null : (
                      <Text numberOfLines={1} style={
                          row
                            ? view === 'text'
                              ? { fontFamily: SANS, flex: 1, fontSize: 28, lineHeight: 34, color: t.ink, fontWeight: '300', letterSpacing: -0.6, includeFontPadding: false }
                              : { fontFamily: SANS, flex: 1, fontSize: 18, color: t.ink, fontWeight: '400', letterSpacing: 0.15, includeFontPadding: false }
                            : { fontFamily: SANS, fontSize: 12, color: t.lab, letterSpacing: 0.2, maxWidth: cw - 4, includeFontPadding: false }
                        }>
                        {c.label}
                      </Text>
                    )}
                  </Pressable>
                );
              })}
            </View>
          );
  };

  return (
    <Animated.View
      {...pan.panHandlers}
      pointerEvents={p.open ? 'auto' : 'none'}
      accessibilityElementsHidden={!p.open}
      importantForAccessibility={p.open ? 'auto' : 'no-hide-descendants'}
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        zIndex: 2,
        backgroundColor: t.bg,
        paddingTop: Math.max(dy + 58 * s, top + 20 * s),
        paddingHorizontal: 18 * s,
        transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [h + 120, 0] }) }],
      }}>
      <Head a={title} b={sub} style={{ minHeight: 70 * s, paddingHorizontal: 2 * s }} />
      {p.rename || p.pick ? null : (
        <Pressable
          onPress={p.onLook}
          accessibilityRole="button"
          accessibilityLabel="change how apps look"
          style={{ position: 'absolute', right: 18 * s, top: Math.max(dy + 62 * s, top + 24 * s), height: 36 * s, paddingHorizontal: 14 * s, borderRadius: 18 * s, borderWidth: 1, borderStyle: 'dotted', borderColor: t.mut, justifyContent: 'center' }}>
          <Text style={{ fontFamily: SANS, fontSize: 11, color: t.lab, letterSpacing: 1.2 }}>view</Text>
        </Pressable>
      )}
      <FlatList
        ref={list}
        data={items}
        keyExtractor={(it, i) => (it.t === 'cells' ? it.cells.map(c => c.key).join('|') : it.t + i)}
        getItemLayout={(_, i) => ({ length: (offs[i + 1] ?? 0) - (offs[i] ?? 0), offset: offs[i] ?? 0, index: i })}
        onScroll={e => (scrollY.current = e.nativeEvent.contentOffset.y)}
        scrollEventThrottle={32}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        // rows ahead of the scroll, so fast scrolling does not show empty space. with dot icons this was 3:
        // a row was hundreds of svg dots. one-colour icons are images, so a row is cheap
        initialNumToRender={12}
        maxToRenderPerBatch={8}
        updateCellsBatchingPeriod={30}
        windowSize={9}
        removeClippedSubviews
        contentContainerStyle={{ paddingTop: 6 * s, paddingBottom: (p.kb > 0 ? p.kb : 0) + 120 * s, flexGrow: 1, justifyContent: searching ? 'flex-end' : 'flex-start' }}
        renderItem={renderItem}
        ListFooterComponent={
          showPeopleHint ? (
            <Pressable
              onPress={async () => {
                if (await askContacts()) {
                  p.onClose();
                }
              }}
              style={{ alignSelf: 'center', marginTop: 8 }}>
              <Text style={{ fontFamily: SANS, fontSize: 11, color: t.lab }}>allow contacts to find people</Text>
            </Pressable>
          ) : undefined
        }
      />
      {letters.length > 0 && p.kb === 0 ? (
        <View
          {...rail.panHandlers}
          accessibilityLabel="jump to letter"
          style={{ position: 'absolute', right: 2, top: dy + 150 * s, bottom: 104 * s, width: 22 * s, justifyContent: 'space-between', alignItems: 'center' }}>
          {letters.map(l => (
            <Text key={l.l} pointerEvents="none" style={{ fontFamily: SANS, fontSize: 10, color: t.lab }}>
              {l.l}
            </Text>
          ))}
        </View>
      ) : null}
      {jump ? (
        <View pointerEvents="none" style={{ position: 'absolute', right: 40 * s, top: '40%', width: 64 * s, height: 64 * s, borderRadius: 32 * s, backgroundColor: t.ink, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: SANS, color: t.bg, fontWeight: '700', fontSize: 28 * s }}>{jump}</Text>
        </View>
      ) : null}
      {/* the list ends above the search bar: nothing shows through or under it */}
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: barBottom + 66 * s, backgroundColor: t.bg }} />
      <View pointerEvents="box-none" style={{ position: 'absolute', left: 18 * s, right: 18 * s, bottom: barBottom, flexDirection: 'row', gap: 10 * s }}>
        <View
          style={{
            flex: 1,
            height: 54 * s,
            borderRadius: 27 * s,
            backgroundColor: t.sf,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10 * s,
            paddingHorizontal: 20 * s,
          }}>
          <Ic name="search" size={22 * s} />
          <TextInput
            ref={input}
            value={q}
            onChangeText={v => {
              setQ(v);
              setWarn('');
            }}
            onSubmitEditing={submit}
            blurOnSubmit={false}
            placeholder={p.rename ? 'new name' : 'apps, people, maths'}
            placeholderTextColor={t.lab}
            accessibilityLabel="search apps"
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            returnKeyType={p.rename ? 'done' : 'go'}
            selectionColor={t.acc}
            style={{ fontFamily: SANS, flex: 1, minWidth: 0, fontSize: 17, color: t.ink, padding: 0 }}
          />
        </View>
        <AppButton size={54} label="close" flat onPress={p.onClose}>
          <Ic name="close" size={22 * s} />
        </AppButton>
      </View>
      {menu ? (
        <Pop
          bottom={barBottom + 70 * s}
          onClose={() => setMenu(null)}
          items={[
            ...cuts.map(x => ({ label: x.label.toLowerCase(), onPress: () => (Sys.startShortcut(menu.packageName, x.id), setMenu(null), p.onClose()) })),
            { label: 'add to home screen', onPress: () => (p.onAddHome(menu), setMenu(null)) },
            { label: 'rename', onPress: () => (p.onRenameStart(menu), setMenu(null)) },
            { label: 'hide', onPress: () => (p.onHide(menu), setMenu(null)) },
            { label: 'app info', onPress: () => (Sys.openAppInfo(menu.packageName), setMenu(null)) },
            ...(menu.system ? [] : [{ label: 'uninstall', onPress: () => (Sys.uninstall(menu.packageName), setMenu(null)) }]),
          ]}
        />
      ) : null}
    </Animated.View>
  );
}

/** one row of the list. it redraws only when its item or the look changes, not on every parent redraw */
const ListRow = React.memo(
  ({ item, draw }: { item: Item; draw: (item: Item) => React.ReactElement | null; view: string; theme: object }) => draw(item),
  (a, b) => a.item === b.item && a.view === b.view && a.theme === b.theme,
);

/**
 * The app list redraws only when something it shows changes. Before, every redraw of the home (the clock,
 * a timer tick, a notification) redrew the closed list too. Handlers are not compared: they either never
 * change or only use state setters, and the ones that read changing state go through props compared here.
 */
export const Drawer = React.memo(
  DrawerView,
  (a, b) =>
    a.open === b.open && a.typing === b.typing && a.pick === b.pick && a.rename === b.rename && a.apps === b.apps &&
    a.hidden === b.hidden && a.names === b.names && a.use === b.use && a.people === b.people && a.kb === b.kb &&
    a.unreadPkg === b.unreadPkg,
);
