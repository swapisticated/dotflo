# dotflo

a minimalist android launcher. the idea: if the smartphone had been built in 1984, what would its home screen be. a normal launcher (apps, dock, search) where every part looks like it belongs to that machine.

![prototype screens](design/shots.png)

## status

this repo holds a **design prototype in html**. it runs in a browser with fake data.

the android app is an old react native skeleton from september 2025 (app list + favourites). it has none of what the prototype shows yet.

## try the prototype

open `design/braun.html` in chrome. click and drag with the mouse like a finger.

- the home is a headline, four small dot widgets, eight apps and a dock. tap a widget for its full page, hold it to swap it
- the headline shows what is live; tap it to read a message and reply
- tap the pill in the dock to search apps, people and sums. swipe up for all apps
- hold an app for shortcuts, change, remove. hold an app in the list to rename or hide it
- hold an empty spot for settings: light/dark, accent colour
- "first run" plays the setup a new user sees

`design/braun-v1.html` to `braun-v7.html` are earlier steps of the same design.

it needs an internet connection for the icon fonts. checked in chrome on linux only.

## look

two tones and one small orange mark. the orange marks whatever is "now". dots are the main graphic. big type, empty space, almost no shadows. references: braun, teenage engineering, dot-matrix displays, nothing os.

## app

react native 0.88 with expo sdk 58 (bare: `android/` is kept in git). with a phone connected over adb:

```
npm install
npm run android   # first time, and after native changes
npm start         # press a to open it on the phone, r to reload
```
