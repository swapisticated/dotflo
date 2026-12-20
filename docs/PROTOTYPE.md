# the prototype

`design/braun.html` is the current prototype. Open it in Chrome and use the mouse like a finger. `braun-v1.html` to `braun-v5.html` are frozen earlier steps and are not edited.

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

## home screen

| element | tap | hold | swipe |
|---|---|---|---|
| dot field | depends on the face, see below | | left or right: next or previous face |
| music disc | play or pause | | |
| tray app | opens the app | menu: app shortcuts, `change app`, `remove`, `app info` | |
| empty tray or dock slot (`+`) | opens the app list in "pick an app" mode | | |
| dock circle (phone, camera) | opens the app | same menu as tray apps | |
| dock pill | opens search with the keyboard up | | |
| empty space | | settings sheet | up: app list without the keyboard |

Hold times: 380ms on home apps, 420ms on apps in the list, 520ms on empty space.

## the seven faces of the dot field

| face | dots | headline | tap |
|---|---|---|---|
| time | hours on the first row of digits, minutes on the second | weekday / date | next face |
| weather | a sun | "27° and clear / in Bangalore" | next face |
| day | dots fill left to right, top to bottom, as the day passes; each dot is about 3 minutes; the current dot is the accent | "% of today / time left" | next face |
| month | each day is a 2 by 2 block, seven columns starting Monday; past days lit, today accent, future days grey | month / days left | next face |
| tasks | one row per task: a 2 by 2 marker and a bar whose length is the estimated effort; done is lit, the next task has an accent marker, the rest are grey | "n of m done / next: task name" | tapping a row ticks or unticks it |
| music | bars that move while playing, and a progress line with an accent playhead | song / artist, or "paused" | play or pause |
| message | an envelope outline; a 2 by 2 accent block in the corner when unread | sender / last message | opens the message sheet |

**The field changes by itself.** Priority: unread message, then music playing, then time. The user can still swipe to any face. Automatic switching can be turned off in settings. Without notification access, message and music are skipped and the message face says "allow access in settings".

Known gap: task names do not fit in the dots, so only the next task's name is visible, in the headline. There is no way to add a task yet.

## dock pill

The pill's grille is 12 by 4 dots and is alive: the top row lights one accent dot per unread message, and the lower rows move while music plays.

## app list and search

- Opens from the pill (keyboard up) or a swipe up (keyboard down).
- Headline: "All apps / n installed", or "Search / best match" while typing.
- First section "most used": the four apps opened most. Then "all", alphabetical.
- A letter rail on the right edge: drag along it to jump to that letter.
- Typing filters apps by name. Search also finds contacts, and evaluates simple sums ("12*4" gives "= 48").
- Results are ranked: names that start with the query first, then by how often the app is used.
- While searching, results sit just above the search bar, near the thumb. The best match is inverted.
- Enter opens the best match. If exactly one app is left after two or more letters, it opens by itself after 450ms.
- Hold an app: `rename` or `hide`. Hidden apps leave the list and search; a "hidden · n" button at the end of the list shows them and lets you bring them back.
- The on-screen keyboard in the prototype is a stand-in. The real app uses the system keyboard.

## message sheet

Tap the message face while there is an unread message. A sheet shows the sender, the app, the messages, a reply field, `open chat` and `mark as read`. Sending clears the unread count, shows "Sent / to maya" in the headline for a moment, and the field moves on to the next thing by priority.

## settings sheet

Hold an empty spot. Rows: theme (dark or light), accent (five colours), display changes by itself (on or off), messages and music (on or off; this stands for notification access).

## first run

The `first run` button plays the setup a new user would see: a welcome, "make it home" (default launcher), pick four apps for the tray, and a request for notification access with `allow` and `not now`. Choosing `not now` leaves the launcher fully usable without message and music.

## what is backed by evidence

Research means other launchers do it or Android documents it (see `features-research.md`). Nothing here has been tested with real users.

| feature | basis |
|---|---|
| most used first; search across apps, contacts, sums; auto-open on one match | research: KISS, Kvaesitso, Olauncher |
| hide and rename apps | research: common, and often requested |
| letter rail | research: Niagara |
| read and reply on home | research: Niagara does it; Android mechanism checked |
| hold an app for shortcuts and app info | research: Pixel launcher; Android API checked |
| hold empty space for settings | research: stock Android and Lawnchair convention |
| music and messages behind one permission | research: Android documentation |
| the dot field and its seven faces | owner's idea, faces chosen by an agent; not researched |
| automatic face switching and its priority | owner's decision; not researched |
| the three dock behaviours | an agent's proposals; not researched; not yet accepted |
| what the settings sheet contains | an agent's choice |
| first-run setup | added by an agent without research |

## how to check a change

Render the page and look at it. For a given state, append a script that drives the page and take a screenshot:

```
(cat design/braun.html; echo '<script>T.open(true,true);T.inp.value="ma";T.fill()</script>') > /tmp/t.html
google-chrome-stable --headless=new --disable-gpu --hide-scrollbars --window-size=432,872 \
  --virtual-time-budget=4000 --screenshot=/tmp/out.png file:///tmp/t.html
```

The page exposes a small test handle `window.T`: `T.go(n)` picks a face, `T.st(unread, playing)` sets state, `T.open(show, withKeyboard)`, `T.settings()`, `T.note()`, `T.hold('whatsapp')`, `T.ob(step)`, and `T.p` is the phone element (toggle the `dark` class for the theme).
