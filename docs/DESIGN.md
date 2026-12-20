# design language

Read `CLAUDE.md` first. This file gives the reasoning and the exact values used in `design/braun.html`. When the prototype and this file disagree, the prototype is right and this file needs fixing.

**Changed on 2026-12-20, by the owner:** the colour will come from the wallpaper (see "colour"), and the type is Inter Tight with Instrument Serif (see "type"). The home layout itself is being redone: see `docs/instruments.md` and `design/instruments.html`. The values below still describe `design/braun.html` and the home in the app.

## the idea in four words

The owner describes the look as "material retro futurism aesthetic".

- **Material:** things look like they are made of something. Plastic, metal, glass. Buttons you could press.
- **Retro:** machines of the 1970s and 1980s. CRT screens, cassette players, old Nokias, the Game Boy.
- **Futurism:** a machine from the future as those years imagined it, not an old machine. Clean, sharp, precise.
- **Aesthetic:** a whole world. Type, sound, motion and colour all belong to it.

The common name for this is cassette futurism. dotflo takes the quiet end of it: Braun and Dieter Rams, Teenage Engineering, dot-matrix displays, Swiss typography. It does not take the loud end: boomboxes, chunky 3D keys, coloured plastic.

Nothing OS is the anchor for quality and restraint. Its lessons we follow: function first and the look follows, monochrome with one accent, dot-matrix used sparingly so text stays readable, few options that are each finished. We do not copy its look.

## colour

Two tones and one accent. No gradients, almost no shadows.

| token | dark (default) | light | used for |
|---|---|---|---|
| `--bg` | `#0d0d0d` | `#d8d6d1` | screen background |
| `--sf` | `#1b1b1a` | `#e8e6e1` | raised surfaces: app circles, disc, sheets, pill |
| `--tray` | `#222221` | `#cac8c2` | the tray behind the four apps |
| `--ink` | `#eeece7` | `#111110` | main text, lit dots |
| `--mut` | `#6f6d68` | `#93918b` | second headline line, thin lines |
| `--lab` | `#a3a19b` | `#5d5b56` | small labels |
| `--mid` | `#6f6d68` | `#7a7872` | "grey" dots: upcoming, not done |
| `--dot` | `#2b2b29` | `#bcbab4` | unlit dots |
| `--acc` | `#ff5a1f` | `#ff5a1f` | the accent |

Accent choices offered in settings: `#ff5a1f` (default), `#f2b01e`, `#9fb58a`, `#e0bfb9`, `#6aa9ff`.

**Decided 2026-12-20, not built yet:** the colours are taken from the wallpaper instead: a background, two surface tones, the three text strengths and one accent, all from the wallpaper's hue. The table above is what the app uses until that is built. `design/instruments.html` shows it with Material roles worked out from the wallpaper (three built-in examples: dusk, moss, clay), in two strengths, tonal and quiet. On Android 12 and later the same roles are the system's dynamic colour resources and need no permission; see `docs/instruments.md`. Since 12-21 the mock also offers the orange above as a third choice, on the quiet surfaces.

**Accent rule:** the accent marks what is "now" or needs attention. The current minute, today's date, the next task, an unread count, the playhead. Aim for one accent mark per view. It is never used for decoration or for large areas.

Selected state is shown by inversion: ink background, bg-coloured content. Not by the accent.

## type

- In the app since 2026-12-20: **Inter Tight** for all text (regular and bold) and **Instrument Serif italic** for the second headline line. Both are open-licence (OFL) and ship as files in `android/app/src/main/assets/fonts/`, with their licences beside them. The small labels that were monospace are Inter Tight too.
- In `design/braun.html`, still the older choice: a neutral grotesk (`'Helvetica Neue', Inter, 'Nimbus Sans', Arial, sans-serif`) and `'JetBrains Mono'` 11px for small labels.
- Headline: 34px, weight 700, line-height 1.02, letter-spacing -1.2px. Always two lines: line one in `--ink`, line two in `--mut`. In the app the second line is the serif, 12% larger so it sits level with the sans.
- Secondary titles (song name): 17px, weight 700, same two-line pattern.
- UI labels are lowercase. Headlines use sentence case for the first word ("Sunday", "Search", "All apps").
- Dot-matrix is used for the big display only, never for body text.

## shape

- Circles for anything you press that launches or toggles: app buttons 60px, dock buttons 54px.
- Pills for wide controls: height 54px, radius 27px.
- Large rounded containers: tray radius 38px, sheets radius 34px on the top corners.
- Thin 1px lines, often dotted, in `--mut` for secondary outlines (dock circles, empty slots, free cells while editing).
- While editing, widgets get a 1px ring 3px outside their edge (ink at 28%); the selected one a 2px accent ring.
- No drop shadows on the home screen.

