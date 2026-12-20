# decisions

Read `CLAUDE.md` first. Dates are 2026 unless noted. The project itself started on 2025-09-28 and was untouched from 2025-09-30 to 2026-12-12.

## decided

| decision | date |
|---|---|
| Concept: "if the smartphone had been built in 1984, what would its home screen be" | 12-13 |
| Cassette futurism, the Braun and Teenage Engineering end, is the core of every piece of UI. The launcher stays minimalist | 12-13 |
| Nothing OS is the anchor for restraint; its look is not copied | 12-13 |
| Familiar launcher structure. Everything works by tapping. Gestures are shortcuts only | 12-13 |
| Dark is the default theme | 12-13 |
| The search bar is transparent glass floating over the app list | 12-13 |
| The dot field changes face by itself | 12-13 |
| The dock is: circle, dot pill, circle. This shape stays | 12-13 |
| No row of switches or pills on the home screen | 12-13 |
| The edge-panel idea (after Nudge-Edge) will be part of the launcher, written from scratch because that project is GPL-3.0 | 12-13 |
| Features are tried in the HTML prototype before any app code | 12-13 |

## leaning, not locked

- A one-time paid app, around the lowest Play Store price tier.
- The edge panel works on the home screen only at first, so no accessibility service is needed.
- React Native, because the repo already is and the owner's strength is there.

## defaults an agent chose that the owner has not objected to

- Hidden apps do not appear in search.
- Search results sit just above the search bar.
- (2026-12-20, not yet seen by the owner) Widget area of 4 by 4 cells; four sizes (1x1 circle, 2x1 pill, 2x2 square, 4x2 wide); which sizes each widget takes; the default six (time, weather, music, message, torch, timer).
- (same) Hold empty space now edits the home instead of opening settings. Settings moved to the edit bar and to a button next to search in all apps, so it is reachable by tap.
- (same) Editing: tap a widget for sizes, move, change, remove; tap a free cell to add; drag to move or swap. No automatic reflow.
- (same) Inside a widget only sideways swipes count; up and down stay with the home.
- (same) The time widget no longer turns into the timer; the timer has its own widget and the headline.
- (same, after "make the pill actually dynamic") The pill keeps its size and shape; only its dots change. It shows codes, a message ticker, timer, charging or music, and opens into a panel with keys. Cost: while something is live, search takes two taps (pill, then search) or a swipe up.

## open

- React Native or Kotlin.
- Which dock behaviours stay: pill opens search, hold for shortcuts, live dots.
- More than six apps on home: folders, a second page, or something else.
- The headline and the pill can show the same live thing (music, timer). Whether the headline should go back to the date when the pill carries it.
- Whether apps should also live on the widget grid (as on Nothing and Pixel) or stay in their own rows below it.
- Several notifications from several apps.
- Design of the edge panel.
- The first-run flow.
- When the prototype is "enough" to start the app.

## parked for after version 1

- A tiling home style, as a second home style inside dotflo, not a separate app.
- The gadget look (`device.html`, not in the repo) as an optional style.
- Hosting other apps' widgets.
- The edge panel working over other apps.
- Backup and restore, work profile apps.

## rejected, with the reason

The order matters: it shows how the direction was found. The owner's words are quoted.

| draft | what it was | verdict |
|---|---|---|
| text-only home | a clock, a flower that blooms through the day, five app names as text, no icons | "this is not a launcher, this is literally making a phone handicapped" |
| gadget | the phone drawn as a device: dot-matrix screen on top, six keycaps, a knob that scrolls apps, a toggle | kept as a possible optional look; "too polarising for a launcher" as the default |
| wallpaper and Material colours | wallpaper, tinted icons, dock, pages, widgets | "nothing like what I want": it was a Pixel launcher in other colours |
| dark room | home shows only live things; thumb on a thing plus a direction is an action; apps appear around the thumb | "good ideation", then "way too different for a launcher"; his feeling that gesture-only launchers fail matched the research |
| tiles and a config file | Nothing-style tiles, with gaps, rounding, borders and fonts driven by a config file | "0 originality, 0 concept" |
| cassette | an LCD in a bezel, a drawn cassette with turning reels, raised 3D keys, three body colours | "too much, there is something not right" |
| braun | the current direction | "I am liking where this is going" |
| timeline | the home as one vertical line of the day, with black tabs on the screen edge | "delete. eww". He had liked one detail of a reference (the edge notch); the whole home was rebuilt around it |
| growing pill dock | one pill; the segment that is live grows and shows a name | "that dock I did not like, the earlier one was very sleek with the dots" |
| quick switches | a row of five round toggles above the dock | removed from the home at his request |

## what the rejections teach

1. A draft with one clear idea behind it got a hearing. A draft that was a list of features in a new skin did not.
2. Removing things to look minimal fails. So does adding things to look rich.
3. Changing how a launcher is operated fails. Changing how it looks and what it shows is welcome.
4. When he points at one detail, add that detail to what exists.
5. He is the one with the taste. Show small, real things and let him react.
