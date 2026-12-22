# colours on dark and on light

2026-12-23. the owner switched to the light theme and the dock's faces had nearly vanished. this is a look at every
place the launcher makes a colour, measured, and one rule to replace the several it has now.

everything below is measured from the code as it is (`src/lib/theme.ts`, `src/lib/iconStyle.ts`, `src/lib/rest.ts`),
not from a phone. "contrast" is the wcag ratio against the surface a thing sits on (`sf`). for a small graphic such as a
dot or an icon, 3:1 is the least that reads; for text, 4.5:1.

## 1. the one idea: tone

a colour has three parts: which colour it is (hue), how much of it there is (chroma), and how light it is (tone, 0 black
to 100 white). **only tone decides whether it reads on a surface.** hue and chroma do not.

measured against our two surfaces (dark `sf` is tone 11, light `sf` is tone 90):

| tone | on the dark surface | on the light surface |
|---|---|---|
| 30 | 1.8 | 7.2 |
| 40 | 2.6 | 5.0 |
| 45 | 3.1 | 4.2 |
| 50 | 3.8 | 3.5 |
| 60 | 5.3 | 2.4 |
| 70 | 7.3 | 1.8 |
| 80 | 9.9 | 1.3 |
| 90 | 13.0 | 1.0 |

so:

- a colour for the **dark** theme wants tone 70 to 85.
- a colour for the **light** theme wants tone 35 to 45.
- **no single tone reads on both.** tone 50 is the best there is and gives 3.8 and 3.5: bare graphics, not text.
- a theme's colour is therefore a pair: one hue and chroma, two tones. this is what material design does (its accent is
  tone 80 on dark and tone 40 on light, same hue), and it is why its colours can be swapped between themes without
  anyone checking each one.

## 2. what the launcher does now, part by part

### surfaces and text: fine

| | dark | light |
|---|---|---|
| ink on surface | 12.9 | 13.9 |
| softer text | 9.6 | 7.7 |
| faint labels | 5.0 | 3.9 |
| surface against background | 1.12 | 1.13 |

both themes are built from the same list of roles and the numbers match. the faint label on light (3.9) is under the
4.5 that text wants: that is the date under the clock looking weak.

### the accent from the wallpaper: uneven, because it is made with hsl

`fromSeed` makes the accent as `hsl(hue, 42, 78)` on dark and `hsl(hue, 45, 36)` on light. hsl's "lightness" is not
tone: at the same number, yellow is far lighter to the eye than blue.

| wallpaper hue | dark: tone | contrast | light: tone | contrast |
|---|---|---|---|---|
| 0 red | 76 | 8.7 | 33 | 6.5 |
| 60 yellow | 87 | 11.7 | 54 | **3.2** |
| 120 green | 84 | 10.8 | 49 | 3.8 |
| 180 cyan | 85 | 11.1 | 51 | 3.6 |
| 240 blue | 73 | 8.1 | 26 | 8.4 |
| 300 magenta | 77 | 9.0 | 36 | 5.9 |

on dark every hue is fine. on light, a yellow or green wallpaper gives an accent at 3.2 to 3.8, a blue one 8.4. the
same code, a different picture, and the accent goes from strong to weak.

### the five fixed accents: made for dark only

| accent | tone | on dark | on light |
|---|---|---|---|
| orange `#ff5a1f` | 60 | 5.5 | 2.5 |
| yellow `#f2b01e` | 76 | 9.0 | 1.5 |
| sage `#9fb58a` | 71 | 7.8 | 1.8 |
| blush `#e0bfb9` | 80 | 10.1 | 1.4 |
| blue `#6aa9ff` | 69 | 7.2 | 1.9 |

each is one colour used on both themes. all five are under 3:1 on light. the accent marks "now" (today, the current
minute, an unread message): on light it is the weakest thing on the screen.

### the dock's faces: made for dark only, patched by eye for light

the seven pastels sit at tone 77 to 92: right for dark (8.9 to 13.6), invisible on light (1.04 to 1.46). the six
deeper ones added today for light were picked by eye: tone 43 to 57, contrast 2.7 to 4.6. yellow (2.7) is under 3.

### app icons in their own colour: one colour for both themes