## dot displays

Dots are the main graphic. Since 2026-12-20 the home uses several small dot displays (widgets) instead of one large field.

- Widgets sit on a 4 by 4 grid of 76px cells with 8px gaps. Four sizes, each with its own shape:

| size | px | shape | used for |
|---|---|---|---|
| 1x1 | 76 by 76 | circle | one action or one number: torch, timer, play, temperature |
| 2x1 | 160 by 76 | pill, radius 38 | a short readout and a label: time, temperature, unread count, timer |
| 2x2 | 160 by 160 | square, radius 36 (music: a disc) | a dot picture and a label |
| 4x2 | 328 by 160 | wide, radius 36 | the hero: the clock in one line, or the four progress rows |

- All in `--sf`. Inside: the value on top (a dot field or one icon), then at most one line of 11px mono label at the bottom left. Never an instruction inside a widget.
- A dot field is drawn at a 9.6px pitch and scaled to the size of the widget, so small widgets get finer dots. 2x2 fields are 15 dots wide (15 rows for the time, 12 plus a label for the rest).
- A bigger widget shows more, not the same thing larger: the time goes from two lines to one; the day goes from one field to four rows.
- Short readouts (time, temperature, counts) are dots. Anything longer is mono text.
- An action that is on fills its whole shape with the accent (the torch). A running timer and an unread count are accent dots.
- Levels: a widget with more than one view shows tiny dots on its right edge, the current one lit. A sideways swipe moves between them.
- Four dot states:

| state | radius | colour | meaning |
|---|---|---|---|
| off | 1.7 | `--dot` | background grid |
| mid | 2.4 | `--mid` | exists but not active: future days, tasks not done |
| on | 3.3 | `--ink` | lit |
| hot | 3.3 | `--acc` | now |

- Dots change with a 0.35s transition and a small random delay per dot (0 to 180ms), so a change ripples.
- Digits and the signs `: ° % /` use a classic 5 by 7 pixel font.
- The music widget is the exception: a round disc with tick marks and an arm, not a dot grid. A circle among rounded squares is deliberate.
- The earlier single 27 by 18 field is kept in `design/braun-v7.html`.

## layout of the home screen

Designed on a 360 by 800 frame, on a four-column grid with 16px side margins and 8px gaps.

| y | element |
|---|---|
| 58 | headline, left aligned at x 20. top right: a small mono label and a tiny accent square, only when something is live |
| 146 | the widget area, 328 by 328: 4 by 4 cells of 76 with 8px gaps |
| 482 | eight app circles (60px) in two rows of four |
| bottom 30 | dock: circle, dot pill (136 by 54, a 26 by 7 dot display; opens to 324 by 232), circle |

The strip between the apps and the dock is intentionally empty.

## motion

- Standard easing: `cubic-bezier(.2,.9,.2,1)`, 0.36 to 0.38s for sheets and the app list.
- Pressing a button scales it to about 0.9.
- Opening an app: a circle in the ink colour grows from the touch point to fill the screen, shows "Opening / app name" in the headline style, then fades.
- Respect reduced-motion settings.

## surfaces over the home

- **App list:** full screen in `--bg`, slides up.
- **Search bar:** floats over the list at the bottom. Glass: background is `--bg` at 45% opacity, 14px blur, 1px border of `--ink` at 24%. The list scrolls behind it.
- **Sheets** (settings, message): slide up from the bottom in `--sf`, cover about half the screen so the home stays visible above.
- **Menus:** a stack of small pills that rise from the thing you held. App shortcuts are filled pills; management actions (change, remove, app info) are outlined pills.

## gestures

- A tap reaches everything. Holds and swipes are shortcuts for things a tap can also reach.
- Up and down belong to the home everywhere on it: up opens all apps, down opens messages. Inside a widget only sideways swipes count.
- Hold: an app or a widget gives its menu; empty space edits the home.

## references

- Teenage Engineering TP-7 style phone wallpapers: a disc, hairlines, a tiny orange mark
- An "AI OS" concept: dot-matrix clock, two-tone headline, a round control beside a small app cluster
- Braun-style wallpapers: dark screen on top, speaker-grille dots below
- A ticket-style layout: one solid block, then quiet rows of text
- A calendar drawn as filled circles with one orange day
- Nudge-Edge: black shapes that grow out of the screen edge beside the physical buttons
- Nothing OS, for restraint
