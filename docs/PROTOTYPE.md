# the prototype

`design/braun.html` is the current prototype. The React Native app does not have this design yet: it was ported from `design/braun-app.html` (described in `docs/PROTOTYPE-app.md`), and its first-run flow is prototyped in `design/setup.html`. Open it in Chrome and use the mouse like a finger. `braun-v1.html` to `braun-v9.html` are frozen earlier steps and are not edited.

All data is fake. Nothing talks to a phone. The page needs an internet connection for icon fonts. It has only been checked in Chrome on Linux with a mouse, plus a scripted run of 80 checks made with real tap, hold, swipe and drag events (2026-12-20, `design/test/taps.html.part`). Nobody has used it with a thumb on a phone.

**The rule this version was built to:** nothing on screen is only for show. Every visible thing answers a tap. Holds and swipes are extra ways to do something a tap can also reach.

The page shows a 360 by 800 phone on the left. On the right: one button per display, and `light / dark`, `new message`, `first run`.

## how the code is laid out

One file, plain JavaScript, in sections marked by comments: data, state (`S`), markup, the dot field, drawing the home, opening an app, app list and search, menus, sheets, full pages, the action table (`ACT`), touch handling, the clock tick.

- All state lives in the object `S`.
- Every tappable element carries `data-act` (and often `data-v`). One click handler looks the action up in `ACT`. To add a behaviour, add an entry to `ACT` and put `data-act` on the element.
- Widgets live in `S.wid` as `{k: kind, c: column, r: row, w: width, h: height, l: level}` on a 4 by 4 grid. `KIND` lists the sizes each kind can take, `FLD` the dot field for each kind and size, and each function in `WID` returns `{on, mid, hot, label, icon, lit, t}` for one widget. The headline texts are in `HEAD`.
- Editing the home: `free`, `spot`, `place` and `drop` decide where a widget can go; `wsheet` and `picker` are the two edit sheets.
- Each full page is a function in `PAGES` returning `{h: [headline, second line], b: body html, f: footer html}`.

## home screen

The home is a grid, four columns wide, in the way Nothing OS and Minimaa lay theirs out, drawn in our language.

From top to bottom: the headline, a widget area of 4 by 4 cells (each cell 76 by 76, gaps of 8), eight app circles in two rows, the dock.

| element | tap | hold | swipe |
|---|---|---|---|
| headline | opens whatever it is showing: the message, the clock (timer), the music app, or the month | | |
| small label, top right | same as the headline. only visible when something is live | | |
| a widget | opens its full page, or does its one action (torch, timer, play) | menu: its actions, then `edit home` | left or right: its next level (weather, day) |
| the music disc | play or pause | menu: previous, next, open spotify, `edit home` | left or right: next or previous song |
| app circle | opens the app | menu: app shortcuts, `change app`, `remove`, `app info` | |
| empty slot (`+`) | opens the app list to pick an app for that slot | | |
| dock circle | opens the app | same menu as apps | |
| dock pill | calm: search with the keyboard up. live: opens the pill into a panel with keys | | left or right: the next live thing |
| empty space | | edit the home | up: all apps. down: messages |

Ten apps are on the home: eight circles and two in the dock.

Hold times: 380ms on apps and widgets, 420ms on apps in the list, 520ms on empty space.

**The headline follows what is live.** Priority: unread message, else running timer, else playing music, else the date. This can be switched off in settings, and then it always shows the date.

**Up and down always belong to the home.** A swipe that starts on a widget still opens the app list or messages if it goes up or down. Inside a widget only sideways swipes count. Reason: a launcher whose widget stacks change on a vertical flick got exactly this complaint (Android Authority, Action Launcher).

## widgets

Four sizes: 1x1 is a circle, 2x1 a pill, 2x2 a square (music: the disc), 4x2 a wide tile. Inside every widget: the value on top (dots, or one icon), a one-line label under it in 11px mono when there is room. Dot states are the same four as before (off, grey, lit, accent).

| widget | sizes | what it shows | tap | levels (swipe sideways) |
|---|---|---|---|---|
| time | 2x1, 2x2, 4x2 | 2x2: hours over minutes. 2x1 and 4x2: `hh:mm` in one line; 4x2 is the hero | clock page | |
| weather | 1x1, 2x1, 2x2 | 2x2: a sun in dots, "27° clear". smaller: the temperature as a dot readout | weather page | now, high today, tomorrow |
| day | 2x2, 4x2 | 2x2: dots fill as the time passes, the current dot is the accent. 4x2: four rows at once (year, month, week, today), only today's current dot is the accent | today page | today, week, month, year (2x2 only) |
| month | 2x2 | one dot per day in seven columns; past lit, today accent, future grey | month page | |
| tasks | 2x2 | one row per task (first five); done lit, next has an accent marker | today page | |
| music | 1x1, 2x2 | 2x2: the disc (tick marks, play or pause, an arm that follows the song, the title). 1x1: play or pause | play or pause | next or previous song |
| message | 2x1, 2x2 | 2x2: an envelope with an accent block when unread. 2x1: the unread count in accent dots and the sender | the reply sheet, or messages | |
| torch | 1x1, 2x1 | a torch icon; the whole shape fills with the accent while it is on | on or off | |
| timer | 1x1, 2x1 | idle: an icon (1x1) or `05:00` and "timer" (2x1). running: the time left in accent dots | idle: starts the last length (5 min by default). running: clock page | |

