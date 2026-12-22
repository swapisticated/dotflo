import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Onboarding } from '../src/ui/Onboarding';
import { LayoutCtx } from '../src/ui/kit';

jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const apps = [
  { name: 'Chrome', packageName: 'com.android.chrome', className: 'Main', updated: 0, system: false },
  { name: 'Maps', packageName: 'com.google.android.apps.maps', className: 'Main', updated: 0, system: false },
];

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll(n => (n.type as unknown) === 'Text').map(n => [n.props.children].flat().join(''));

const draw = async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <LayoutCtx.Provider value={{ s: 1, w: 360, h: 800, top: 0, bottom: 0, dy: 0 }}>
        <Onboarding apps={apps} access={false} wall={null} onFinish={jest.fn()} />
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
