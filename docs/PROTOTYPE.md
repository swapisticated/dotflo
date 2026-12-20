# the prototype

`design/braun.html` is the current prototype. Open it in Chrome and use the mouse like a finger. `braun-v1.html` to `braun-v7.html` are frozen earlier steps and are not edited.

All data is fake. Nothing talks to a phone. The page needs an internet connection for icon fonts. It has only been checked in Chrome on Linux with a mouse, plus a scripted run of 31 checks made with real tap, hold and swipe events (2026-12-20, `design/test/taps.html.part`). Nobody has used it with a thumb on a phone.

**The rule this version was built to:** nothing on screen is only for show. Every visible thing answers a tap. Holds and swipes are extra ways to do something a tap can also reach.

The page shows a 360 by 800 phone on the left. On the right: one button per display, and `light / dark`, `new message`, `first run`.

## how the code is laid out

One file, plain JavaScript, in sections marked by comments: data, state (`S`), markup, the dot field, drawing the home, opening an app, app list and search, menus, sheets, full pages, the action table (`ACT`), touch handling, the clock tick.

- All state lives in the object `S`.
- Every tappable element carries `data-act` (and often `data-v`). One click handler looks the action up in `ACT`. To add a behaviour, add an entry to `ACT` and put `data-act` on the element.
- Each widget is a function in `WID` returning `[lit dots, grey dots, accent dots, label]`. The headline texts are in `HEAD`.
- Each full page is a function in `PAGES` returning `{h: [headline, second line], b: body html, f: footer html}`.

## home screen

The home is a grid, four columns wide, in the way Nothing OS and Minimaa lay theirs out, drawn in our language.

From top to bottom: the headline, four widgets (each two columns by two rows, 160 by 160), eight app circles in two rows, the dock.

| element | tap | hold | swipe |
|---|---|---|---|
| headline | opens whatever it is showing: the message, the clock (timer), the music app, or the month | | |
| small label, top right | same as the headline. only visible when something is live | | |
| a widget | opens its full page | menu: `change widget` | |
| the music disc | play or pause | menu: previous, next, open spotify, `change widget` | left or right: next or previous song |
| app circle | opens the app | menu: app shortcuts, `change app`, `remove`, `app info` | |
| empty slot (`+`) | opens the app list to pick an app for that slot | | |
| dock circle | opens the app | same menu as apps | |
| dock pill | search with the keyboard up | | |
| empty space | | settings | up: all apps. down: messages |

Ten apps are on the home: eight circles and two in the dock.

Hold times: 380ms on apps and widgets, 420ms on apps in the list, 520ms on empty space.

**The headline follows what is live.** Priority: unread message, else running timer, else playing music, else the date. This can be switched off in settings, and then it always shows the date.

## widgets

Each widget is a small dot display, 15 dots wide. Dot states are the same four as before (off, grey, lit, accent). Any of the four spots can hold any widget; hold a widget and choose `change widget`.

| widget | dots | label under the dots | full page |
|---|---|---|---|
| time | hours over minutes, 15 rows, no label. minutes over seconds while a timer runs | | clock |
| weather | a sun | temperature and sky | weather |
| day | dots fill as the day passes; the current dot is the accent | "% of today" | today |
| month | one dot per day in seven columns; past lit, today accent, future grey | month, days left | month |
| tasks | one row per task (first five): a marker and a bar; done lit, next has an accent marker | "n of m done" | today |
| music | not dots: a round disc with tick marks, a play or pause button, an arm that follows the song, the song title | | (opens the music app from the headline or the menu) |
| message | an envelope; an accent block when unread | sender and count | messages, or the reply sheet when there is one conversation |

Default set: time, weather, music, message.

Without notification access, the message widget says "tap to allow" and the disc says "access is off"; tapping either opens the permission sheet.

## full pages

Each slides up over the home, has the two-line headline, a scrolling body and a footer with one action and a close button. Swiping down or the close button returns home.