Hold a timer for 5, 10 or 25 minutes, stop, and `open clock`.

Default home: time 2x2, weather 2x2, music disc 2x2, message 2x1, torch 1x1, timer 1x1. The grid is full.

Without notification access, the message widget and the disc say "access is off"; tapping either opens the permission sheet.

## editing the home

Ways in: hold an empty spot; hold a widget and choose `edit home` (it opens with that widget's sheet); `edit` in settings.

While editing:
- The headline says "Edit home / tap or drag". The apps dim and do not respond. Swipes do nothing.
- Every widget gets a thin ring. Every free cell shows a dotted square with `+`.
- The dock turns into the edit bar: settings (left), `done` (middle), add a widget (right).
- **Tap a widget:** its sheet. The sizes it can take are drawn as shapes (circle, pill, square, wide); the current one is filled; a size with no room anywhere is greyed out. Below: `move`, `change`, `remove`.
- **Size:** keeps the top-left corner when it fits, otherwise goes to the nearest free place.
- **Move:** the free cells turn the accent colour and the headline says "Move the weather / tap a free spot". A tap on a free cell puts the widget there. No room shows "No room / for a 2x2 there".
- **Drag** (shortcut for move): drop on a free place, or on a widget of the same size to swap. Anything else snaps back with "No room".
- **Change:** the picker, and the chosen widget takes this one's place.
- **Tap a free cell, or `+` in the edit bar:** the picker. One row per widget with its sizes as shapes; sizes that fit nowhere are greyed out. The new widget goes to the tapped cell, or the nearest place it fits.
- `done`, or Escape on a keyboard, ends editing.

Nothing reflows on its own. A widget never pushes another one away; that is the part of iPhone's edit mode reviewers call chaotic.

## full pages

Each slides up over the home, has the two-line headline, a scrolling body and a footer with one action and a close button. Swiping down or the close button returns home.

- **clock:** alarms with on and off, timer of 5, 10 or 25 minutes (or stop), `open clock`.
- **weather:** next 12 hours as columns of dots (the current hour in the accent), seven days with a dot bar and high and low, a °C / °F switch.
- **month:** the month as circles (past filled, today accent, future outlined, selected inverted, a small accent dot under days with events). Tapping a day shows its events and puts the first one in the headline. `open calendar`.
- **today:** every task with its name. Tap to tick, the cross removes it, the field at the bottom adds one.
- **messages:** one row per conversation with app, sender, last message and a count. Tapping a row opens its sheet. `clear all`. This page is also what a swipe down on the home opens; it stands in for the notification shade.

## dock pill

A dot display, 26 by 7 dots, the same size and place as before (136 by 54). It shows the one thing that is live, in dots, and goes back to a grille when nothing is.

| state | when | the dots | tap opens a panel with |
|---|---|---|---|
| code | a one-time code arrived (60 s) | the six digits in small accent dots | copy, close |
| message | a message arrived, once | sender (accent) and text scroll through like an LED sign, about three letters a second, cut at 40 letters | reply, mark as read, open chat |
| timer | a timer runs | `mm:ss`, the colon blinks | +1 min, stop, open clock |
| charging | plugged in | a battery that fills, a pulse moving through the empty part, the percent | battery settings |
| music | playing | an equaliser across the pill; the played part lit, the rest grey, the current column accent | previous, play or pause, next, open spotify |
| calm | nothing live | a grille; one accent dot per unread message | (a tap opens search) |

- The order above is the priority. When more than one thing is live, tiny dots on the right edge show how many, and a sideways swipe on the pill moves between them.
- The panel grows out of the pill to the full dock width (324 by 232): the same dots, larger; one line of mono text; round keys; search is always the last key. Tap outside or swipe down closes it. Keys that leave the home (reply, open, search, stop, copy) close it; previous, next, play and +1 min keep it open.
- The `charger` and `otp code` buttons beside the phone fake those two events; `new message` also starts the ticker.

## app list and search

- Opens from the pill (keyboard up) or a swipe up (keyboard down).
- "most used" (four apps), then "all", alphabetical. A letter rail on the right edge jumps to a letter.
- Search finds apps, then contacts, and evaluates sums. If nothing matches, the one result is "search the web".
- Ranking: names starting with the query, then most used.
- Results sit just above the search bar. Enter opens the best one. One app left after two or more letters opens by itself after 450ms.
- Tapping a contact offers `call` and `message`.
- Hold an app: `rename` or `hide`. Hidden apps leave the list, search and the home; "hidden · n" at the end of the list, or the row in settings, brings them back.
- The on-screen keyboard is a stand-in for the system keyboard.

## sheets

- **message:** sender, app, the messages, a reply field, `open chat`, `mark as read`. Sending removes the conversation and shows "Sent / to name" for a moment.
- **settings** (the left button of the edit bar, or the round button next to search in all apps): edit the home, theme, accent, 24 or 12 hour clock, °C or °F, headline shows what is live, messages and music, home app, hidden apps.
- **widget sheet** and **picker**: see editing the home.
- **permission:** one paragraph on why notification access is needed, `not now` and `allow`. Shown only when the user touches something that needs it.
- **home app:** "Make dotflo your home?", `later` and `make it home`.

## first run

No wizard. The `first run` button resets to what a new user sees: the real home, the widgets working, eight empty `+` circles, and the headline "Pick your apps / tap a circle". After two apps are picked, the home-app sheet appears once and can be dismissed. Notification access is asked only when the user taps the message widget or the disc. Basis: see "first run" in `features-research.md`.

## known gaps

- No folders, no second home page. Apps cannot be dragged; they are changed through their hold menu.
- Alarms and timers are stand-ins; the real app would hand these to the clock app or its own service.
- The messages page is not the system notification shade. A real launcher would open the system shade on swipe down and keep this page for conversations.
- Only five tasks fit in the tasks widget; names are on the today page.
- The edge panel (volume, sound mode, more apps) is not built. The torch is now a widget.
- Weather, calendar, contacts and usage numbers are invented.

## what is backed by evidence

Research means other launchers do it or Android documents it. Nothing has been tested with users.

| feature | basis |
|---|---|
| most used first; search across apps, contacts, sums; auto-open on one match | research: KISS, Kvaesitso, Olauncher |
| hide and rename apps; letter rail | research: common; Niagara |
| read and reply on home | research: Niagara; Android mechanism checked |
| hold an app for shortcuts | research: Pixel launcher, Lawnchair |
| hold empty space to edit the home; a widget sheet with sizes as shapes; drag to move | research: Nothing launcher, Pixel launcher, iPhone (iOS 18 size shapes in the hold menu) |
| a visible way to settings and editing besides holding | research: NN/g, hidden gestures are shortcuts and need a visible path |
| four sizes, mixed on one grid; a bigger widget shows more rather than the same thing larger | research: Nothing OS, Minimaa, Android widget guidelines |
| sideways swipe for levels, up and down kept for the home | research: Nothing (swipe inside a widget), a complaint about Action Launcher's vertical stacks |
| torch from the home | Android: `CameraManager.setTorchMode` needs no camera permission (Android docs; Google's Ian Lake) |
| first run without a wizard, permission asked in context | research: Olauncher, Kvaesitso, and complaints about bare or long first runs |
| swipe on the disc for the next song | research: Paper Launcher ships it |
| a full page behind each display | reasoning: a tap that did nothing was the main complaint about the previous version; pages in the home's style are what Paper does |
| widgets on a grid with apps below | owner's decision (2026-12-20), after Nothing OS and Minimaa |
| the 4 by 4 widget area, the default six widgets, which sizes each kind takes, the day rows, torch and timer as widgets | an agent's choice; not confirmed |
| the three dock behaviours | an agent's proposals; not yet accepted or rejected one by one |
| the pill as a live dot display that opens into a panel; which things count as live and their order | owner asked for a dynamic pill (2026-12-20); the form is an agent's choice. idea seen in research: a "dynamic island" pill for codes, charging, timers |
| reading a one-time code from notifications | Android: needs notification access, like messages |

## how to check a change

Render the page and look at it:

```
(cat design/braun.html; echo '<script>T.page("weather")</script>') > /tmp/t.html
google-chrome-stable --headless=new --disable-gpu --hide-scrollbars --window-size=432,872 \
  --virtual-time-budget=4000 --screenshot=/tmp/out.png file:///tmp/t.html
```

The page exposes `window.T`: `T.S` (state), `T.set({...})` changes state and redraws, `T.open(show, withKeyboard)`, `T.page(name)`, `T.settings()`, `T.note(i)`, `T.prime()`, `T.hold('whatsapp')`, `T.menuTile(i)`, `T.edit(i)`, `T.done()`, `T.wsheet(i)`, `T.picker({c, r})`, `T.home()` (redraw after changing `S.wid`), `T.newMsg()`, `T.firstRun()`, and `T.p` is the phone element (toggle the `dark` class).

To test behaviour, dispatch real `pointerdown`, `pointerup` and `click` events on elements and assert on `T.S`.
