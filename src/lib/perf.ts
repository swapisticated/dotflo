// speed logs for development. they print to the metro terminal as [speed] lines and do nothing in a release build.
import type { ProfilerOnRenderCallback } from 'react';
import { AppState } from 'react-native';

const on = typeof __DEV__ !== 'undefined' && __DEV__;
const t0 = Date.now();
const now = () => (globalThis as { performance?: { now(): number } }).performance?.now() ?? Date.now();

export const log = (...a: unknown[]) => {
  if (on) {
    console.log('[speed]', ...a);
  }
};

/** milliseconds since the js bundle started */
export const sinceStart = () => Date.now() - t0;

/** times an async step and logs it */
export async function timed<T>(label: string, f: () => Promise<T>): Promise<T> {
  if (!on) {
    return f();
  }
  const a = now();
  try {
    return await f();
  } finally {
    log(`${label}: ${Math.round(now() - a)} ms`);
  }
}

/** logs every commit of a part of the screen that took 4 ms or more, with how many renders it has had */
const counts = new Map<string, number>();
export const onRender: ProfilerOnRenderCallback = (id, phase, actual) => {
  const n = (counts.get(id) ?? 0) + 1;
  counts.set(id, n);
  if (on && actual >= 4) {
    log(`render ${id} (${phase}) ${actual.toFixed(1)} ms, render #${n}`);
  }
};

/** counts events, and logs how many arrived in each 5 second window that had any */
const events = new Map<string, number>();
export const count = (name: string) => {
  if (on) {
    events.set(name, (events.get(name) ?? 0) + 1);
  }
};

/** the js thread watchdog: if a 100 ms timer fires late by 50 ms or more, the thread was blocked that long */
let started = false;
export function watch() {
  if (!on || started) {
    return;
  }
  started = true;
  let last = now();
  // while another app is open, timers here do not run: that gap is not a block
  AppState.addEventListener('change', s => s === 'active' && (last = now()));
  setInterval(() => {
    const t = now();
    const late = t - last - 100;
    if (late >= 50 && AppState.currentState === 'active') {
      log(`js thread blocked ~${Math.round(late)} ms`);
    }
    last = t;
  }, 100);
  setInterval(() => {
    if (events.size) {
      log('events in 5 s:', Object.fromEntries(events));
      events.clear();
    }
  }, 5000);
}
