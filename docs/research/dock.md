# the dock's live pill: what the best ones do, what ours lacks, what to do (2026-12-22)

the owner's brief: "native usability", a rival to the dynamic island and the now bar, "the more niche and layered one", built with taste. his complaints: very little use and very little information, the bounce when it splits is poor, a square dot matrix inside a circle does not suit.

two research passes on the web (sources at each point) and one reading of our own code (`src/ui/Pill.tsx`, `src/lib/pill.ts`). what is a source's and what is reasoning is kept apart. earlier notes on the same subject: `docs/live-pill-research.md`, `docs/dynamic-island.md`.

## 0. the short version

1. every good one shows **one mark and one live value** (seven characters or fewer), never a bare label or a logo. ours does this for some kinds and not for others, and shows nothing at all when nothing is live.
2. **a tap opens it in place with real controls.** android, samsung, oneplus and xiaomi all do this, and reviewers prefer it to apple's (tap opens the app). ours does, but the controls behind it are thin: a timer could not be paused, charging has none.
3. **several things at once**: a stack that a swipe goes through, a hint that there is more, and (oneplus) a tap that lists all of them. ours has the swipe with no hint, and the round one cannot be opened directly.
4. **the split looks cheap for known reasons**: too much overshoot for something no finger started, scale instead of real width, a circle that pops in as a separate thing, one spring for everything. ours does all four.
5. **a round dot display is a square grid cut by a circle**, run to the edge, with the unlit dots faint. nothing's own does this (25 by 25, 489 lit; 13 by 13, 137). a 9 by 9 cut this way keeps a whole 7 by 7 in its middle, so our icons fit as they are.

## 1. what the others show and how

