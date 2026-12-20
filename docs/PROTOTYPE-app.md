# the prototype the app was ported from

This describes `design/braun-app.html`, the version of the prototype that the React Native app in this repo implements (Deepesh's port, pull request #1, 2026-12-20). `design/braun-app-base.html` is how it looked when that work started. The newer design (widget grid, edit mode, the live pill) is in `design/braun.html` and `docs/PROTOTYPE.md`; it is not in the app yet. In the text below, `design/braun.html` means `design/braun-app.html`.

`design/braun.html` is the current prototype. Open it in Chrome and use the mouse like a finger. `braun-v1.html` to `braun-v6.html` are frozen earlier steps and are not edited.

All data is fake. Nothing talks to a phone. The page needs an internet connection for icon fonts. It has only been checked in Chrome on Linux, with a mouse.

The page shows a 360 by 800 phone on the left and notes plus test buttons on the right: one button per face, `light / dark`, `new message`, `first run`.

## state the prototype keeps

- which face the dot field shows
- music playing or paused
- unread message count (starts at 2, from "maya")
- whether notification access is "granted"
- tray apps (4 slots) and dock apps (2 slots)
- per-app use counts, hidden apps, renamed apps
- theme and accent
- tasks (add, tick, remove), the chat thread with maya

## home screen

| element                       | tap                                      | hold                                                    | swipe                                |
| ----------------------------- | ---------------------------------------- | ------------------------------------------------------- | ------------------------------------ |
| dot field                     | depends on the face, see below           |                                                         | left or right: next or previous face |
| music disc                    | play or pause                            |                                                         |                                      |
| tray app                      | opens the app                            | menu: app shortcuts, `change app`, `remove`, `app info` |                                      |
| empty tray or dock slot (`+`) | opens the app list in "pick an app" mode |                                                         |                                      |
| dock circle (phone, camera)   | opens the app                            | same menu as tray apps                                  |                                      |
| dock pill                     | opens search with the keyboard up        |                                                         |                                      |
| empty space                   |                                          | settings sheet                                          | up: app list without the keyboard    |

Hold times: 380ms on home apps, 420ms on apps in the list, 520ms on empty space.

## the seven faces of the dot field

| face    | dots                                                                                                                                                 | headline                        | tap                               |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | --------------------------------- |
| time    | hours on the first row of digits, minutes on the second                                                                                              | weekday / date                  | next face                         |
| weather | a sun                                                                                                                                                | "27° and clear / in Bangalore"  | next face                         |
| day     | dots fill left to right, top to bottom, as the day passes; each dot is about 3 minutes; the current dot is the accent                                | "% of today / time left"        | next face                         |
| month   | each day is a 2 by 2 block, seven columns starting Monday; past days lit, today accent, future days grey                                             | month / days left               | next face                         |
| tasks   | one row per task: a 2 by 2 marker and a bar whose length is the estimated effort; done is lit, the next task has an accent marker, the rest are grey | "n of m done / next: task name" | tapping a row ticks or unticks it |
| music   | bars that move while playing, and a progress line with an accent playhead                                                                            | song / artist, or "paused"      | play or pause                     |
| message | an envelope outline; a 2 by 2 accent block in the corner when unread                                                                                 | sender / last message           | opens the message sheet           |

**The field changes by itself.** Priority: unread message, then music playing, then time. The user can still swipe to any face. Automatic switching can be turned off in settings. Without notification access, message and music are skipped and the message face says "allow access in settings".

Task names do not fit in the dots, so only the next task's name is visible in the headline. **Hold the tasks face** (450ms) to open the tasks sheet: tick, remove, or add a task (up to five, 40 characters). The bar length of each task now comes from the length of its name, because there is no effort field. This is an agent's proposal; the owner has not seen it.

## dock pill

The pill's grille is 12 by 4 dots and is alive: the top row lights one accent dot per unread message, and the lower rows move while music plays.

## app list and search

- Opens from the pill (keyboard up) or a swipe up (keyboard down).
- Headline: "All apps / n installed", or "Search / best match" while typing.
- First section "most used": the four apps opened most. Then "all", alphabetical.
- A letter rail on the right edge: drag along it to jump to that letter.
- Typing filters apps by name. Search also finds contacts, and evaluates simple sums ("12\*4" gives "= 48").
- Results are ranked: names that start with the query first, then by how often the app is used.
- While searching, results sit just above the search bar, near the thumb. The best match is inverted.
- Enter opens the best match. If exactly one app is left after two or more letters, it opens by itself after 450ms.
- Hold an app: `rename` or `hide`. Hidden apps leave the list and search; a "hidden · n" button at the end of the list shows them and lets you bring them back.
- The on-screen keyboard in the prototype is a stand-in. The real app uses the system keyboard.

## message sheet

Tap the message face while there is an unread message. A sheet shows the sender, the app, the messages, a reply field, `open chat` and `mark as read`. Sending clears the unread count, shows "Sent / to maya" in the headline for a moment, and the field moves on to the next thing by priority.

## settings sheet

Hold an empty spot. Rows: theme (dark or light), accent (five colours), display changes by itself (on or off), messages and music (on or off; this stands for notification access).

## opened apps

Opening an app (tap, search, a shortcut, `open chat`, `app info`) plays the ink circle, then shows a stand-in screen. On a phone dotflo hands over to the real app. The stand-in has a thin bar at the bottom: swipe it up, or press Esc, to go home. Only the bar takes a gesture there.

| opened from                             | stand-in shows                                                                                                                                                              |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| whatsapp, or the maya shortcut          | the thread with maya, and a reply field. Messages sent from the home sheet appear here. Using `new message` while the chat is open adds a bubble instead of an unread count |
| a person in search, or a phone shortcut | `maya / phone`, "calling…", then a timer after two seconds, and an end button                                                                                               |
| a sum in search                         | `= 48 / 12*4`                                                                                                                                                               |
| `app info`                              | use count, `open`, and `hide from the list`                                                                                                                                 |
| any other app or shortcut               | the app's icon and "would run here"                                                                                                                                         |

All stand-ins are an agent's proposal, there to make the flow testable end to end.

## first run

On a browser with nothing saved, the setup plays by itself. The `first run` button forgets everything saved and plays it again. Steps: a welcome; "make it home", which opens a stand-in for Android's own "Choose a home app" dialog (pick dotflo, then `always`; picking the other launcher keeps you on the step); pick four apps for the tray; and a request for notification access, which opens a stand-in for Android's notification access page (a switch, then back). `not now` leaves the launcher fully usable without message and music. The Android dialogs are drawn in Android's style on purpose, not dotflo's.

Closing the page before the end starts the setup again. Nothing is saved until it is finished.

## what is kept between visits

Stored in the browser (`localStorage`, key `dotflo.v1`): theme, accent, automatic switching, notification access, tray and dock apps, hidden apps, renamed apps, use counts, tasks. Read back with checks; a damaged or older copy is dropped piece by piece, and unreadable data starts the setup. Not kept: the face shown, music state, unread count, the chat. Renames are limited to lowercase letters, digits, space, dot and dash, up to 20.

## what is backed by evidence

Research means other launchers do it or Android documents it (see `features-research.md`). Nothing here has been tested with real users.

| feature                                                                     | basis                                                        |
| --------------------------------------------------------------------------- | ------------------------------------------------------------ |
| most used first; search across apps, contacts, sums; auto-open on one match | research: KISS, Kvaesitso, Olauncher                         |
| hide and rename apps                                                        | research: common, and often requested                        |
| letter rail                                                                 | research: Niagara                                            |
| read and reply on home                                                      | research: Niagara does it; Android mechanism checked         |
| hold an app for shortcuts and app info                                      | research: Pixel launcher; Android API checked                |
| hold empty space for settings                                               | research: stock Android and Lawnchair convention             |
| music and messages behind one permission                                    | research: Android documentation                              |
| the dot field and its seven faces                                           | owner's idea, faces chosen by an agent; not researched       |
| automatic face switching and its priority                                   | owner's decision; not researched                             |
| the three dock behaviours                                                   | an agent's proposals; not researched; not yet accepted       |
| what the settings sheet contains                                            | an agent's choice                                            |
| first-run setup                                                             | added by an agent without research                           |
| Android's home-app and notification access dialogs in setup                 | Android documents both; the stand-ins are an agent's drawing |
| tasks sheet (add, tick, remove)                                             | an agent's proposal; not researched                          |
| opened-app stand-ins, chat thread, call screen                              | an agent's proposal; not researched                          |
| keeping state in the browser                                                | an agent's choice, to make the flow testable                 |

## how to check a change

**Flows.** `design/e2e/` holds browser tests for the flows above: first run, chat, call, tasks, search, hide, settings and saved state. They drive the page with the mouse, so holds and swipes are real. From `design/`: `npm install`, `npx playwright install chromium`, `npx playwright test`. This tooling lives only in `design/` and is not part of the prototype.

**Looks.** Render the page and look at it. For a given state, append a script that drives the page and take a screenshot:

```
(cat design/braun.html; echo '<script>T.open(true,true);T.inp.value="ma";T.fill()</script>') > /tmp/t.html
google-chrome-stable --headless=new --disable-gpu --hide-scrollbars --window-size=432,872 \
  --virtual-time-budget=4000 --screenshot=/tmp/out.png file:///tmp/t.html
```

The page exposes a small test handle `window.T`: `T.go(n)` picks a face, `T.st(unread, playing)` sets state, `T.open(show, withKeyboard)`, `T.settings()`, `T.note()`, `T.hold('whatsapp')`, `T.ob(step)`, and `T.p` is the phone element (toggle the `dark` class for the theme). Also `T.app(name)` and `T.leave()` for an opened app, and `T.tasks()` for the tasks sheet.
