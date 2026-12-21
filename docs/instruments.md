# instruments: the home as the face of a device (2026-12-20, last changed 12-21)

Read `CLAUDE.md` first. This file records one design idea, where it came from and how far it is.

**State:** a mock in a browser (`design/instruments.html`), with fake data, and since 2026-12-21 the home of the app (see "in the app" below). The app version was written from the mock without a phone to look at: it type-checks and its tests pass, and nobody has seen it run yet. Nothing here was tried with a thumb on a phone. The owner no longer picks one of each variant: he wants every variant to become a choice for the user (see "every variant is a choice" below). He has not seen the batch of 12-21 yet.

There are four files. The first three have the same instruments and the same behaviour:

| file | what it is | the owner's word |
|---|---|---|
| `design/instruments-v1.html` | the first drawing: dot displays, lamps, legends printed above the controls, glowing needles | "good direction", but no glow, no shine, no labels above the widgets, no glowing dots |
| `design/instruments-material.html` | everything redrawn with plain Material parts, on his own wallpapers | "now it has become completely Material UI, like a Pixel" (translated). Too far |
| `design/instruments-v3.html` | the first drawings (needle meter, dotted music ring, battery dots) without glow, legends or lamps, on his wallpapers with their colours. three sets. the live pill with its split, eleven kinds of live thing and its options sheet. frozen on 12-21 | about the pill and its split: "yeah its good only", and then that lots more things still have to be made |
| `design/instruments.html` | **the current one.** v3 plus the batch of 12-21: five sets, four more instruments, four clocks, three colour choices, three more kinds in the pill, and all the choices inside the phone | not yet seen |

He likes the dot instruments: "I like these types of widgets too", about the needle meter, the dotted music ring and the battery dots. What he wanted gone was the glow, the labels above the widgets and the lamps. An agent read "no dots" too widely and redrew everything; that is the material version.

## how it got here

1. The owner looked at the home in the app on his phone and said it was "no different from a simple home screen in monochrome with Nothing-vibed widgets" (translated). Of seven problems an agent listed, he confirmed three: no typeface of its own, three things fighting to be the hero, empty placeholders on screen.
2. He decided two things: the colour comes from the wallpaper (tonal, no fixed orange), and the type is Inter Tight with Instrument Serif italic for one line. The fonts are in the app since commit `724e878`.
3. Four layout mocks under one switch (`design/rack.html`): stacked rows, device face, modules side by side, mixed grid. He rejected stacked rows for widgets and liked two: **device face** and **mixed grid**.
4. He asked how to get ideas in that direction that are creative and his own. This file is the answer that was tried.
5. He saw the first version and called it a "good direction". He then asked for: all glow and shine removed, no labels above the widgets, no glowing dots "or any dots", Material design throughout, and his own wallpapers behind it. That is the material version.
6. He saw it and said it had become "completely Material UI, like a Pixel", and that he likes the dot widgets of the first version too. So the third version is the first drawing with only the things he named taken out.
7. He asked where the live pill had gone, liked a message showing in it, and asked for a study of Samsung's Now Bar and Apple's Dynamic Island (`docs/live-pill-research.md`, `docs/dynamic-island.md`). The pill got its split, more kinds of live thing and an options sheet.
8. On 12-21 he said the result was good, that a lot more has to be made, that all three ways of showing a message should be shown, and that these choices will later be made for users: whichever layout a user likes. That is the batch of 12-21.

## every variant is a choice (2026-12-21)

The owner's words, translated: "all these choices will later be made for users", and "whichever layout they like". So an agent no longer asks him to pick one of two variants. A variant that is worth keeping becomes a setting.

In the mock the settings are inside the phone, in one sheet with two pages. A hold on the wallpaper opens the page for the home; a hold on the pill opens the page for the pill; the two names at the top of the sheet switch between them. The buttons beside the phone do the same things and are only there for whoever is looking at the mock.

| choice | values | where |
|---|---|---|
| set | radio, tuner, desk, board, pocket. each is drawn as a small picture | the home's page; also the selector knob |
| clock | dots, cut, hands, flap | the home's page |
| colours | wallpaper (tonal), quiet (neutral), orange (the quiet surfaces with `#ff5a1f`, the accent the app ships with) | the home's page |
| what the pill may show | nine switches: messages, codes, calls, live updates from other apps, timer, an alarm about to ring, torch on, battery, music | the pill's page |
| how a message shows | words, scroll, wide | the pill's page |
| two live things | split the pill, or not | the pill's page |
| when something finishes | a ring of dots, or not | the pill's page |