**apple, live activities** ([hig](https://developer.apple.com/design/human-interface-guidelines/live-activities), [activitykit](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities), [wwdc23 10194](https://developer.apple.com/videos/play/wwdc2023/10194/))
- compact: two parts that read as one piece of information. minimal: "display updated information rather than just a logo" (the timer shows the time left).
- minimal fits a 28 pt circle: "a short abbreviation or graphic representation instead of a full text string". nothing is drawn to the edge; contents are concentric with the shape.
- two at once: both become minimal, one attached and one detached. which one wins is the system's choice; no rule is published.
- tap opens the app, touch and hold expands. controls: "prefer limiting it to a single element".
- layout changes move what is there to its new place instead of removing it and bringing it back.
- no ads, nothing sensitive, no bare app icon. ended things go after 15 to 30 minutes.

**android 16, live updates** ([guide](https://developer.android.com/develop/ui/views/notifications/live-update))
- for things that are "ongoing, user-initiated, and time-sensitive": navigation, calls, rides, deliveries. not for chat messages, alerts, coming calendar events, or anything ambient.
- the chip: an icon and optional text, at most 96 dp. text under 7 characters shows whole. order of what it shows: the short critical text, then a metric, then the time from `when`.
- a tap shows the whole notification under the status bar; it does not open the app.
- never an empty state ("thinking...", "rerouting...").
- media is left out by google and put in by samsung ([android authority](https://www.androidauthority.com/android-16-live-updates-music-player-3573487/)).

**samsung, now bar** ([samsung](https://www.samsung.com/hk_en/support/mobile-devices/how-to-use-the-now-bar-on-the-lock-screen-of-your-samsung-galaxy-device/), [list](https://www.androidauthority.com/samsung-now-bar-double-apps-3580334/))
- a pill at the foot of the lock screen. media, timer, stopwatch, recorder, interpreter, exercise, the current mode, do not disturb, calls, maps, rides, sports, wallet tickets, torch.
- tap expands in place (music becomes a whole card with the output switch). swipe up goes through the stack. hold: remove, settings. a slight shadow under it says there is more.
- charging: the pill's own fill is the level; speed and time to full beside it.
- complaint: once unlocked it moves to the top left, out of the thumb's reach. **ours is in the dock, where the thumb is. that is our one real advantage and the reason to put real controls on it.**

**oneplus and oppo** ([coloros](https://www.coloros.com/article/A00000075/), [review](https://www.androidpolice.com/oneplus-live-alerts-trump-iphones-dynamic-island/))
- rides, deliveries, flights and trains, calls, hotspot, timer, sound and screen recording, music, low battery; a copied address or link becomes a capsule that opens it.
- tap or hold opens a card; a tap on the card opens the app; a sideways swipe goes to the next or hides; a tap can list every live card at once. hold on the card: "dismiss this" or "turn off for this service".
- the capsule is gone when nothing is live.

**xiaomi** ([rules](https://dev.mi.com/xiaomihyperos/documentation/detail?pId=2140), [text](https://dev.mi.com/xiaomihyperos/documentation/detail?pId=2146))
- up to three at once. about four characters each side. the first appearance opens by itself, later updates do not.
- kept out by rule: permanent information (weather, a share price), static status ("connected"), ordinary chat messages.

**nothing**: no pill. android's live updates, mirrored as a bar on the glyph matrix ([the verge](https://www.theverge.com/news/826648/nothing-android-16-live-updates-glyph)).

**the apps that copy the island on android** ([dynamicspot](https://play.google.com/store/apps/details?id=com.jamworks.dynamicspot)): praised for music controls without the shade and for timers and charging staying in sight. complaints: a timer that drifts from the real one, a notification "stuck in the bar", rough animation.

## 2. the kinds, and where ours stands

left and right are what the systems above usually put there (a reading of the sources, not one source's table).

| kind | mark | value | controls | ours |
|---|---|---|---|---|
| call coming in | who | answer, decline | answer, decline | no: only a running call |
| call running | phone | time | hang up, mute, speaker | time; the notification's buttons |
| timer | mark | time left | pause, a minute more, stop | time; the clock app's buttons since 2026-12-22 |
| stopwatch, recording | red dot | time run | pause, stop | time; the notification's buttons |
| alarm soon | bell | minutes | open | yes, no snooze or skip |
| navigation | turn | distance or eta | open, end | text only |
| ride, delivery | stage | eta; a line when open | open, call | android 16 only |
| music | art | bars or state | play, next, back, seek, output | play, next, back. no seek, no source |
| download | mark | percent | cancel, open | percent |
| charging | bolt | percent; time to full | none | percent. no time to full |
| low battery | battery | percent | battery saver | says it once. no control |
| torch | torch | on | off | yes |
| screen recording, cast | red | time | stop | no |
| hotspot | mark | devices | off | no |
| do not disturb, silent | moon, bell | the mode | toggle | no |
| earbuds connected | device | their battery | none, passes | no |
| a copied address or link | mark | what it is | open it | no |
| code in a message | key | the code | copy | yes, but see below |
| message | who | the words | reply, read | yes |

two things to know:
- **codes**: from android 15 a notification listener gets "sensitive notification content hidden" in place of a detected code unless the app is a paired-device companion ([android 15 changes](https://developer.android.com/about/versions/15/behavior-changes-all)). ours works only where the phone does not detect the code first. best effort, not a promise.
- **messages**: android keeps chat messages out of live surfaces by rule. ours shows one as it arrives and then lets go, which is the defensible form. it must never sit there.

## 3. what our code does wrong (read from the code, not from research)

**little to do**
- nothing live: an empty grille. a tap opens search and nothing says so. no time, no next event, no weather, no battery.
- charging and low battery open to a panel with no keys.
- music has no seek and does not say which app.
- an alarm has no "skip this one".

**hard to use**
- three or more live things are reached only by a sideways swipe that nothing shows; small dots only count them.
- the round one cannot be opened: a tap brings it forward, a second tap opens it.
- a hold opens the dock's settings, where every other system puts "hide this" and "turn off for this kind".

**the split** (`Pill.tsx`, the `shape` and `small` styles)
- the pill slides on a 380 ms timing curve; the circle comes on a spring with damping 13 and stiffness 160 (a damping ratio of about 0.51: plainly bouncy) and **scales** from 0.4. two different motions at once, one of them overshooting, for an event no finger started.

**the round display**
- a square 7 by 7 field of 31 units inside a circle of 46. the four corners of the square are empty circle.

## 4. the round display: what real ones are

([glyph matrix kit](https://github.com/Nothing-Developer-Programme/GlyphMatrix-Developer-Kit), [row tables](https://glyphmuseum.com/developers), [ring display review](https://maniacallabs.com/2015/05/04/review-code-adafruit-dotstar-disk/), [37-dot ring](https://www.hackster.io/teamprof/merrymake-xmas-ring-79bd70))

- nothing's matrix is a square grid with the corners left out: you draw a whole square picture and the corners are not there. keeping a cell when its middle is inside the circle gives exactly their counts (489 of 625, 137 of 169).
- displays made of rings: their own makers say text on them is hard ("still trying to figure out the best way to display text"); a 37-dot ring shows one hand-placed digit at a time. rings are for gauges and sweeps.
- so "a circular matrix" and "full bleed" are not two choices. the real thing is both: a square grid, to the edge, cut by the circle.

cells that stay when an n by n grid is cut by a circle n cells across:

| n | of | stay | in each row | largest whole square inside |
|---|---|---|---|---|
| 7 | 49 | 37 | 3 5 7 7 7 5 3 | 5 by 5 |
| 9 | 81 | 69 | 5 7 9 9 9 9 9 7 5 | 7 by 7 |
| 11 | 121 | 97 | 5 7 9 11 11 11 11 11 9 7 5 | 7 by 7 |
| 13 | 169 | 137 | 5 9 11 11 13 13 13 13 13 11 11 9 5 | 9 by 9 |

- 7 by 7 cut leaves only 5 by 5 safe: this is why ours was not cut, and sat in the circle as a box.
- **9 by 9 cut keeps a whole 7 by 7**: every icon we have fits unchanged, and the ring of faint dots round it follows the circle. the outer dots (about twenty) can be a gauge round the icon.
- small type: 3 by 5 is the smallest digit that reads, 5 by 7 is comfortable ([bitmap font rules](https://pixeli.pebbly.space/knowledge/rules/84-bitmap-fonts)). two 3 by 5 digits fit the middle rows of the 9 by 9.
- unlit dots at about 12 to 15 percent of the lit ones: enough to make it a display, not enough to hide the icon.
- the pill at the same pitch as the circle, so the two are one display: 9 rows by 22 columns at a pitch of 6.

## 5. motion: why a split looks cheap, with numbers

- apple, springs in general: "when you're not sure, use a spring with bounce 0"; above about 0.4 is "too exaggerated". bounce only when a gesture gave it momentum: a tap gets none ([wwdc23 10158](https://developer.apple.com/videos/play/wwdc2023/10158/), [wwdc18 803](https://developer.apple.com/videos/play/wwdc2018/803/)).
- material 3, shape and bounds: damping ratio 0.9, stiffness 700 (standard); 0.8, 380 (expressive). colour and alpha never overshoot ([tokens](https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/StandardMotionTokens.kt)).
- people who rebuilt the island: stiffness 400 with damping 30 (ratio about 0.75) ([one](https://cho.sh/9F7F85)); a "liquid" one with the body at a ratio of 0.87 and two hidden bodies on other springs, joined by blur and a threshold ([two](https://viberdy.dev/library/morphing-island-notch)). content comes about 70 ms after the shape, on a fade, never on the bouncy spring.

six causes of the cheap look (reasoning from the above):
1. too much overshoot for an event with no momentum (a ratio under about 0.7).
2. scale in place of real width, height and radius.
3. the circle appears as its own object instead of leaving the pill.
4. one spring for everything.
5. the contents ride the same spring as the shape.
6. things removed and added instead of moved.

ours has 1, 2, 3 and 5.

## 6. what to do, in order

**first: use (the owner's order)**
1. the split: one motion for both shapes. the pill gives up width at its right end and the circle leaves from there; real sizes, no scale; a ratio of about 0.9. contents fade in a moment later.
2. the round one opens on a tap, like the pill. bringing it forward becomes the sideways swipe.
3. a hint that there is more than is shown, and a list of everything live in the open panel.
4. hold: "hide this" and "not this kind again", then settings.
5. controls where they are missing: battery saver for low battery, seek and source for music, skip for an alarm.
6. nothing live: not an empty grille. candidates, to be chosen by the owner: the date, the next event, the weather, the battery; or gone entirely as on oneplus. android and xiaomi keep ambient information out of the live surface on purpose, and that argues for quiet.

**then: more kinds**, each one mark and one value: a call coming in, screen recording, hotspot, do not disturb, earbuds, time to full while charging.

**then: the look**, in a mock first: the 9 by 9 circle cut and to the edge with faint dots; the pill at the same pitch; the outer ring as a gauge.

open, for the owner: tap opens the panel (ours, and android's way) or the app (apple's); whether codes stay, given android 15; what the pill is when nothing is live.

## 7. the reasoning pass: what ours should be (a proposal, nothing here is built or decided)

sections 1 to 6 say what others do and what is broken. this section is the answer to "feature rich, usable, informative": what the dock's display could be if it is to stand beside the island and the now bar and be the more layered one. every line is a proposal for the owner.

### 7.1 where ours can be better than theirs, and why

| theirs | the weakness | ours |
|---|---|---|
| island: at the top, round the camera | out of the thumb's reach; tap leaves for the app | in the dock, under the thumb: it can be worked, not only read |
| now bar: at the foot of the lock screen | once unlocked it goes to the top left | it is on the home all the time |
| android chips: 96 dp, seven characters | no controls at all without opening the notification | 26 columns of dots and a panel of keys |
| all of them | one look for everything: an icon and text | a dot display: each kind can be drawn its own way (bars, a fill, a dial, running words) |

so the three things to build on: **reach** (controls belong on it), **always there** (it can say what is next, not only what is now), **a display, not a label** (each kind has its own picture).

### 7.2 five layers, each one step deeper

1. **rest**: nothing is live. not an empty grille and not a dashboard. it says **what is next**, if something is within a few hours: the next event or alarm as a mark and a countdown ("14:30", "40m"). that is time-bound, so it is not the ambient information android and xiaomi keep out (weather, a share price). nothing next: the quiet grille, as now.
2. **glance**: something is live. one mark and one value of seven characters or fewer. this is the pill today.
3. **peek**: the moment something starts or changes in a way worth a look, the pill grows wide for about three seconds and says the long form once (the song's name, who is calling, "timer done", "charging · 1 h 20 to full"), then goes back to the glance. xiaomi does this on first appearance and not on updates; apple does it "briefly for updates". ours has it for a message only.
4. **open**: a tap. the panel with the real controls of that one thing, and along its top **a row of everything live** (a small mark each) to go from one to another. this is oneplus's list of all cards, and it is the cure for "three things live and only a hidden swipe to reach them".
5. **manage**: a hold. "hide this now", "never show this kind", then settings. every other system puts it there.

gestures on the small pill, all optional on top of taps: sideways = the next live thing (exists); down = put this one away for now.

### 7.3 what it can know, and how (android limits checked against section 1)

| group | kinds | how the launcher learns it |
|---|---|---|
| **running** | timer, stopwatch, recording, screen recording, call, music, navigation, download, ride or delivery, hotspot | the notification listener: ongoing notifications with their clock, progress, category and buttons; media sessions in the system's own order |
| **arriving** | a call coming in (answer, decline), a message, a code, an alarm ringing (snooze, stop), an event starting | the listener (call style gives the answer and decline actions; an alarm's notification has snooze and stop); the calendar we already read |
| **passing** (three to five seconds, then gone) | plugged in with time to full, unplugged, low battery, silent or vibrate, do not disturb, torch, earbuds connected | the battery broadcast and `computeChargeTimeRemaining` (android 9 and later); the ringer-mode and interruption-filter broadcasts, which need no permission. earbuds: the name needs the nearby-devices permission, their battery has no public reading: **doubtful** |
| **next** (rest only) | the next event, the next alarm | the calendar and the alarm clock we already read |

not possible or not wise: reading the clipboard (android shows a "pasted from" notice every time: it would look like spying); codes on android 15 and later (hidden from listeners, section 2); weather and other ambient things as live items.

### 7.4 each kind: glance, peek, open

| kind | glance | peek (once) | open: controls |
|---|---|---|---|
| music | bars, bright up to where the song is | the title running past | back, play, next; **drag across the dots to seek**; which app; output |
| call coming in | who, in running letters | the same, wide | answer, decline |
| call | phone and the time | — | hang up, speaker, mute (the notification's own buttons) |
| timer | the time left | "timer done" with the ring | pause, a minute more, stop |
| stopwatch, recording | red dot and the time | — | pause, stop |
| alarm soon / ringing | bell and minutes / bell, shaking | "alarm · 07:00" | skip this one / snooze, stop |
| navigation | turn and distance | the street | open, end |
| ride, delivery | stage and eta | the stage in words | open, call |
| download | **the pill's own dots fill as it goes** | the name | cancel, open |
| charging | **the field fills to the level** (samsung's idea, in dots) | "1 h 20 to full" | battery page |
| low battery | battery and percent | "battery low" | battery saver, battery page |
| silent, do not disturb | bell struck out, moon | the mode's name | — (passes) |
| torch | torch, on | — | off |
| message | who, then the words | — | reply here, read |
| code | the code | — | copy |
| next (rest) | mark and countdown | — | the event or alarm: open, skip |

### 7.5 two at once, three at once

- the first is the pill, the second the round one, and the round one **carries a value** wherever one exists (minutes, a ring that fills), never a bare picture where a number could be.
- from three on: the round one shows the second, and a small count beside it says how many more. a tap on either opens the panel, whose top row has all of them.
- order, most pressing first (a reading of what the systems agree on): a call coming in, a call, an alarm ringing, a code, a timer in its last minute, navigation, recording, a message arriving, a timer, a ride, music, a download, charging.
- the passing group never takes the round one for more than its few seconds.

### 7.6 the look and the motion (to be tried in a mock first)

- the round display: 9 by 9 cut by the circle, to the edge, unlit dots faint (section 4). the pill at the same pitch.
- one signature change between states: **the display is written again**, a bright column running across once (a board being rewritten), not a cross-fade. one moving view.
- the split as now built (one motion, no scale). a neck between the two shapes that stretches and lets go is the next step, if the plain one still looks flat.
- peek: the pill's real width grows, the words run once, it returns.

### 7.7 what this costs, honestly

- layers 2, 4 and 5 are mostly there or small: days of work, javascript only.
- peek for every kind, the row of all live things, the fill for charging and downloads, seek by dragging: a week or so, javascript only.
- the passing group and a call coming in: kotlin (two broadcast receivers and the call-style actions) and a rebuild.
- the new round display and the pill at its pitch: every picture and digit is laid out again for 9 rows. the largest single piece.

### 7.8 for the owner to decide

1. rest: "what is next" (proposed), the quiet grille, or nothing at all.
2. tap: opens the panel (proposed, android's way) or the app (apple's).
3. peek on every start and change (proposed), or only for messages as now.
4. codes: keep as best effort, or drop.
5. messages in the pill at all: android keeps them out of live surfaces; ours shows them once and lets go.
