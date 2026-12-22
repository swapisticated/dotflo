# dotflo: read this before doing anything

This file is the entry point for any person or agent working on this repo. Read it fully, then read the three files it points to. The owner has rejected a lot of work that ignored what is written here, so coherence with these documents matters more than speed or volume.

- `docs/DESIGN.md`: the design language, with exact values
- `docs/PROTOTYPE.md`: what the current prototype does, interaction by interaction
- `docs/DECISIONS.md`: what was decided, what was rejected and why, what is still open
- `docs/features-research.md`: research on other launchers, Android limits, marketing, and what a real user still needs
- `docs/PROTOTYPE-app.md`: the older prototype the app was ported from

## 1. What dotflo is

dotflo is an Android home-screen launcher.

**One-line concept:** if the smartphone had been built in 1984, what would its home screen be?

It is a normal launcher in how you use it: apps, a dock, search, an app list, long-press menus. Everything works by tapping. What is different is that every part looks like it belongs to that imagined machine: a dot-matrix display, round keys, thin lines, two tones and one small orange mark.

**The owner's own words for the brief:**
- "a minimalist launcher with ricing-level UI/UX, minimal on top"
- "material retro futurism aesthetic": this is the core of every piece of UI
- "Nothing OS is our anchor" (as a reference point for quality and restraint, not something to copy)
- It must not "make the phone handicapped". Minimal means calm, not missing features.

**What makes it different from other launchers** (see research): widgets that are small dot-matrix displays, a two-line headline that says what is live right now, and reading and replying to a message from the home screen.