- **clock:** alarms with on and off, timer of 5, 10 or 25 minutes (or stop), `open clock`.
- **weather:** next 12 hours as columns of dots (the current hour in the accent), seven days with a dot bar and high and low, a °C / °F switch.
- **month:** the month as circles (past filled, today accent, future outlined, selected inverted, a small accent dot under days with events). Tapping a day shows its events and puts the first one in the headline. `open calendar`.
- **today:** every task with its name. Tap to tick, the cross removes it, the field at the bottom adds one.
- **messages:** one row per conversation with app, sender, last message and a count. Tapping a row opens its sheet. `clear all`. This page is also what a swipe down on the home opens; it stands in for the notification shade.

## dock pill

The grille is 12 by 4 dots. Top row: one accent dot per unread message. Lower rows move while music plays.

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
- **settings** (hold empty space): theme, accent, 24 or 12 hour clock, °C or °F, headline shows what is live, messages and music, home app, hidden apps.
- **widget picker** (hold a widget, `change widget`): the seven widgets as chips.
- **permission:** one paragraph on why notification access is needed, `not now` and `allow`. Shown only when the user touches something that needs it.
- **home app:** "Make dotflo your home?", `later` and `make it home`.

## first run

No wizard. The `first run` button resets to what a new user sees: the real home, the widgets working, eight empty `+` circles, and the headline "Pick your apps / tap a circle". After two apps are picked, the home-app sheet appears once and can be dismissed. Notification access is asked only when the user taps the message widget or the disc. Basis: see "first run" in `features-research.md`.

## known gaps

- No folders, no second home page.
- Alarms and timers are stand-ins; the real app would hand these to the clock app or its own service.
- The messages page is not the system notification shade. A real launcher would open the system shade on swipe down and keep this page for conversations.
- Only five tasks fit in the tasks widget; names are on the today page.
- The edge panel (volume, sound mode, torch) is not built.
- Weather, calendar, contacts and usage numbers are invented.

## what is backed by evidence

Research means other launchers do it or Android documents it. Nothing has been tested with users.

| feature | basis |
|---|---|
| most used first; search across apps, contacts, sums; auto-open on one match | research: KISS, Kvaesitso, Olauncher |
| hide and rename apps; letter rail | research: common; Niagara |
| read and reply on home | research: Niagara; Android mechanism checked |
| hold an app for shortcuts; hold empty space for settings | research: Pixel launcher, Lawnchair |
| first run without a wizard, permission asked in context | research: Olauncher, Kvaesitso, and complaints about bare or long first runs |
| swipe on the disc for the next song | research: Paper Launcher ships it |
| a full page behind each display | reasoning: a tap that did nothing was the main complaint about the previous version; pages in the home's style are what Paper does |
| widgets as a grid of 2 by 2 dot displays with apps below | owner's decision (2026-12-20), after Nothing OS and Minimaa |
| which four widgets are the default, and that any spot can hold any widget | an agent's choice; not confirmed |
| timer shown in the time display | an agent's addition; not researched |
| the three dock behaviours | an agent's proposals; not yet accepted or rejected one by one |

## how to check a change

Render the page and look at it:

```
(cat design/braun.html; echo '<script>T.page("weather")</script>') > /tmp/t.html
google-chrome-stable --headless=new --disable-gpu --hide-scrollbars --window-size=432,872 \
  --virtual-time-budget=4000 --screenshot=/tmp/out.png file:///tmp/t.html
```

The page exposes `window.T`: `T.S` (state), `T.set({...})` changes state and redraws, `T.open(show, withKeyboard)`, `T.page(name)`, `T.settings()`, `T.note(i)`, `T.prime()`, `T.hold('whatsapp')`, `T.menuTile(i)`, `T.pickWidget(i)`, `T.newMsg()`, `T.firstRun()`, and `T.p` is the phone element (toggle the `dark` class).

To test behaviour, dispatch real `pointerdown`, `pointerup` and `click` events on elements and assert on `T.S`.
