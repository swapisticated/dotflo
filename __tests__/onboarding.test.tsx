import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Onboarding } from '../src/ui/Onboarding';
import { LayoutCtx } from '../src/ui/kit';
import type { Data } from '../src/lib/instr';


jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  const same = (v: unknown) => v;
  return {
    __esModule: true,
    default: { View },
    useSharedValue: (v: unknown) => ({ value: v }),
    useAnimatedStyle: (f: () => object) => f(),
    withRepeat: same,
    withSequence: same,
    withTiming: same,
    withDelay: (_ms: number, v: unknown) => v,
    withSpring: same,
    cancelAnimation: () => {},
    Easing: { linear: same, ease: same, inOut: () => same, bezier: () => same },
  };
});
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const apps = [
  { name: 'Chrome', packageName: 'com.android.chrome', className: 'Main', updated: 0, system: false },
  { name: 'Maps', packageName: 'com.google.android.apps.maps', className: 'Main', updated: 0, system: false },
];

const NOW = new Date(2026, 11, 20, 21, 42);

const data = (o: Partial<Data> = {}): Data => ({
  now: NOW, events: [], cal: true, weather: { temp: 21, lo: 12, hi: 25, text: 'partly cloudy', sky: 'cloud', tomorrow: { lo: 11, hi: 23, text: 'rain', sky: 'rain' } }, loc: true,
  tasks: [['water the plants', false], ['pay rent', true], ['book the train', false]], access: true, unread: 2, sender: 'Maya', last: 'are we still on for 7?', when: 0,
  media: { title: 'Night Drive', artist: 'Lowfi Radio', playing: true, duration: 180000, position: 60000, age: 0, speed: 1, at: Date.now() }, torch: false, timerEnd: 0, tmin: 5,
  level: 84, charging: false, alarm: 0, volume: 0.62, set: 'radio', clock: 'dots', line: 'tue 22 dec', marks: [], words: 'slow is smooth, smooth is fast.', fav: [{ name: 'Maya', number: '1' }, { name: 'Mom', number: '2' }, null, null], favNew: [2, 0, 0, 0], ...o,
});
const DATA = data();

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll(n => (n.type as unknown) === 'Text').map(n => [n.props.children].flat().join(''));

const draw = async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <LayoutCtx.Provider value={{ s: 1, w: 360, h: 800, top: 0, bottom: 0, dy: 0 }}>
        <Onboarding apps={apps} access={false} wall={null} d={DATA} onFinish={jest.fn()} />
      </LayoutCtx.Provider>,
    );
  });
  return r;
};
const press = (r: ReactTestRenderer.ReactTestRenderer, label: string) => ReactTestRenderer.act(async () => r.root.findAll(n => n.props.accessibilityLabel === label && n.props.onPress)[0].props.onPress());

test('the first run opens on one word, with the way on at the foot', async () => {
  const r = await draw();
  expect(texts(r)).toContain('Hello');
  expect(r.root.findAll(n => n.props.accessibilityLabel === 'step 1 of 4').length).toBeGreaterThan(0);
  expect(r.root.findAll(n => n.props.accessibilityLabel === 'back').length).toBe(0); // nothing to go back to yet
});

test('the second screen: a key moves its choice on, and the line under the keys says so', async () => {
  const r = await draw();
  await press(r, 'next');
  expect(texts(r)).toContain('Yours');
  await press(r, 'dark or light, dark');
  expect(r.root.findAll(n => n.props.accessibilityLabel === 'dark or light, light').length).toBeGreaterThan(0);
  await press(r, 'back');
  expect(texts(r)).toContain('Hello');
});
