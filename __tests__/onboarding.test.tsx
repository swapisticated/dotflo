import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Onboarding } from '../src/ui/Onboarding';
import { LayoutCtx } from '../src/ui/kit';
import { STEPS } from '../src/lib/setup';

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

test('first run draws its first step and a start button', async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <LayoutCtx.Provider value={{ s: 1, w: 360, h: 800, top: 0, bottom: 0, dy: 0 }}>
        <Onboarding apps={apps} access={false} onFinish={jest.fn()} />
      </LayoutCtx.Provider>,
    );
  });
  const t = texts(r);
  expect(t).toContain(STEPS[0].head[0]);
  expect(t).toContain(STEPS[0].cta);
  expect(r.root.findAll(n => n.props.accessibilityLabel === 'step 1 of 9').length).toBeGreaterThan(0);
});
