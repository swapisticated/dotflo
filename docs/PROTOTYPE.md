# the prototype

`design/braun.html` is the current prototype. Open it in Chrome and use the mouse like a finger. `braun-v1.html` to `braun-v6.html` are frozen earlier steps and are not edited.

All data is fake. Nothing talks to a phone. The page needs an internet connection for icon fonts. It has only been checked in Chrome on Linux with a mouse, plus a scripted run of 52 taps, holds and swipes (2026-12-20). Nobody has used it with a thumb on a phone.

**The rule this version was built to:** nothing on screen is only for show. Every visible thing answers a tap. Holds and swipes are extra ways to do something a tap can also reach.

The page shows a 360 by 800 phone on the left. On the right: one button per display, and `light / dark`, `new message`, `first run`.

## how the code is laid out

One file, plain JavaScript, in sections marked by comments: data, state (`S`), markup, the dot field, drawing the home, opening an app, app list and search, menus, sheets, full pages, the action table (`ACT`), touch handling, the clock tick.

- All state lives in the object `S`.
- Every tappable element carries `data-act` (and often `data-v`). One click handler looks the action up in `ACT`. To add a behaviour, add an entry to `ACT` and put `data-act` on the element.
- Each display is a function in `FACES` returning `[lit dots, grey dots, accent dots, headline, second line]`.
- Each full page is a function in `PAGES` returning `{h: [headline, second line], b: body html, f: footer html}`.

## home screen

| element | tap | hold | swipe |
|---|---|---|---|
| headline | opens the full page of the current display | | |
| small label, top right | next display | | |
| dot field | depends on the display, see below | | left or right: next or previous display |
| music disc | play or pause | menu: previous, next, open spotify | left or right: next or previous song |
| song title | opens the music app | | |
| tray app | opens the app | menu: app shortcuts, `change app`, `remove`, `app info` | |
| tray | | | left or right: the other page of four apps |
| two dots under the tray | the other page of four apps | | |
| empty slot (`+`) | opens the app list to pick an app for that slot | | |
| dock circle | opens the app | same menu as tray apps | |
| dock pill | search with the keyboard up | | |
| empty space | | settings | up: all apps. down: messages |

The tray holds eight apps on two pages. With the two dock circles that is ten apps on the home.

Hold times: 380ms on apps and the disc, 420ms on apps in the list, 520ms on empty space.

## the seven displays of the dot field

| display | dots | headline | tap on the dots | full page |
|---|---|---|---|---|
| time | hours over minutes. while a timer runs: minutes over seconds counting down | weekday / date, or "Timer / time left" | opens the page | clock |
| weather | a sun | temperature and sky / place | opens the page | weather |
| day | dots fill as the day passes, about 3 minutes each; the current dot is the accent | "% of today / time left" | opens the page | today |
| month | each day a 2 by 2 block; past lit, today accent, future grey | month / days left | opens the page | month |
| tasks | one row per task (first five): marker and a bar for effort; done lit, next has an accent marker | "n of m done / next: name" | on a row: tick or untick. elsewhere: opens the page | today |
| music | moving bars, a progress line with an accent playhead | song / artist or "paused" | play or pause | (headline opens the music app) |
| message | an envelope; one accent block per conversation, up to two | newest sender, "+n" if more / last message | one conversation: its sheet. several: the page | messages |

**Automatic switching.** When something live changes, the field moves to: unread message, else running timer, else playing music, else time. It does not move on its own otherwise, so a display the user swiped to stays. Can be turned off. Displays can be switched off one by one in settings; time cannot.

Without notification access, message and music show "tap to allow" and a tap opens the permission sheet.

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
- **settings** (hold empty space): theme, accent, 24 or 12 hour clock, °C or °F, automatic switching, messages and music, which displays are on, home app, hidden apps.
- **permission:** one paragraph on why notification access is needed, `not now` and `allow`. Shown only when the user touches something that needs it.
- **home app:** "Make dotflo your home?", `later` and `make it home`.

## first run

No wizard. The `first run` button resets to what a new user sees: the real home, the time display working, an empty tray of `+` circles, and the headline "Pick your apps / tap a circle". After two apps are picked, the home-app sheet appears once and can be dismissed. Notification access is asked only when the user taps the message or music display, the disc or the song title. Basis: see "first run" in `features-research.md`.

## known gaps

- One page of the tray can look empty next to a full one; no folders.
- Alarms and timers are stand-ins; the real app would hand these to the clock app or its own service.
- The messages page is not the system notification shade. A real launcher would open the system shade on swipe down and keep this page for conversations.
- Task names longer than the row are cut with an ellipsis; only five tasks fit in the dot display.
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
| the dot field, its displays, automatic switching | owner's idea and decision; not researched |
| two tray pages | an agent's choice to get past six apps; not researched, not confirmed by the owner |
| timer shown in the time display | an agent's addition; not researched |
| the three dock behaviours | an agent's proposals; not yet accepted or rejected one by one |

## how to check a change

Render the page and look at it:

```
(cat design/braun.html; echo '<script>T.page("weather")</script>') > /tmp/t.html
google-chrome-stable --headless=new --disable-gpu --hide-scrollbars --window-size=432,872 \
  --virtual-time-budget=4000 --screenshot=/tmp/out.png file:///tmp/t.html
```

The page exposes `window.T`: `T.S` (state), `T.go(n)` picks a display, `T.set({...})` changes state and redraws, `T.open(show, withKeyboard)`, `T.page(name)`, `T.settings()`, `T.note(i)`, `T.prime()`, `T.hold('whatsapp')`, `T.menuDisc()`, `T.newMsg()`, `T.firstRun()`, and `T.p` is the phone element (toggle the `dark` class).

To test behaviour, dispatch real `pointerdown`, `pointerup` and `click` events on elements and assert on `T.S`.