This pulls against a rule in `docs/DESIGN.md`, taken from Nothing: "few options that are each finished". Every choice here has to be built, tested and kept working in the app. Which of them are worth that is open.

## the method

The earlier homes took their widgets from other launchers. Nothing and Minimaa already translated old machines into a phone; copying their result gives second-hand ideas. So:

1. Start from the real machine, not from a launcher. Look at photos of it.
2. For each control, ask what it does, not how it looks. A scale shows where you are in a range. A dial turns through something. A counter says how many. A meter says how much. A latch key is on or off. A flap shows what just changed.
3. Match it to the phone fact that behaves the same way.
4. Keep the match only if the control tells you more than a plain number would. The weather meter shows where the temperature sits between today's low and high.
5. Throw out anything that is only decoration. A knob that does not turn does not go in.
6. Put the owner's own touches on top: a serif line of his own, a colon that breathes, music dots that move only with real music.

## what was looked at

105 photos of 30 objects from Wikimedia Commons, saved in `refs/objects/` on the owner's machine (not in the repo: other people's photos). Wikimedia refused part of the list, so 25 objects from the first list are missing, among them the Teenage Engineering TX-6, EP-133, OB-4 and TP-7, the Beomaster radios and the Motorola DynaTAC.

| object | what the photo shows | what was taken |
|---|---|---|
| Braun T 1000 radio | several scales stacked in one window with one pointer across all of them. legends printed in small lowercase beside each control ("bfo", "dial light", "sharp"). a column of round keys, one of them orange. a small needle meter | bands. lowercase legends printed outside the controls. one coloured key |
| Braun ET66 calculator | round keys in a grid, one yellow | keys. the accent means on |
| Braun AB 1 clock | white hands, a yellow second hand, the alarm as its own hand in another colour | alarm: a mark on the rim |
| Braun Lectron | square blocks with a printed symbol that snap together into a circuit | confirms that modules on a grid are Braun's own idea. nothing built from it |
| Technics SL-1200 | rows of strobe dots around the platter rim. a pitch fader with a printed scale | dial: a ring of dots. fader |
| Nagra and Revox tape recorders | needle meters. a digit counter between the reels. one main switch with its positions printed around it | meter. counter. selector |
| Grundig Satellit radio | vertical sliders with scales, a digital frequency display | fader |
| mechanical kitchen timer | numbers around a ring, a mark every five minutes, an index line on the knob | wind |
| Solari Cifra 3 and other flip clocks | white digits on two flaps with a seam. hours heavier than minutes | flap. the two-tone clock |
| Casio Databank watches | a small line above the time, the big time, fixed status words | status words |
| Pocket Operator, Game & Watch | small pictures on the display that move. round keys with the legend printed below | sky. keys with legends |
| Psion Organiser (1984), pagers | one line of dot-matrix text over a keypad | the message line |
| Sony Walkman TPS-L2 | one orange button on a blue and silver body | one coloured key |
| TRS-80 Model 100, Sharp PC-1500 | the bottom line of the display names the keys under it | not used |

The four instruments added on 12-21 (board, month, tasks, people) and the two clocks (hands, flap) were matched to machines from memory. No new photos were looked at for them.

## the instruments

All of them work in the mock and share one state: a tap in the list also shows on the phone. The list in the mock has twenty-one cards.

