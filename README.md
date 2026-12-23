# dotflo

an android home screen made of dots.

the idea: if the smartphone had been built in 1984, what would its home screen be? it is a normal launcher in how you use it (apps, a dock, search, an app list, long-press menus) and everything on it looks like it belongs to that machine: dot-matrix displays, round keys, two tones and one small mark of colour.

![the home, the app list, the dock opened on a song, and the home in light](docs/img/screens.png)

## get it

the first build for other people is out: **[v0.4.0-alpha.1](https://github.com/swapisticated/dotflo/releases/tag/v0.4.0-alpha.1)**.

1. download the apk from that page and open it. android asks once to allow installs from your browser or file manager.
2. open dotflo and go through four short screens. on the last one android asks which home app to use.

android 7 or later, arm phones (nearly all of them). it is an alpha: it runs every day on one phone and has not been tried on many others. to go back to your old home screen: the phone's settings, apps, default apps, home app.

## what is in it

**the home.** a grid. the clock is in dots. under it, widgets in four sizes: weather, the month, music, battery, a timer, the torch, people, what is next. then your apps, then the dock. nothing on it is fixed: hold anything to move, resize, change or remove it.

**the dock.** this is the part no other launcher has. between the dock's two keys is a small display made of fine dots, and it shows what is going on right now, the way a phone's notch or status island does, but on the home screen and within reach of a thumb.

- *something is live:* a song, a timer counting down, a call and how long it has run, who just wrote, the battery while it charges, the torch, a download. the most pressing one is in front.
- *a song gets three keys:* the pill grows to fill the room between the two keys and becomes back, pause and next. its name runs across once when it starts.
- *two things at once:* the second one comes out beside the pill on a small round display.
- *a tap opens it in place:* the pill grows into a panel with the name, the live number in dots, and its keys (third screen above). a tap on the panel goes to the app, a tap outside closes it.
- *a swipe to the side puts it away,* until something about it is new.
- *nothing is live:* one of fourteen small faces, in flat muted tones. you choose which ones, and they take turns each time you come home.

![what the dock's display shows: twelve faces at rest, then a timer, a call, charging and a song](docs/img/dock.png)

**the app list.** swipe up. the names are in dots and the one under your thumb is bright, with its icon beside it. a knob at the bottom right turns through the whole list with one thumb, the alphabet runs down the edge, and the headline at the top changes with what is true now (the battery, the next thing, the app you open most). search is at the bottom: apps, people and sums.

![the app list on a phone: coming up over the home, and open](docs/img/app-list.png)

**colour.** dark or light. the colours come from your wallpaper, or from one of six you pick, white among them. every colour is kept readable in both.

**the first run.** four screens: hello, yours, allow, home.

![the first run](docs/img/first-run.png)

## what it asks for

everything here is optional, asked for one at a time, and nothing read from it leaves the phone.

| it asks for | to show |
|---|---|
| notification access | who wrote and what is playing, in the dock |
| contacts | people in search and on keys |
| location, approximate | the weather where you are |
| calendar | what is next today |
| usage access | how long the phone has been on today |
| an accessibility service | a double tap on the home turns the screen off. it does nothing else |

without any of them the clock, the date, the battery, your apps and search all work.

## build it

react native 0.88 with expo sdk 58, bare: `android/` is kept in git and edited by hand. dotflo's own native code is kotlin, in `android/app/src/main/java/com/dotflo/`.

with a phone connected over adb:

```
npm install
npm run android   # first time, and after a change under android/
npm start         # then press a to open it on the phone, r to reload
```

```
npx tsc --noEmit   # types
npx jest           # tests
```

a release apk: `cd android && ./gradlew assembleRelease`. it is signed with your own key if `DOTFLO_STORE_FILE` and the three properties beside it are in `~/.gradle/gradle.properties`, and with the debug key otherwise.

## how it is made

- `docs/DESIGN.md`: the look, with its exact values.
- `docs/DECISIONS.md`: what was decided, what was thrown out and why.
- `docs/research/`: what was looked up before each part was built: the dock, the app list, colour on dark and light, the first run, the alphabet at the edge, the long-press menu.
- `design/`: every screen was drawn as a plain html page first. open any of them in a browser.

the pictures on this page: the four screens at the top and the first run are drawings (`design/shots.html`, `design/onboarding.html`). the app list is two screenshots from a phone. the dock picture is the app's own output, dot for dot.

## where it stands

alpha. used daily on one phone (android 15). known gaps:

- other apps' widgets cannot be placed on the home
- no folders, no second page
- a timer started in the phone's own clock app does not show in the dock on every phone
- the four apps of a new home are picked for you; change them by holding one

## licence

GPL-3.0. see `LICENSE`.
