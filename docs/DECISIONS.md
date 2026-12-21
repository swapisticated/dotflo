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
| The colour comes from the wallpaper: tonal surfaces and one accent taken from it. The fixed orange is no longer the default. Only the colour is taken from the earlier "wallpaper and Material colours" draft, not its Material look. Not built in the app yet | 12-20 |
| Type: Inter Tight for all text, Instrument Serif italic for one line (the second headline line). Both ship in the app | 12-20 |
| No italic text anywhere. The serif italic line under the clock and in the headline is gone; everything is Inter Tight upright. "do not use it anywhere" (translated) | 12-22 |
| Every variant in the mocks becomes a choice for the user, not something the owner picks one of: "all these choices will later be made for users", "whichever layout they like" (translated). This covers the set, the clock, the colours, how a message shows in the pill and what the pill may show. Which choices are worth building is still open (see "open") | 12-21 |
| What is wrong with the grid home in the app, confirmed by the owner: it has no typeface of its own, three things fight to be the hero (headline, dot clock, music disc), and empty placeholders show on screen ("+" slots, "location is off", "nothing new") | 12-20 |

## liked, not locked

- (12-20) Of four layout mocks in `design/rack.html`, two: **device face** (every widget a different control, as on the front of a radio) and **mixed grid** (one wide piece, two squares, a strip, round keys). `design/instruments.html` joins the two; see `docs/instruments.md`.
- (12-20) The first instruments mock (`design/instruments-v1.html`): "good direction". He asked for it without glow or shine, without the labels above the widgets and without glowing dots, on his own wallpapers.
- (12-20) A message shown in the dock pill: "this idea of rendering messages is good", with a wish for it to be more readable. Three ways are in the mock. On 12-21 he asked for all three to be shown and kept as a choice for the user.
- (12-21) The pill with its split, in `design/instruments-v3.html`: "yeah its good only", followed by: lots more things still have to be made.
- (12-20) The dot instruments themselves: "I like these types of widgets too", about the needle meter for weather, the dotted ring for music and the battery dots. `design/instruments.html` is now the first drawing with only the glow, the labels above the widgets and the lamps taken out. He has since seen it (the remarks about the pill are about this file). He has not said which instruments or which set he likes.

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
- (2026-12-20, an agent's reading of the three problems he confirmed) The home has one hero, the dot clock. No empty placeholders outside edit mode; a widget with nothing new shows the last real thing in grey.
- (same, after "make the pill actually dynamic") The pill keeps its size and shape; only its dots change. **Relaxed by the owner on 12-20:** "we can also split the pill if required". In `design/instruments.html` it splits into the pill and a small round display when two things are live, and can grow wide for a message (one of three ways on a switch). It shows codes, a message ticker, timer, charging or music, and opens into a panel with keys. Cost: while something is live, search takes two taps (pill, then search) or a swipe up.

- (2026-12-21, not yet seen by the owner, in `design/instruments.html`) Two more sets (board, pocket). Four more instruments: a board of the next three things, the month as dots, three tasks as latching keys, people as keys. Two more clocks (hands, flap). Orange as a third way to colour. Three more kinds in the pill (a recording, a match score, low battery said once). The small round display shows a value where one fits.
- (same) The choices sit in one sheet inside the phone with two pages. A hold on the wallpaper opens the home's page, a hold on the pill the pill's. This clashes with the older default above, where a hold on empty space starts edit mode.

- (2026-12-21, in the app, not yet run on a phone) The instruments home replaces the grid of dot widgets and the two-line live headline. Sets are starting layouts on the same 4 by 4 grid; a changed layout is kept as "yours". Apps are one row of four keys under the instruments, two rows when a row is spare. A hold on the wallpaper opens the options, which hold "edit the home". Weather from open-meteo.com with the place rounded to about 11 km. A new calendar permission, asked on first tap. The four people are the contacts used most. See `docs/instruments.md`, "in the app".

## open

- React Native or Kotlin.
- Which dock behaviours stay: pill opens search, hold for shortcuts, live dots.
- More than six apps on home: folders, a second page, or something else.
- The headline and the pill can show the same live thing (music, timer). Whether the headline should go back to the date when the pill carries it.
- Whether apps should also live on the widget grid (as on Nothing and Pixel) or stay in their own rows below it.
- Several notifications from several apps.
- Design of the edge panel.
- The first-run flow. The earlier answer (the real home with empty "+" slots) now conflicts with "no empty placeholders".
- When the prototype is "enough" to start the app.
- Which choices from `design/instruments.html` are worth building and keeping (sets, clocks, colours, the pill's switches), and what the defaults are. `docs/DESIGN.md` keeps Nothing's lesson: "few options that are each finished".
- Whether sets chosen by the user are the answer to home pages, and whether a user can change single instruments inside a set.
- What a hold on empty space does: start edit mode (the app today) or open the options (the instruments mock).
- Whether the two-line headline stays. In the new mocks the dot clock is the hero and one serif line sits under it.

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
| grid home in the app | a headline, a 4 by 4 grid of dot widgets in one grey, eight apps with empty slots, the dock | "no different from a simple home screen in monochrome with Nothing-vibed widgets" (translated). A new font alone does not fix it: "I am not liking the layout, the structure, the vibe" (translated). Minimaa "has its own vibe: the layout, the widgets, the placement" |
| stacked rows | full-width units one under another, like hi-fi components | "good ideation, but I don't want stacked rows for widgets" |
| all-material instruments | every instrument redrawn with plain Material parts: a cut-out clock, tonal keys, arcs and tracks, Material icons, a search-pill dock (`design/instruments-material.html`) | "now it has become completely Material UI, like a Pixel" (translated). An agent had read his "no glowing dots or any dots" as "no dots anywhere" |

## what the rejections teach

1. A draft with one clear idea behind it got a hearing. A draft that was a list of features in a new skin did not.
2. Removing things to look minimal fails. So does adding things to look rich.
3. Changing how a launcher is operated fails. Changing how it looks and what it shows is welcome.
4. When he points at one detail, add that detail to what exists.
5. He is the one with the taste. Show small, real things and let him react.