| name | from | shows | touch | Android needs |
|---|---|---|---|---|
| band | a radio's tuning scale | the whole day as one scale. events are marks on it, the needle is now | drag to tune through the day; it locks onto an event and springs back | calendar permission for the events. without it only the scale |
| bands | Braun T 1000 | hours, days and months on three scales that slide under one fixed needle. event names printed like station names, moving towards the needle | drag sideways to look ahead; locks onto an event | same |
| dial | turntable platter, tuning knob | the song as a ring of 60 dots, play key in the middle, small dots that move with the music | tap the key, drag the ring to seek, swipe across for the next song | notification access |
| meter | tape recorder meter | temperature as a needle between today's low and high | tap for tomorrow | location for weather |
| range | the meter as a pill | the number and a row of dots from low to high | tap for tomorrow | same |
| sky | Pocket Operator display | weather as a small dot picture that moves, on a key | tap for tomorrow | same |
| keys | calculator keys | torch stays lit when on. timer shows its countdown. an app key gets a lamp when that app has something new | tap | torch and timer exist in the app. the lamp needs notification access |
| wind | kitchen timer | minutes as dots on a ring, a mark every five | turn to set, let go to start, tap to stop | the timer call the app already has |
| counter | tape counter, pager | the unread count in dots and the last message. at zero it shows 0 and the last message in grey | tap to read and reply | notification access |
| fader | turntable pitch fader | media volume on a printed scale | drag | none |
| selector | a recorder's main switch | which set of instruments is on the panel | tap to turn one step | none. this would be the answer to home pages |
| cells | battery check | ten cells, the last one breathes while charging | none (the mock toggles the charger) | none |
| flap | flip clock | the date on two flaps | none (the mock flips on tap) | none |
| alarm | Braun AB 1 | a small clock face, the next alarm as a mark on the rim | opens the clock app | none to read the next alarm. a launcher cannot switch another app's alarm |
| words | a nameplate | one line of the owner's own, in the serif, no box | tap and type | none |
| status words | LCD watch | words in the display that light up when true: alarm, timer, torch, charging, silent | none | none |
| board (12-21) | a split-flap departures board (Solari) | the next three things, one line each: when, what, how long until. the next one is marked. when one passes the lines flip | opens the calendar (the mock lets the next one pass) | calendar permission, as for the band |
| month (12-21) | the step lamps of a sequencer or drum machine | the month as a field of dots: days gone are brighter, a day with something on it is larger, today is the accent | tap a day to read it; it goes back by itself | calendar permission for the larger dots. without it the month still shows |
| tasks (12-21) | the latching keys of a radio or tape deck | three things to do. a done one stays latched and goes grey. the next one has its ring in the accent | tap to latch, tap again to release | none: a list of dotflo's own. the app has no such list yet |
| people (12-21) | the one-touch memory keys of a desk telephone | the people you reach most, one key each: the first letter in dots, the name under it, a count when that person wrote | tap for the conversation; a hold would call | the user picks the people once (the system's contact picker needs no permission). the count needs notification access |

The clocks, all in two tones with the hours bright and the minutes quieter: **dots** (the colon breathes), **cut** (four heavy digits, two on two, each cut out of the one before it), **hands** (a face of sixty dots after Braun's clocks, with the second hand in the accent, moving), **flap** (four flaps with a seam, after the Solari flip clock). None needs a permission.

## the current version

`design/instruments.html` is the first drawing with these changes:

- **No glow and no shine.** The needles and marks are flat. The display no longer flashes when the page opens. The cards have no gradient.
- **No legends above the widgets.** A widget says what it is by what it shows. A value may still be printed under a key: the alarm time, the temperature, the name of the set.
- **No lamps.** Music shows it is playing by its moving dots. An app with something new shows a count on its key. Alarm, timer, torch and charging show as small marks under the date, only while true; the dim status words above the clock are gone.
- **The owner's wallpapers behind it**, with the colours worked out from each (see "colour" below). The built-in three have no picture.
- **Two switches in the mock:** tonal or neutral colours, and the dot clock or the cut clock (four heavy digits, two on two, each cut out of the one before it).
- The dock is the dotted one again, and its pill is the live pill from `design/braun.html`: a 26 by 7 dot display that shows whatever is live (a new message scrolling past once, a timer, charging, music), opens on a tap into a panel with keys, and moves to the next live thing on a sideways swipe. The first two versions had only a still grille there; the owner asked where the dynamic one had gone.
- The pill then took four things from a study of Samsung's Now Bar and Apple's Dynamic Island (`docs/live-pill-research.md`): each small state reads "what it is" on the left in the accent and the value on the right; with two live things the pill splits and the second sits beside it in a small round display (the owner: "we can also split the pill if required"); a live update from another app is shown with a fake food order; and one ring of dots runs outwards when something finishes. A message is shown one word at a time, with a running line and a wide pill on a switch to compare.

The batch of 12-21, on top of that:

- **Two more sets**, board and pocket (see "the sets"), and the four instruments in the table above.
- **Two more clocks**, hands and flap, and **orange** as a third way to colour.
- **The choices are inside the phone**: a sheet with a page for the home and a page for the pill.
- **Three more kinds in the pill**: a recording (the dot blinks, a stop key in the panel), a match score, the battery running low (said once for a few seconds). The pictures for a call and the torch were redrawn. The small round display now shows a value where one fits: the minutes once they are under ten, a ring that fills for a download.
- The list shows the same message in all three ways, running side by side.

On a busy picture the widgets with no body (the day band, the legends under keys) are harder to read. One flat dark layer over the picture helps; whether such widgets need a body there is open.

## the material version (`design/instruments-material.html`, kept for comparison)

What was removed in it: glow, shine, the legends above the widgets, the lamps, every dot display. What stayed: the instruments, what each one shows, every tap and drag, the three sets, one hero. The owner found the result too close to a Pixel launcher.

| instrument | drawn in the first version | drawn now |
|---|---|---|
| clock | dot-matrix digits in one line | four heavy digits, two on two, each cut out of the one before it, in two tones of the accent. the dot clock is still there as a switch in the mock |
| status | dim words above the clock that light up | small icons beside the date, shown only while true |
| day (band) | printed ticks and a glowing needle | a card with the next event on top and a slider track: filled up to now, a handle at now, small marks for events |
| day, three scales (bands) | three printed scales, glowing needle | a card with three rows of plain text under one handle. events are outlined chips |
| music (dial) | a ring of 60 dots, small level dots | a line around the circle up to a thumb. the line is wavy and moving while music plays, flat when paused. the play key is a rounded square while playing, a circle when paused |
| weather gauge (meter) | a needle over an arc of dots | a thick arc filled from the low to now, icon and number inside |
| weather pill (range) | number and a row of dots | icon in a scalloped shape, number, low and high as text |
| weather tile (sky) | a dot picture | icon and number inside one scalloped shape that turns slowly |
| keys | round keys with legends under them, a lamp for unread | round tonal keys with a Material icon and no legend. one that is on turns into a rounded square in the accent. an app with something new shows a count |
| timer (wind) | a ring of dots with an index line | a thick ring, an arc for the minutes, a thumb to drag |
| messages (counter) | a dot digit in a circle, and a pill | the count in a four-lobed shape, and a card with a round initial, the name, the last message and a count |
| volume (fader) | a knob on a printed scale | a pill that fills from the bottom |
| sets (selector) | a knob with three printed positions | three joined buttons, the chosen one fully rounded and in the accent |
| battery (cells) | ten dots | the pill itself fills up to the level, and changes tone while charging |
| date (flap) | two flaps with a seam | a rounded square in the accent tone with the day and the date |
| alarm | a small clock face with a mark on the rim | an alarm icon and the time in a circle |
| words | serif line, no box | the same |
| dock | dotted circles and a pill of dots | two round keys and a search pill. this departs from the dock the owner fixed on 12-13; see "open" |

**Colour.** Every colour is a Material role (surface containers, primary, primary container, secondary container, and their "on" colours). The mock has three built-in sets and, on the owner's machine, eight of his own wallpapers cut to phone shape with their roles worked out by `matugen` (tonal spot and neutral). Those pictures and the list live in `refs/walls/` and are not in the repo; without them the mock shows only the built-in three. A picture gets a flat dark layer over it, darker when its top is bright, so the clock and the serif line stay readable.

**On Android** the same roles are available without any permission from Android 12 on, as the system's dynamic colour resources (`@android:color/system_accent1_*`, `system_neutral1_*` and so on), which follow the wallpaper the user has set. Showing the wallpaper behind the home is a window setting of the launcher. Neither is built.

**Icons** are Material Symbols Rounded (Apache 2.0), copied into the file as outlines. The clock uses Inter Tight Black, which is in `design/fonts/` for the mock and not in the app yet.

## rules the instruments share (first version)

The first two rules below are gone since the owner's verdict: no lamps, and no legends above the widgets. The rest still hold in the current version.

- **A lamp means live.** A small dot beside the legend, lit in the accent only while the thing is live: music playing, a message unread, an alarm set.
- **Legends are printed outside the control**, lowercase, small. As on the T 1000.
- **A key is a round key with its legend under it.** Apps, torch and timer are the same object.
- **The accent is only for now, live or on.** The needle, the playhead, the current hour, a lit key, a lamp.
- **Nothing is ever an empty box.** No "+" slots outside edit mode. A widget with nothing new shows the last real thing in grey.
- **No instruction is written inside a widget.**
- **One hero:** the dot clock in the display. Hours bright, minutes quieter.
- The display lights up column by column when the home opens.

## the sets

The instruments on the same 4-column grid, five ways. A set is a whole face; the user chooses one.

- **radio:** band, dial, range, torch, timer, counter with its line, four app keys.
- **tuner:** bands, dial, range, torch, timer, four app keys.
- **desk:** the serif line under the clock is the owner's own words. flap, alarm, cells, meter, dial, four app keys.
- **board** (12-21): board, month, tasks, four app keys.
- **pocket** (12-21): only keys. the next event as one printed line, four people, then weather, alarm, torch and timer, then four app keys. Most of the wallpaper stays free.

## checked

`design/test/instruments.check.js` drives the current version in Chrome: every tap and every drag in all five sets, the live pill (every kind it can show, its three message modes, the split, the small display), the options sheet opened by a hold on the wallpaper and on the pill, the four clocks and the three ways to colour, 128 checks, all pass (2026-12-21). It also checks that nothing sticks out of the phone or sits under the dock, that no lamp, legend or glow is left anywhere on the page, and that the console has no errors. `design/test/instruments-material.check.js` does the same for the material version, 44 checks, all pass. How to run them is written at the top of each file. The first version passed its own 38 checks before it was frozen.

## how the choices are reached (mock, 2026-12-21, not yet seen by the owner)

The owner ran the app and found that the options (a hold, then one sheet holding everything, then a list of widget names) hid what had been built and were bad to use. Other launchers were looked at:

- Pixel, OnePlus and the first Nothing Launcher: a hold on empty space gives a small menu of about three entries (widgets, wallpaper and style, home settings), each with its own screen.
- Everywhere, a widget is chosen from a list where it is shown as it will look, then placed. Its size is changed afterwards on the widget itself.
- iOS: a hold starts editing, a plus opens a gallery of widgets drawn as they are.
- Nothing OS 5: a hold on a widget opens that widget's own settings.
- A hold is a hidden gesture. Without something visible that points to it, people do not find it.

What the mock does now (`design/instruments.html`; the state before is `design/instruments-v4.html`):

- **A hold on the wallpaper gives a menu of three:** instruments, look, the pill. A line above the dock says "hold anywhere to change the home" until the first hold.
- **Instruments is a gallery.** Every instrument is drawn at its real size and working. A tap puts it on the home. One that is already there is dimmed.
- **Look keeps the home in view.** The home shrinks to half and stays above the sheet while the set, the clock and the colours are chosen, so each choice is seen at once.
- **A hold on a widget gives that widget's choices:** the same thing at another size (the weather key, the range pill, the meter), or off the home.
- The home is one grid of four columns. A set is a list of instruments that the grid lays out.

Not in the mock: moving a widget by dragging. In the app this exists in edit mode.

Checked by `design/test/instruments.check.js`, 134 checks.

## in the app (2026-12-21, not yet run on a phone)

The owner asked for all of it to be built. What was written, and where:

| part | file | notes |
|---|---|---|
| dot font, small digits, pictures | `src/lib/dots.ts` | shared by the clock, the keys and the pill |
| kinds, sizes, the five sets, the grid | `src/lib/widgets.ts` | a set is a layout on the same 4 by 4 grid as before, so edit mode still works on it |
| what each instrument shows | `src/lib/instr.ts` | pure functions: the day, coming up, the month, weather, a signature per widget |
| the instruments | `src/ui/Instruments.tsx` | every kind at every size |
| the four clocks and the top of the home | `src/ui/Clock.tsx` | |
| the live pill | `src/lib/pill.ts`, `src/ui/Pill.tsx` | |
| the options sheet | `src/ui/Options.tsx` | |
| colours from the wallpaper | `src/lib/theme.ts`, `AppListModule.getWallColors` | Android 12 and later. the named roles since Android 14; on 12 and 13 the nearest tones of the palettes stand in |
| weather | `src/lib/weather.ts` | see below |
| battery, next alarm, volume, calendar, place | `AppListModule.kt` | |
| what other apps are doing | `NotifService.liveList` | ongoing notifications: a call, a route, a download, a stopwatch or recording, an Android 16 live update |

How the mock's ideas map onto the app:

- **A kind and a size is an instrument.** The day is the band at 4x1 and the bands at 4x2. Weather is the sky key at 1x1, the range at 2x1, the meter at 2x2. The timer is a key at 1x1 and the wind-up ring at 2x2. Messages are the counter at 1x1 and the line at 3x1. The date is the flap at 1x1 and the month at 2x2.
- **A set is a starting layout.** Choosing one replaces the layout. A layout the user changed is kept as "yours" and can be chosen again.
- **Apps are a row of four keys right under the last row that holds something.** With a row to spare (desk, pocket) there are two rows, so all eight saved apps show.
- **A hold on the wallpaper opens the options**, and the options have "edit the home" and "more settings". Before, the hold started edit mode directly.
- **The top of the home is the clock and one serif line.** The live headline is gone: live things are in the pill. A short notice ("timer · 5 min") takes the serif line for a moment.

Decisions an agent made while building, for the owner to confirm or change:

- **Weather comes from open-meteo.com**, only while the location switch is on. The place is rounded to one decimal (about 11 km) before it is sent. Its free service is for non-commercial use and asks for a credit line; a paid app needs their paid plan or another source. The source is one function, `fetchWeather`.
- **The calendar is read with a new permission** (`READ_CALENDAR`), asked for on the first tap on the day scale or the board. Only names and times are read, and nothing is kept.
- **The four people are the four contacts used most**, filled in once the contacts may be read. There is no way yet to choose a different person for one key.
- **A code from a message** is looked for in the newest message (four to eight digits near the word otp, code, pin or the like) and shown for half a minute.
- **The timer cannot be stopped or lengthened from the pill**, because it runs in the clock app. The pill's key opens the clock.
- **Winding the timer** reads the minutes straight from where the finger is. It does not stop at the top as the mock does.
- A stopwatch or timer notification from the clock app and dotflo's own timer can both show in the pill for the same timer. Not handled.

Not built: the fader's and the selector's place in a set (they can be added in edit mode), choosing a person, light-theme tuning of the picture's dimming, a match score as its own kind (it would arrive as a live update), the flip of the flap date at midnight.

Checked: `npm run check` (type-check, lint with no errors, 81 tests). The tests draw every kind at every size with full data, with nothing known, and while dragged; the four clocks; the pill quiet, live, split and whole; both pages of the options. The Kotlin was written against the installed SDK (every Android name was looked up in `android-36/android.jar`) but has not been compiled.

## open

- Which choices are worth building and keeping in the app, given "few options that are each finished".
- The defaults: which set, which clock, which colours a new user sees first.
- Whether a user can also change single instruments inside a set (edit mode exists in the app for the older widgets), or only choose a whole set.
- A hold on the wallpaper opens the options, in the mock and now in the app, with "edit the home" inside. Before, the hold started edit mode directly. To confirm.
- Where tasks come from. The app has no list of its own yet.
- Whether any piece of the material version should come back into the current one (the wavy music line, the keys that change shape, the filled battery pill).
- Widgets with no body on a busy wallpaper.
- Events on the band need calendar permission. What it shows without it is drawn (the bare scale) but not decided.
- How this meets edit mode (add, move, resize), which exists in the app for the older widgets.
- Light theme. The mock is dark only.

## changes of 2026-12-22 (the app is ahead of the mock here)

- the clock is a widget (`clock`, sizes 2x1, 4x1, 4x2). the fixed hero above the grid is gone.
- the grid is 4 by 6. on the home a cell is 66 with gaps of 16; each instrument is drawn for 76 and 8 and scaled to fit.
- clocks: dots and flip (two panels). cut and hands were dropped after the clock research (`docs/research/clocks.md`).
- apps are tiles above the dock; widgets get the rows the apps leave.
- the hold card, the wallpaper chooser, the widgets list opening at once: see `CLAUDE.md` section 1a.
- `design/instruments.html` does not have these yet.
