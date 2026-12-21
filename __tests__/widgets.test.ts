import { DEFAULT_WID, KIND, KINDS, NAME, SETNAMES, SETS, addWidget, copySet, drop, free, freeCells, moveTo, nameOf, removeWidget, replaceWidget, resize, sameLayout, sanitizeWid, setOf, spot, sz, usedRows, type Wid } from '../src/lib/widgets';

describe('the grid', () => {
  test('every set fits the grid without overlap and is read back unchanged', () => {
    for (const s of SETNAMES) {
      expect(sanitizeWid(SETS[s])).toEqual(SETS[s]);
      expect(SETS[s].every(x => KIND[x.k].includes(sz(x)))).toBe(true);
    }
    expect(DEFAULT_WID).toBe(SETS.base);
    expect(SETS.radio.reduce((n, x) => n + x.w * x.h, 0)).toBe(24); // the clock's two rows and four rows under it
  });

  test('every kind has a name at every size it can take', () => {
    for (const k of KINDS) {
      for (const size of KIND[k]) {
        expect(NAME[`${k} ${size}`]).toBeTruthy();
      }
    }
    expect(nameOf({ k: 'day', c: 0, r: 0, w: 4, h: 2 })).toBe('day, week, month');
    expect(nameOf({ k: 'weather', c: 0, r: 0, w: 2, h: 2 })).toBe('weather, large');
  });

  test('a saved layout loses only what is wrong', () => {
    const bad = [
      { k: 'music', c: 0, r: 0, w: 2, h: 2 },
      { k: 'music', c: 1, r: 1, w: 2, h: 2 }, // overlaps the first
      { k: 'time', c: 2, r: 0, w: 1, h: 1 }, // a kind from before the instruments
      { k: 'tasks', c: 2, r: 2, w: 1, h: 1 }, // a size tasks cannot take
      { k: 'torch', c: 3, r: 3, w: 1, h: 1, l: 9 }, // level out of range is dropped, widget kept
      { k: 'person', c: 3, r: 0, w: 1, h: 1, l: 2 },
    ];
    expect(sanitizeWid(bad)).toEqual([
      { k: 'music', c: 0, r: 0, w: 2, h: 2 },
      { k: 'torch', c: 3, r: 3, w: 1, h: 1 },
      { k: 'person', c: 3, r: 0, w: 1, h: 1, l: 2 },
    ]);
    expect(sanitizeWid('nope')).toBeNull();
  });

  test('free places and the nearest spot', () => {
    expect(spot(SETS.radio, 1, 1)).toBeNull(); // the radio set is full
    expect(free(SETS.radio, 2, 4, 1, 1, SETS.radio.findIndex(x => x.k === 'torch'))).toBe(true); // the torch's own cell, ignoring the torch
    expect(spot(SETS.desk, 4, 1)).toEqual([0, 5]); // the desk set leaves its last row free
    expect(freeCells(SETS.desk)).toHaveLength(4);
    expect(usedRows(SETS.desk)).toBe(5);
    expect(usedRows(SETS.pocket)).toBe(4);
    expect(usedRows([])).toBe(0);
  });
});

describe('sets', () => {
  test('a layout knows which set it is, in any order, and when it is the user\'s own', () => {
    for (const s of SETNAMES) {
      expect(setOf(copySet(s))).toBe(s);
      expect(setOf([...copySet(s)].reverse())).toBe(s);
    }
    expect(setOf(removeWidget(copySet('radio'), 0))).toBe('own');
    expect(sameLayout(SETS.radio, SETS.tuner)).toBe(false);
  });

  test('a copy of a set can be changed without touching the set', () => {
    const w = copySet('desk');
    w[0].c = 3;
    expect(SETS.desk[0].c).toBe(0);
  });
});

describe('editing', () => {
  const D: Wid[] = SETS.desk;

  test('resize keeps the corner when it fits, otherwise finds the nearest room, otherwise says no', () => {
    const month = D.findIndex(x => x.k === 'month');
    expect(resize(D, month, '2x2')).toBeNull(); // no 2x2 room left beside the two squares
    const lone: Wid[] = [{ k: 'month', c: 3, r: 0, w: 1, h: 1 }];
    expect(resize(lone, 0, '2x2')![0]).toEqual({ k: 'month', c: 2, r: 0, w: 2, h: 2 });
  });

  test('move by tap goes to a free cell and refuses a taken one', () => {
    const alarm = D.findIndex(x => x.k === 'alarm');
    expect(moveTo(D, alarm, 0, 5)![alarm]).toMatchObject({ c: 0, r: 5 });
    expect(moveTo(D, alarm, 0, 3)).toBeNull();
  });

  test('a drag drops on a free place or swaps with one widget of the same size', () => {
    const w = D.findIndex(x => x.k === 'weather');
    const m = D.findIndex(x => x.k === 'music');
    const swapped = drop(D, w, 2, 3)!;
    expect(swapped[w]).toMatchObject({ c: 2, r: 3 });
    expect(swapped[m]).toMatchObject({ c: 0, r: 3 });
    expect(drop(D, w, 1, 2)).toBeNull(); // over the alarm, the cells and the dial at once: nothing reflows by itself
  });

  test('add, replace and remove', () => {
    const added = addWidget(D, 'torch', '1x1', 0, 5)!;
    expect(added).toHaveLength(D.length + 1);
    expect(added.at(-1)).toEqual({ k: 'torch', c: 0, r: 5, w: 1, h: 1 });
    expect(addWidget(SETS.radio, 'torch', '1x1')).toBeNull();
    const month = D.findIndex(x => x.k === 'month');
    expect(replaceWidget(D, month, 'sets', '1x1')![month]).toEqual({ k: 'sets', c: 0, r: 2, w: 1, h: 1 });
    expect(removeWidget(D, 0)).toHaveLength(D.length - 1);
  });

  test('each new person key is for the next of the four people', () => {
    let w: Wid[] = [];
    for (let n = 0; n < 4; n++) {
      w = addWidget(w, 'person', '1x1')!;
    }
    expect(w.map(x => x.l)).toEqual([0, 1, 2, 3]);
    expect(replaceWidget(removeWidget(w, 1), 0, 'person', '1x1')![0].l).toBe(0);
    expect(addWidget(removeWidget(w, 1), 'person', '1x1')!.at(-1)!.l).toBe(1);
  });
});
