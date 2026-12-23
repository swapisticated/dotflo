// the sum behind carrying an app to another place of the home (ui/Drag.tsx). kept here, with nothing else, so that it
// can be tested and is the same on the ui thread (the tiles that move aside) and in javascript (the drop)

export const REMOVE = 200;
/**
 * where the app in place i goes while another is carried over place `over` (and stays, if it is let go there): the
 * others make room, as on every android home. from: where the carried app came from (-1: the app list).
 * an empty place under the finger changes nothing. a full one: the apps between where it came from and there move up
 * by one; an app from the app list pushes the ones after it on to the next empty place (or the ones before it back).
 * answers -1 when there is no room. used on the ui thread for the moving tiles and in javascript for the drop
 */
export function goes(i: number, from: number, over: number, occ: number[], max: number): number {
  'worklet';
  if (over < 0 || over >= 100 || !occ[over] || over === from) {
    return i;
  }
  if (from >= 0 && from < 100) {
    return from < over ? (i > from && i <= over ? i - 1 : i) : i >= over && i < from ? i + 1 : i;
  }
  let hole = -1;
  for (let k = over; k < max; k++) {
    if (!occ[k]) {
      hole = k;
      break;
    }
  }
  if (hole >= 0) {
    return i >= over && i < hole ? i + 1 : i;
  }
  for (let k = over; k >= 0; k--) {
    if (!occ[k]) {
      hole = k;
      break;
    }
  }
  return hole < 0 ? -1 : i > hole && i <= over ? i - 1 : i;
}