| app | tone | on dark | on light |
|---|---|---|---|
| snapchat | 96 | 15.4 | **1.2** |
| whatsapp | 75 | 8.5 | **1.5** |
| notes | 76 | 8.7 | **1.5** |
| amazon | 72 | 7.9 | **1.7** |
| telegram | 66 | 6.5 | **2.0** |
| chrome | 57 | 4.7 | 2.8 |
| gmail | 54 | 4.3 | 3.0 |
| linkedin | 43 | 3.0 | 4.4 |
| camera | 42 | **2.8** | 4.7 |
| uber | 31 | **1.9** | 6.9 |

of thirteen brand colours looked at, 3 are under 3:1 on dark and 7 on light. an app with no brand colour gets
`hsl(hue, 52, 46)`: half of all hues (18 of 36) are under 3:1 on light, and some on dark too (1.9 at worst).
the eight hues a user can pick: on dark two are under 3 (blue 2.6, violet 2.8); on light four are (yellow 2.0, green
1.8, teal 1.8, cyan 2.9).

## 3. the cause, once

there are four ways of making a colour in the code, and none of them holds the tone:

1. hsl with a fixed lightness (the wallpaper accent, the custom icon hue, apps without a brand colour)
2. a fixed hex used on both themes (the five accents, brand colours)
3. a fixed hex per theme picked by eye (the faces)
4. mixing towards black or white by a fixed share (the dimmed icon)

every "this is unreadable on light" is one of these.

## 4. proposal

one function, and everything that is a colour goes through it:

```
tone(colour, T)   the same hue and chroma, at tone T
```

and a small table of tones, said once:

| what | dark | light |
|---|---|---|
| a graphic in colour (a dot, an icon, a face) | 80 | 40 |
| the accent | 80 | 40 |
| text or an icon on the accent | 20 | 100 |
| a wash behind an icon (the "dim" tile) | 30 | 90 |

then:

- the wallpaper accent is `tone(seed, 80 / 40)`: the same strength whatever the picture.
- the five fixed accents are kept as they are for dark (they were chosen there) and get their light twin from the
  function. orange stays orange.
- the faces keep their seven hues; both sets of tones come from the function. no list picked by eye.
- an app's own colour keeps its hue and goes to tone 80 on dark, 40 on light. whatsapp stays green and reads on both.
  cost: a brand colour is no longer the exact brand hex. material's themed icons accept the same cost.
- the faint label on light goes one step darker so the date reads.

how to make `tone`: convert to oklch (a few lines of arithmetic, no library), set the lightness that corresponds to the
tone, convert back, and pull the chroma in when the result falls outside what a screen can show. about forty lines and
a test that checks the table in section 1 for twelve hues.

what this does not decide: whether light should be offered at all at first release, and whether the accent on light
should be the deep tone (40, reads well, less vivid) or stay vivid and be used only for larger marks. that second one
is a design call.

## 5. built (the same day)

`src/lib/colour.ts`: `tone(colour, T)`, `mark(colour, dark)` (tone 80 or 40) and `readable(colour, dark)`. the test
`__tests__/colour.test.ts` checks, for twelve wallpaper hues, that the accent and a handful of app colours read on
both themes.

| what | before, on light | now, on light |
|---|---|---|
| accent from the wallpaper | 3.2 to 8.4 by hue | 5.0 to 5.4 for every hue |
| the five fixed accents | 1.4 to 2.5 | 5.1 to 5.2 (unchanged on dark) |
| the dock's faces | 2.7 to 4.6, picked by eye | 5.0, from the same seven pastels |
| whatsapp, snapchat, amazon | 1.5, 1.2, 1.7 | 4.3 |
| uber's grey, on dark | 1.9 | 5.6 |

two things differ from the table in section 4:

- an app's colour is not put at one tone. it is left exactly as it is where it already reads and moved only as far
  as it has to be (`readable`: at least tone 62 on dark, at most 44 on light). so on dark most brand colours are still
  the brand's own.
- the faces ask for 1.8 times their chroma on light. a pastel taken down to tone 40 with its own little chroma is a
  dull brown.

known and not solved: a yellow at tone 40 is an olive, whatever is done. snapchat's yellow and the yellow accent are
olive on the light theme. the only other way is to keep them light and put them on a dark patch.

after looking at `design/palette.html` the owner chose tone 48 for the light theme, not 40: about 3.8 to 1 instead of
5, and the colour is still itself (an orange at 40 is a brick). the "now" column of the table above was measured at 40.
