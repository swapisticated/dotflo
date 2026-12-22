// the small thing said in the dark while the app list is on its way up or down.
// after a detail the owner showed in another app: pull its list down and the space that opens says something
// different each time, a line or a little face, for no reason but to be good company. here that space is the dark
// that runs ahead of the app list. a small picture in squares, and one line under it. it tells nothing: what is
// worth knowing is on the display at the head of the list (between.ts). pure data and one function.

/**
 * small moving pictures, 11 wide and 7 high, # is lit. each is a few frames and how long each frame stays, in ms.
 * the movement is the whole point of them: a blink, a wink, a beat, a look to the side. two to four frames, never more:
 * every frame is one picture that is shown or hidden, so a picture costs a handful of views, not one per square
 */
export const PICS: Record<string, { frames: string[][]; ms: number[] }> = {
  smile: {
    frames: [
      ['...........', '..##...##..', '..##...##..', '...........', '.#.......#.', '..#.....#..', '...#####...'],
      ['...........', '...........', '..##...##..', '...........', '.#.......#.', '..#.....#..', '...#####...'],
    ],
    ms: [1500, 130],
  },
  wink: {
    frames: [
      ['...........', '..##...##..', '..##...##..', '...........', '.#.......#.', '..#.....#..', '...#####...'],
      ['...........', '..##.......', '..##...###.', '...........', '.#.......#.', '..#.....#..', '...#####...'],
    ],
    ms: [900, 420],
  },
  flat: {
    frames: [
      ['...........', '..##...##..', '..##...##..', '...........', '...........', '....###....', '...........'],
      ['...........', '..##...##..', '..##...##..', '...........', '...........', '...#####...', '...........'],
      ['...........', '..##...##..', '..##...##..', '...........', '...........', '..#######..', '...........'],
    ],
    ms: [500, 160, 900],
  },
  look: {
    frames: [
      ['...........', '.###...###.', '.##....##..', '.###...###.', '...........', '....###....', '...........'],
      ['...........', '.###...###.', '.#.#...#.#.', '.###...###.', '...........', '....###....', '...........'],
      ['...........', '.###...###.', '..##....##.', '.###...###.', '...........', '....###....', '...........'],
      ['...........', '.###...###.', '.#.#...#.#.', '.###...###.', '...........', '....###....', '...........'],
    ],
    ms: [600, 220, 600, 220],
  },
  heart: {
    frames: [
      ['...........', '...#...#...', '..###.###..', '..#######..', '...#####...', '....###....', '.....#.....'],
      ['..##...##..', '.####.####.', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....'],
    ],
    ms: [560, 240],
  },
  wave: {
    frames: [
      ['...........', '...........', '.#...#...#.', '#.#.#.#.#.#', '...#...#...', '...........', '...........'],
      ['...........', '...........', '...#...#...', '#.#.#.#.#.#', '.#...#...#.', '...........', '...........'],
    ],
    ms: [380, 380],
  },
  up: {
    frames: [
      ['...........', '...........', '.....#.....', '....###....', '...#####...', '....###....', '....###....'],
      ['...........', '.....#.....', '....###....', '...#####...', '....###....', '....###....', '...........'],
      ['.....#.....', '....###....', '...#####...', '....###....', '....###....', '...........', '...........'],
    ],
    ms: [260, 260, 520],
  },
  dots: {
    frames: [
      ['...........', '...........', '...........', '.##........', '.##........', '...........', '...........'],
      ['...........', '...........', '...........', '.##.##.....', '.##.##.....', '...........', '...........'],
      ['...........', '...........', '...........', '.##.##.##..', '.##.##.##..', '...........', '...........'],
    ],
    ms: [300, 300, 700],
  },
};

export type Aside = { pic: keyof typeof PICS; line: string };

/** plain, dry, lowercase. never about the user's data, never an instruction */
export const ASIDES: Aside[] = [
  { pic: 'look', line: 'well, well. look who it is.' },
  { pic: 'smile', line: 'there you are.' },
  { pic: 'dots', line: 'what are we opening?' },
  { pic: 'wink', line: 'you again.' },
  { pic: 'up', line: 'going up.' },
  { pic: 'flat', line: 'all of them, in one place.' },
  { pic: 'heart', line: 'still here.' },
  { pic: 'wave', line: 'go on then.' },
  { pic: 'smile', line: 'one of these, surely.' },
  { pic: 'look', line: 'it was the same app as last time, was it not.' },
  { pic: 'dots', line: 'take your time.' },
  { pic: 'wink', line: 'the search is at the bottom, for the thumb.' },
];

/** the one for this turn. the turns go up by one each time the list opens or closes */
export const aside = (n: number): Aside => ASIDES[((n % ASIDES.length) + ASIDES.length) % ASIDES.length];

/** the lit squares of one frame as [column, row] */
export const lit = (frame: string[]): [number, number][] => frame.flatMap((row, r) => [...row].map((ch, c) => (ch === '#' ? ([c, r] as [number, number]) : null)).filter((x): x is [number, number] => !!x));