**Home structure (owner's decision, 2026-12-20):** a proper grid home like Nothing OS and Minimaa: a headline, a widget area, eight apps, a dock. The earlier single large dot field was dropped as the home. The widget area is a 4 by 4 grid with four sizes and an edit mode (built 2026-12-20, not yet confirmed by the owner; see `docs/PROTOTYPE.md`).

## 1a. Direction since 2026-12-22 (this overrides older lines below where they differ)

The owner's correction, in his words: "we are not a widget launcher". The launcher itself comes first: a minimal home, apps, search, the app list, speed, the wallpaper, hold menus, settings. Widgets are a second layer on top.

- **Nothing on the home is fixed.** The clock is a widget like any other: hold it to change, resize, move or remove it.
- **The home is one grid, 4 wide and 6 high** (`ROWS` in `src/lib/widgets.ts`), cells of 66 with gaps of 16 and margins of 24. Instruments are still drawn for 76 and 8 and scaled to their place (`src/ui/Widget.tsx`).
- **Apps are tiles stacked up from the dock**, 4 or 3 in a row, up to 16. More rows of apps leave fewer rows for widgets (`rowsFor`).
- **A new home starts with** the clock, weather and music under it, empty space, the apps, the dock. Onboarding will later let a user change that.
- **Breathing space is a requirement**, not a nicety. Do not fill empty space.
- **No italic text anywhere.** The line under the clock is in dots.
- **Plain ordinary words in the UI.** No invented names ("instruments", "look", "the pill" are words for the code, not the screen).
- **A hold opens a small card beside the finger**: the thing's own actions as lines, the shared actions on a band at the foot (`src/ui/Pop.tsx`, research in `docs/research/long-press.md`).
- **Check every change on the owner's phone** (adb screenshot, only while dotflo is in front) before calling it done. Screenshots can show private things: do not copy them into files.
- Notes of that day, with the reasoning: `docs/notes-2026-12-22.md`. Research: `docs/research/`.

## 1b. Not negotiable: speed, and one way of doing each thing (owner, 2026-12-22)

The owner had to say "it is laggy", "it shows blanks", "things are placed anywhere" again for every new part: the app list, the alphabet rail, settings. These rules are checked BEFORE a part is shown to him, not after he complains. A part that breaks one is not done.

**Speed**
1. **Nothing is drawn while a finger moves.** A list that draws its rows as it scrolls runs on the JS thread exactly when the hand is waiting. For anything up to a few hundred items: draw it once, in blocks while nothing else is going on, and keep it (see `Drawer.tsx`). Scrolling is then native.
2. **Never a blank.** If real content takes time, its place is there from the first frame as plain shapes of the right size, and the real thing goes in after (see `Strip` in `Prefs.tsx`, the widgets list in `Gallery.tsx`).
3. **Opening is instant.** A page or sheet appears in the frame after the tap, even if empty. Heavy content follows.
4. **One thing moves, on the UI thread.** No timers or state for motion. No animated style per item: 27 moving letters cost 27 ms a frame; one moving view cost almost nothing (see `Rail.tsx`). More than about five moving views at once is a bug.
5. **Motion starts when the finger lets go**, before the state change behind it has redrawn anything.
6. **A change in one place does not redraw another.** Compare by what is shown, not by object identity. What is covered by a full page is not drawn at all until it shows again (`Still` in `App.tsx`). Do not hand a heavy child a value that is a new object on every tick: take it once.
7. **An icon is an image, not hundreds of shapes**, wherever there is a choice.
8. **Measure on the phone, and write the numbers in the report.** `adb shell dumpsys gfxinfo com.dotflo reset`, do the gesture, read it back. On the dev build: plain scrolling under 5% slow frames with a median near 10 ms; anything under a finger under about 15%. When it is worse, switch parts off one at a time to find the one that costs, instead of guessing.

8a. **Anything that moves is checked in a recording, not a screenshot.** A still shows where a thing ends up, never how it got there. `adb shell screenrecord`, pull it, `ffmpeg -vf fps=30`, and measure the frames (where the thing is in each one). Take the number BEFORE changing anything too, so there is something to compare with. On 2026-12-22 the search field over the keyboard was "fixed" three times from stills and from a guess about what android sends; the fourth time it was recorded first and was right.
8b. **A guess is not written as a fact.** "android sends this every frame", "android recreated the screen": both were said without looking and both were wrong. Look (log it, count it), or say it is a guess.
8c. **One change at a time when the complaint is about feel**, or nobody can tell which change helped or hurt.
8d. **Fix the kind, not the one.** When one thing on a screen waits for a state it should not wait for, look for every other thing on that screen that waits for the same state, before answering.

**One way of doing each thing**
9. **A kind of control looks the same and stands in the same place everywhere.** A choice is one bar under its name; a switch is at the right; a row that leads on has a chevron at the right. No second variant "for short ones".
10. **A setting exists once.** One list of settings feeds the page, the groups and the search.
11. **The whole row is the target.**
12. **Research first for anything he will look at**: real screenshots of the best versions, their measures, then build. He should not have to ask for the research.
13. **Look at it on his phone before saying it is done**, every screen of it, not one.

## 2. Where the project is right now

| Part | State |
|---|---|
| Design | Settled in direction, not final. Lives in `design/braun.html` |
| Prototype | A single HTML file, runs in a browser, all data is fake |
| Android app | React Native 0.88 with Expo SDK 58 (bare workflow) and Kotlin native modules (apps and icons, notifications, home role, shortcuts). Ported by Deepesh from `design/braun-app.html` (pull request #1, merged 2026-12-20), with the first-run flow from `design/setup.html`. Since 2026-12-21 its home is the instruments home of `design/instruments.html` (clock, instruments on the grid, sets, live pill, options sheet): run on the owner's phone since 2026-12-21. Since 2026-12-22 the app is ahead of the mock: see section 1a |
| Play Store | Not published |
| Users | None |

The release build of the old app compiles (checked 2026-12-20 with JDK 17, Android SDK 36, NDK 27.1). It has not been run on a phone since 2025.

**Prototype first, then the app.** Features and design are tried in `design/braun.html` first. Since 2026-12-20 the owner wants the app built: the finished parts of the prototype (widget grid, edit mode, live pill) are being brought into the React Native app one at a time. Work on a branch from `main` and open a pull request; two people edit these files.

## 3. The rules that decide everything

Full detail is in `docs/DESIGN.md`. The short version:

1. **One test for every element:** "On that 1984 machine, what would this be, and what would it be made of?" If there is no answer, it does not go in.
2. **Hardware is hinted, never rendered.** No 3D keycaps, no drawn cassette, no coloured plastic bodies, no heavy shadows. Flat shapes that suggest a device.
3. **Two tones and one accent.** The accent (orange by default) marks only what is "now": the current minute, today, the next task, an unread message. One accent mark per view where possible.
4. **Dots are the main graphic.** Time, weather, calendar, progress and messages are drawn as small dot displays.
5. **Big two-line headline:** first line in the ink colour, second line in grey.
6. **Empty space is part of the design.** Do not fill it.
7. **Familiar structure.** Everything must be reachable by tapping visible things. Gestures are shortcuts on top, never the only way.
8. **Dark is the default.** Light exists and must keep working.

## 4. Things that were tried and rejected: do not rebuild these

Details and reasons are in `docs/DECISIONS.md`.

- A text-only "detox" home with no icons
- A home that is only gestures (thumb anywhere, radial menus)
- A Pixel-style home with wallpaper colours
- Nothing-style tiles with a settings panel ("0 originality, 0 concept")
- A heavy skeuomorphic device: LCD bezel, cassette, 3D keys ("too much")
- A full-screen vertical timeline of the day
- A dock where the active segment grows and shows a name
- A row of quick switches or pills on the home screen
- App timers, blocking, detox tools (a different product)

## 5. How to work on this repo

**The current priority, in the owner's words: usable end to end.** Nothing visible may be only for show. Every element must answer a tap with something real, in the same style. Finish what exists before adding niche features; new things are welcome when they complete the product.

**Who decides.** The owner (Swapnil) makes the design calls. An agent proposes, builds a small thing, shows it, and waits. When he likes one detail of a reference, add that detail; do not redesign the screen around it. This exact mistake cost several rejected drafts.

**Change one thing at a time.** Before a larger change to the prototype, copy the current file to the next frozen version (`design/braun-v6.html`, and so on) and keep working in `design/braun.html`. The frozen files are never edited.

**Say what is verified and what is not.** A lot of the prototype is not backed by research or by testing with a real person. `docs/PROTOTYPE.md` marks each feature. Keep that table honest when you add things. Nothing has been tested with a thumb on a real phone yet.

**Prototype conventions.**
- One self-contained HTML file. Plain HTML, CSS and JavaScript. No frameworks, no build step.
- Fake data must be neutral. Contacts are `maya`, `mom`, `arjun`. Never put real names, the owner's tasks or anything personal in a file. This repo is public.
- Lowercase, plain labels in the UI. No marketing voice.
- Check your change by rendering the page (headless Chrome screenshot is enough) and looking at the picture before you say it works.

**Naming and writing.** Lowercase, blunt, literal names for files, headings and commits. No romantic or metaphorical names. Commits follow conventional commits and describe the code: `feat(search): rank apps by use`, `docs: ...`, `fix: ...`.

**Legal.** The edge-panel idea is inspired by Nudge-Edge, which is GPL-3.0. Do not copy code from it. Reimplement the idea.

**Android facts to respect** (sources in the research file):
- Message display, music display and reply all depend on one permission: notification access. The launcher must work fully without it for time, weather, day, month and tasks.
- App shortcuts need dotflo to be the default launcher.
- A third-party app cannot switch Wi-Fi or Bluetooth on or off. It can only open the system panel.
- An accessibility service is used for one thing only, by the owner's decision of 2026-12-22: turning the screen off on a double tap (`LockService.kt`). It reads nothing and makes no gestures. Do not give it any other job: Google Play reviews such services strictly, and the reason given there must stay true.
- A third-party launcher cannot control the recents screen or some system animations.

## 6. What is open

These are not decided. Do not pick one silently; raise it.

- React Native (current repo) or native Kotlin. Hosting other apps' widgets is the feature that would force Kotlin. It is parked for after version 1.
- Which of the three dock ideas stay: pill opens search with keyboard, hold on dock circles for shortcuts, live dots in the pill.
- The 4 by 4 widget grid, the four sizes, the default six widgets and the edit mode are an agent's build, not confirmed. No folders, no second home page.
- Several notifications are shown as conversations on a messages page; whether that is the right model is not confirmed.
- The edge panel (volume slider and a handle with apps and actions growing from the screen edge): wanted, not built.
- First run is now the real home with empty slots, built from research (see the research file), not yet confirmed by the owner.
- Pricing leans to a one-time paid app. Not locked.

## 7. Run and build the app

The app is React Native 0.88 with Expo SDK 58 in the bare workflow: `android/` is kept in git and edited by hand (it is never regenerated with `expo prebuild`). Expo gives the dev client, `npx expo start` and the Expo modules.

Day to day, with a phone connected over adb (USB or wifi):

```
npm install
npm run android   # first time, and after any change under android/ or a new native package
npm start         # the dev server; press a to open dotflo on the phone, r to reload
```

`npm run android` builds only for the connected phone's CPU. Do not use an emulator, and do not build release APKs unless the owner asks for one; the owner tests on his phone.

A release APK, when asked: `cd android && ./gradlew assembleRelease`, output in `android/app/build/outputs/apk/release/`.

dotflo's own native code is in `android/app/src/main/java/com/dotflo/`: `AppListModule.kt` (apps, icons drawn to small files, launching, shortcuts, the home role, torch, timer, clock and calendar), `NotifService.kt` and `NotifModule.kt` (messages and music), `MainActivity.kt` (the home button, the keyboard height). The manifest adds the HOME launcher filter, the notification listener and the `dotflo` / `exp+dotflo` link schemes.
