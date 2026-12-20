import React, { useEffect, useState } from 'react';
import { AppState, FlatList, Pressable, Text, View } from 'react-native';
import { AppButton, Head, useLayout, useTheme } from './kit';
import { Sys } from '../lib/native';
import { nameOf, type AppInfo } from '../lib/search';

type Props = {
  apps: AppInfo[];
  access: boolean;
  onFinish: (picked: string[], wantsAccess: boolean) => void;
};

/** first run. the home-app and notification steps hand over to android's own screens */
export function Onboarding({ apps, access, onFinish }: Props) {
  const t = useTheme();
  const { s, top, bottom } = useLayout();
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [asked, setAsked] = useState(false);

  useEffect(() => {
    const sub = AppState.addEventListener('change', async st => {
      if (st !== 'active') {
        return;
      }
      if (n === 1 && (await Sys.isDefaultHome())) {
        setNote('');
        setN(2);
      } else if (n === 1) {
        setNote('That kept your old home screen. Press set as default again and pick dotflo.');
      }
    });
    return () => sub.remove();
  }, [n]);

  useEffect(() => {
    if (n === 1) {
      Sys.isDefaultHome().then(d => d && setN(2));
    }
  }, [n]);

  useEffect(() => {
    if (n === 3 && asked && access) {
      onFinish(picked, true);
    }
  }, [n, asked, access, picked, onFinish]);

  const pg = [
    ['Hello.', 'this is dotflo', 'A quiet home screen. One display, a few apps, one search.', 'start'],
    ['Make it home', 'step 1 of 3', 'Android will ask which launcher to use. Pick dotflo, then Always.', 'set as default'],
    ['Pick four apps', 'step 2 of 3', '', picked.length < 4 ? `pick ${4 - picked.length} more` : 'continue'],
    ['Messages and music', 'step 3 of 3', 'To show who wrote and what is playing, dotflo needs notification access. Nothing leaves your phone. Without it you still get the time, weather, your day, the month and tasks.', 'allow'],
  ][n];

  const next = () => {
    if (n === 1) {
      Sys.requestDefaultHome();
    } else if (n === 2) {
      if (picked.length === 4) {
        setN(3);
      }
    } else if (n === 3) {
      setAsked(true);
      Sys.openNotificationAccessSettings();
    } else {
      setN(n + 1);
    }
  };

  const list = apps.slice().sort((a, b) => a.name.localeCompare(b.name));
  const cw = (360 * s - 40 * s) / 4;
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 30, backgroundColor: t.bg, paddingTop: Math.max(58 * s, top + 20 * s), paddingHorizontal: 20 * s, paddingBottom: Math.max(30 * s, bottom + 14 * s) }}>
      <Head a={pg[0]} b={pg[1]} />
      {n === 2 ? (
        <FlatList
          style={{ marginTop: 20 }}
          data={list}
          numColumns={4}
          keyExtractor={a => a.packageName}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: a }) => {
            const on = picked.includes(a.packageName);
            return (
              <View style={{ width: cw, alignItems: 'center', marginBottom: 16, gap: 6 }}>
                <AppButton
                  app={a}
                  invert={on}
                  badgeRing={t.bg}
                  onPress={() => setPicked(p => (p.includes(a.packageName) ? p.filter(x => x !== a.packageName) : p.length < 4 ? [...p, a.packageName] : p))}
                />
                <Text numberOfLines={1} style={{ fontSize: 12, color: on ? t.ink : t.lab, maxWidth: cw - 4 }}>
                  {nameOf(a, {})}
                </Text>
              </View>
            );
          }}
        />
      ) : (
        <Text style={{ fontSize: 17, lineHeight: 25, color: t.lab, marginTop: 22 }}>{note || pg[2]}</Text>
      )}
      <View style={{ marginTop: 'auto', flexDirection: 'row', gap: 10, paddingTop: 12 }}>
        {n === 3 ? (
          <Pressable accessibilityRole="button" onPress={() => onFinish(picked, false)} style={{ flex: 1, height: 54, borderRadius: 27, borderWidth: 1, borderColor: t.mut, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: t.ink, fontWeight: '700', fontSize: 16 }}>not now</Text>
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={next}
          style={{ flex: 1, height: 54, borderRadius: 27, backgroundColor: t.ink, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: t.bg, fontWeight: '700', fontSize: 16 }}>{pg[3]}</Text>
        </Pressable>
      </View>
    </View>
  );
}
