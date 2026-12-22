import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SANS } from '../lib/theme';
import type { Task } from '../lib/faces';
import type { Msg } from '../lib/native';
import { Head, Ic, useLayout, useTheme } from './kit';

export function Sheet({ open, onClose, kb, children }: { open: boolean; onClose: () => void; kb: number; children: React.ReactNode }) {
  const t = useTheme();
  const { s, h, bottom } = useLayout();
  const v = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
    }
    Animated.timing(v, { toValue: open ? 1 : 0, duration: 360, easing: Easing.bezier(0.2, 0.9, 0.2, 1), useNativeDriver: true }).start(
      ({ finished }) => finished && !open && setMounted(false),
    );
  }, [open, v]);
  if (!mounted) {
    return null;
  }
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 6 }} pointerEvents={open ? 'auto' : 'none'}>
      <Pressable accessibilityLabel="close" style={{ flex: 1 }} onPress={onClose} />
      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: kb,
          backgroundColor: t.sf,
          borderTopLeftRadius: 34 * s,
          borderTopRightRadius: 34 * s,
          paddingTop: 26 * s,
          paddingHorizontal: 20 * s,
          paddingBottom: kb ? 16 * s : Math.max(30 * s, bottom + 14 * s),
          transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [h + 120, 0] }) }],
        }}>
        {children}
      </Animated.View>
    </View>
  );
}

function ReplyBar({ placeholder, onSend, max, icon, autoFocus }: { placeholder: string; onSend: (v: string) => void; max?: number; icon: 'up' | 'plus'; autoFocus?: boolean }) {
  const t = useTheme();
  const [v, setV] = useState('');
  const send = () => {
    const x = v.trim();
    if (x) {
      onSend(x);
      setV('');
    }
  };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: 54, borderRadius: 27, backgroundColor: t.bg, paddingLeft: 20, paddingRight: 6 }}>
      <TextInput
        value={v}
        onChangeText={setV}
        onSubmitEditing={send}
        blurOnSubmit={false}
        autoFocus={autoFocus}
        maxLength={max}
        placeholder={placeholder}
        placeholderTextColor={t.lab}
        accessibilityLabel={placeholder}
        selectionColor={t.acc}
        autoCorrect={false}
        style={{ fontFamily: SANS, flex: 1, minWidth: 0, fontSize: 17, color: t.ink, padding: 0 }}
      />
      <Pressable accessibilityRole="button" accessibilityLabel={icon === 'up' ? 'send' : 'add task'} onPress={send} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: t.sf, borderWidth: 1, borderColor: t.ink, alignItems: 'center', justifyContent: 'center' }}>
        <Ic name={icon} size={22} />
      </Pressable>
    </View>
  );
}

const Outline = ({ label, onPress }: { label: string; onPress: () => void }) => {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ flex: 1, height: 46, borderRadius: 23, borderWidth: 1, borderColor: t.mut, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: SANS, fontWeight: '700', fontSize: 14, color: t.ink }}>{label}</Text>
    </Pressable>
  );
};

export function MessageSheet({ msg, appName, onSend, onOpen, onDone }: { msg: Msg; appName: string; onSend: (t: string) => void; onOpen: () => void; onDone: () => void }) {
  const t = useTheme();
  return (
    <View>
      <Head a={msg.sender || 'Message'} b={`${appName} · ${msg.lines.length} new`} size={28} />
      <ScrollView style={{ maxHeight: 150, marginTop: 20, marginBottom: 18 }}>
        {msg.lines.map((l, i) => (
          <Text key={i} style={{ fontFamily: SANS, fontSize: 19, fontWeight: '700', letterSpacing: -0.3, lineHeight: 25, marginBottom: 6, color: t.ink }}>
            {l}
          </Text>
        ))}
      </ScrollView>
      {msg.canReply ? <ReplyBar placeholder="reply" onSend={onSend} icon="up" autoFocus /> : <Text style={{ fontFamily: SANS, color: t.lab, fontSize: 14 }}>this app does not allow replies from here</Text>}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
        <Outline label="open chat" onPress={onOpen} />
        <Outline label="mark as read" onPress={onDone} />
      </View>
    </View>
  );
}

export function TasksSheet({ tasks, onTick, onRemove, onAdd }: { tasks: Task[]; onTick: (i: number) => void; onRemove: (i: number) => void; onAdd: (t: string) => void }) {
  const t = useTheme();
  return (
    <View>
      <Head a="Tasks" b={`${tasks.filter(x => x[1]).length} of ${tasks.length} done`} size={28} />
      <View style={{ marginTop: 20, marginBottom: 14 }}>
        {tasks.map(([name, done], i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: 14 }}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              accessibilityLabel={`done: ${name}`}
              onPress={() => onTick(i)}
              style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: done ? t.ink : t.mut, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              {done ? <Ic name="check" size={16} /> : null}
            </Pressable>
            <Text numberOfLines={1} style={{ fontFamily: SANS, flex: 1, fontSize: 17, color: done ? t.mut : t.ink, textDecorationLine: done ? 'line-through' : 'none' }}>
              {name}
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel={`remove ${name}`} onPress={() => onRemove(i)} hitSlop={10}>
              <Ic name="close" size={20} color={t.lab} />
            </Pressable>
          </View>
        ))}
      </View>
      {tasks.length < 5 ? <ReplyBar placeholder="add a task" onSend={onAdd} max={40} icon="plus" /> : <Text style={{ fontFamily: SANS, color: t.lab, fontSize: 14 }}>five is all the display can show</Text>}
    </View>
  );
}
