// what stands under the last name of the dial view: a different small thing each time the app list comes up.
// the pictures are worked out here; Foot.tsx draws them. pure functions.

/**
 * the year as a wall calendar in dots, 31 columns by 20 rows: twelve months, four to a row, each a block of seven
 * columns (monday first) with one empty column and row between blocks. as [column, row]: the days gone, today, the days to come
 */
export const YEAR = { cols: 31, rows: 20 };
export function yearDots(d: Date) {
  const gone: [number, number][] = [];
  const come: [number, number][] = [];
  let today: [number, number] = [0, 0];
  for (let m = 0; m < 12; m++) {
    const n = new Date(d.getFullYear(), m + 1, 0).getDate();
    const first = (new Date(d.getFullYear(), m, 1).getDay() + 6) % 7;
    for (let k = 0; k < n; k++) {
      const at: [number, number] = [(m % 4) * 8 + ((first + k) % 7), ((m / 4) | 0) * 7 + (((first + k) / 7) | 0)];
      if (m === d.getMonth() && k + 1 === d.getDate()) {
        today = at;
      } else {
        (m < d.getMonth() || (m === d.getMonth() && k + 1 < d.getDate()) ? gone : come).push(at);
      }
    }
  }
  return { gone, come, today };
}

const MONTH = 29.530588853; // days from one new moon to the next, on average
/** where the moon is in its month: 0 new, 0.5 full, on to 1. ponytail: the average month, so up to half a day out; an almanac if that ever matters */
export const moon = (d: Date) => (((d.getTime() / 86400000 - 10962.76) / MONTH) % 1 + 1) % 1; // 10962.76: the new moon of 6 january 2000
export const moonLit = (p: number) => Math.round(((1 - Math.cos(2 * Math.PI * p)) / 2) * 100);
export const moonToFull = (p: number) => Math.round(((1.5 - p) % 1) * MONTH);
export const moonName = (p: number) =>
  p < 0.03 || p > 0.97 ? 'NEW' : Math.abs(p - 0.25) < 0.03 ? 'FIRST QUARTER' : Math.abs(p - 0.5) < 0.03 ? 'FULL' : Math.abs(p - 0.75) < 0.03 ? 'LAST QUARTER' : p < 0.5 ? 'WAXING' : 'WANING';
/** the moon as a disc of n by n dots, as [column, row]: the lit ones and the dark ones. ponytail: as seen from the north; south of the equator it is the mirror of this */
export function moonDots(p: number, n = 16) {
  const lit: [number, number][] = [];
  const dark: [number, number][] = [];
  const k = Math.cos(2 * Math.PI * p);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const x = (c - (n - 1) / 2) / (n / 2);
      const y = (r - (n - 1) / 2) / (n / 2);
      if (x * x + y * y > 1) {
        continue;
      }
      const edge = k * Math.sqrt(1 - y * y);
      (p < 0.5 ? x > edge : x < -edge) ? lit.push([c, r]) : dark.push([c, r]);
    }
  }
  return { lit, dark };
}

/** the six faces of a die on a display of 7 by 7 dots, as [column, row] */
const C = [[1, 1], [5, 5], [5, 1], [1, 5]] as [number, number][];
export const PIPS: [number, number][][] = [[[3, 3]], C.slice(0, 2), [...C.slice(0, 2), [3, 3]], C, [...C, [3, 3]], [...C, [1, 3], [5, 3]]];
export const NUMBERS = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX'];

/** a face and a dry line for the end of the list. a line is 18 letters at most: that is what fits in dots */
export const ENDS: { pic: string; line: string }[] = [
  { pic: 'flat', line: 'THAT WAS ALL.' },
  { pic: 'look', line: 'NOTHING UNDER Z.' },
  { pic: 'wink', line: 'YOU READ THEM ALL.' },
  { pic: 'dots', line: 'STILL LOOKING?' },
  { pic: 'smile', line: 'TRY THE SEARCH.' },
  { pic: 'heart', line: 'THANKS FOR COMING.' },
];
