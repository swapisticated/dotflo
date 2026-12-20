# widgets: how nothing os and minimaa do them (2026-12-20)

sources: the screenshots on the play listings of nothing launcher, nothing widgets and minimaa, home screenshots the minimaa developer and users posted, reviews of nothing's widgets, and the widget guidelines from android and apple. a second pass added 25 nothing images from nothing's own community posts (os 3.0 setups thread, os 4.0 release, "nothing os evolution") and two review sites. the images are in `refs/` on the owner's machine (not in the repo: they are other people's work). nothing here comes from using the apps. r/NOTHINGHomescreens could not be read: reddit blocks automated reading.

## what you see on a nothing home

- **flat solid tiles.** white on a light wallpaper, near-black on dark. no border, no shadow, no gradient. the wallpaper shows between them.
- **three shapes on one grid:** circle, rounded square, pill. they are mixed freely. a circle clock sits next to a square weather tile next to a pill.
- **three sizes:**
  - 1x1: a circle with one glyph. a toggle (auto-rotate) or a status (weather icon).
  - 2x1: a pill. record (red dot + "REC"), torch, steps (a walking figure on a dotted line).
  - 2x2: analog clock, weather, media, battery, photos, a folder drawn as a circle holding four icons.
  - since os 4.0 weather, steps and screen time also come in 1x1 and 2x1.
- **one thing per widget.** a big graphic and at most two short lines of text. weather is "6°", a cloud, "London". nothing else.
- **dot matrix is for pictures and short readouts.** the cloud, the sun, the walking figure are dots. so are short readouts: "36%", "27°", "22:10", "REC", "LONDON". anything longer is an ordinary sans or a serif. (corrected in the second pass: the first version of this line said dots were never used for text. that was wrong.)
- **red is state.** the second hand, the record dot, and a toggle that is on: the whole torch pill turns red.
- **more by swiping inside the widget.** weather swipes up from icon to high and low; steps from today to week to month; media to track info. three tiny dots on the widget's edge show there are more levels.
- **tap is the main action.** toggles switch, media plays or pauses, the rest open their app. media also takes left and right swipes for the next track.
- **apps are bare circles** with a one-colour icon and no label. a row of four, then a full-width search pill at the very bottom.
- on the lock screen the same widgets appear as outlines.

## what you see on minimaa's "something" home

- **a hero on top.** the dot-matrix clock, four digits in one line with a colon, large, with no tile behind it.
- **then one wide tile (4x2):** the week. a small red dot, the month in spaced mono capitals, seven circles for the days, today filled white.
- **then two squares (2x2):** media and one more (battery as a dot battery with "69%", or a small game).
  - media tile: a tiny mono header ("SYSTEM_MEDIA / 001" and a red dot), the title in bold mono capitals, the artist under it, a small dot equaliser bottom left, a large white round pause button bottom right.
- **tiles are outlined.** a hairline border, a fill barely lighter than the background, corners about 28.
- **apps:** three or four in a row. a circle with a hairline, inside it either a dot-matrix pictogram of the app or a single dot. under it the name in tiny spaced mono capitals.
- **sizes step down the screen:** hero, wide, squares, circles. a lot of air between the rows.
- text is always mono capitals with wide spacing. that is their voice.
- weak spots visible in the shots: "tap to play, double tap to pause" written inside a widget; long titles cut with an ellipsis.

## second pass: what 25 more nothing images show

files are in `refs/nothing/`. the name of the file is given where a point rests on one image.

**type: three voices, each with one job**
- dot-matrix font: short readouts of one or two words. `36%`, `27°`, `22:10`, `REC`, `LONDON`, `TURN ON BLUETOOTH`.
- serif: the one big fact of a tile. the date `31`, `120` bpm, `35mm`, `Flight BA995 to London`.
- sans: labels on toggles and under apps (`Bluetooth`, `Torch`).
- a tile never mixes all three. usually two.

**where things sit inside a tile**
- label top-left, value bottom-left, the middle left empty (`light-home-widgets.jpg`: "Flight BA995 to London" on top, "19:50 / 4. JUN 2025" at the bottom; `three-phone-strip.jpg`: "LONDON" top, "22:10" bottom).
- or one picture in the centre and one readout under it (earbuds + "100% 100%", headphones + "90%").
- a small status mark sits in the top-right corner: a red dot on the recorder tile, "Fri" in red on the date tile.

**text strength comes in three steps.** nothing's own token sheet (`os-collage-home-widgets.jpg`) lists content as primary 100, secondary 60, tertiary 30 percent opacity, and one accent at 100.

**three tile materials** (`widget-layering.jpg`): transparent (alpha 0.25), translucent (alpha 0.6, new in os 4.0, blurred), opaque (alpha 1). on a photo wallpaper the dark tiles are the translucent kind.

**shapes, again**
- a 2x2 is often a circle, not a square: analog clock, compass, moon phase, a folder with its icons in a ring.
- a whole page can be only circles and pills (`home-red-toggles.jpg`: every quick setting as a home widget, no square on the page).
- rough proportions measured on `home-31-tiles.jpg` (629 px wide): a 2x2 tile is about 40% of the screen width, side margin about 7%, gap about 5.5%, corner radius about 17% of the tile side, an app circle about 15.5% of the width. measured by eye on one screenshot, not from a spec.

**red means on, for a whole shape.** wifi and mobile data pills fill red when on and are near-black when off. same for the round toggles. the accent is not fixed to red: the os 4.0 render uses green for the play button, the torch circle and the second hand, picked from a colour wheel.

**an empty or blocked widget says so in its own display.** the bluetooth tile shows `TURN ON BLUETOOTH` in the dot font, centred, nothing else (`home-31-tiles.jpg`).

**dots as progress.** a community widget (`widgets-home-in-hand.jpg`) shows four rows: year, month, day, time. each row is a line of dots filled up to now, one red dot at the current position, a percentage at the end. it reads at a glance because each row carries one number.

**icons carry one accent mark each.** nothing's icon set (`mono-icon-set.jpg`) is solid black glyphs in white circles, each with exactly one red part: the lens dot, the sun, the paint on the brush.

**space.** nothing's own renders leave the middle of the home empty: widgets at the top, apps and search at the bottom (`light-home-widgets.jpg`). user setups fill the screen edge to edge (`home-31-tiles.jpg`). the calm look comes from the first kind.

**apps.** system renders show bare circles with no names. real user screens show names under the circles in a small sans (`home-31-tiles.jpg`). so names are a setting there, not a rule.

**edge.** os 4.0 keeps up to two minimised apps as small circles stuck to the right screen edge ("dual floating icons", `os4-feature-grid.jpg`, `light-home-widgets.jpg`). this is the nearest thing in nothing to the edge panel we want.

**lock screen** (`three-phone-strip.jpg`): small date in sans, the time very large in a wide display font with no colon, two round shortcuts at the bottom corners.

### what this changes for us

- our dot readouts are on the anchor, not against it. the problem in our home is not dot text. it is that a tile tries to draw a whole list (five tasks, a month, a conversation) in dots. one readout per tile fixes it.
- the day-progress rows are the closest outside example of our own rule "the accent marks what is now".
- "turn on bluetooth" is exactly our case for music and messages without notification access: the tile itself should say `allow notifications` in dots, not show fake content or go blank.
- our headline already does the serif-fact job (one big statement). widgets then only need the dot readout and a small label.

## editing the home and touching widgets: how others do it (2026-12-20)

sources: nothing launcher guides (nothing community answer, solodc2017 for os 2.5 and os 4.0, ytechb, sebertech, ghacks), pixel phone help, apple support and the ios 18 reviews (macstories, ars technica, macrumors, 9to5mac), niagara's help page, android authority on widget stacks and smart launcher, the kvaesitso layout thread and a review, android developer docs on widgets, nn/g on contextual menus and hidden gestures. none of it was tried on a phone.

**getting into editing**
- nothing, pixel: hold an empty spot → a small menu (widgets, customisation or wallpaper and style, home settings). widgets open a picker list, nothing's own first, then per app.
- iphone: hold → every icon wiggles (edit mode). since ios 18 the "+" became "edit" with add widget, customise, edit pages.
- niagara: hold the clock or agenda at the top → add custom widget.
- kvaesitso: widgets live on a panel you swipe up to; editing from a visible menu in the search bar.

**placing, sizing, removing**
- pixel and nothing: hold a widget and drag it onto a picture of the home. resize: hold, lift, a frame with dots on its sides appears, drag the dots, tap outside to finish. remove: drag to "remove" at the top, or `remove` in the hold menu (nothing os 4).
- iphone 18: hold a widget → the hold menu shows its sizes as outline shapes; one tap resizes, and the widget can turn back into an app icon and the other way round. in edit mode a handle on the corner resizes too.
- iphone: widgets and icons reflow when one moves. ars technica: "visually chaotic", "easy to accidentally create a folder", one misstep cascades across pages. ios 18 finally lets icons sit anywhere on the grid; android always did.
- nothing folders can be enlarged from 1x1 to 2x2 and drawn as a circle holding up to six apps.
- nothing layout settings: 4 or 5 columns, 6 rows (7 without the search bar), app labels on or off, search bar style or hidden, icon pack, hidden apps.

**stacks and pop-ups (ways to fit more)**
- niagara (paid): up to four widgets in one place, swipe sideways to switch. android authority: "feels like an afterthought".
- action launcher: stacks switch on a vertical flick, which fights widgets that scroll vertically (android authority's complaint).
- smart launcher: a widget hidden inside an app icon, opened with a double tap.
- iphone smart stack: swipe up and down; dots beside it show there is more.

**touching a widget**
- nothing: tap is the main action (toggle, play or pause, open the app). some widgets swipe inside for a second level (weather, steps, media track), three tiny dots on the edge show it.
- android: since android 12 a widget can hold checkboxes, switches and radio buttons; it can be resized between a minimum and maximum the app sets, and should show more as it grows, not scale up. a widget can be reconfigured after it is placed.
- android widget kinds: information (tap opens detail), collection (scrolls vertically), control (a remote for one function), hybrid (music: control plus information).

**what research says about holding and swiping**
- nn/g: contextual menus opened by hold or swipe are hidden; "make sure the commands in contextual menus are also available" another way. gestures are "accelerators", the visible interface must not rely on them.
- nn/g on iphone edit mode: people did not know how to leave it until apple added a visible `done` button.

**android facts checked for the small actions**
- torch: `CameraManager.setTorchMode` turns the torch on and off without the camera permission (android reference; google's ian lake on stack overflow; aosp says the same for the torch strength calls). it turns off when the app that switched it on exits.
- wi-fi and bluetooth still cannot be switched by a third-party app.

### what we took from it (built in `braun.html`, 2026-12-20)

- hold empty space → edit mode directly, no in-between menu. the dock becomes the edit bar: settings, `done`, add. a visible `done` because of the nn/g finding.
- settings and editing are also reachable by tap: the edit button in settings, settings next to search in all apps. before this, settings could only be reached by holding.
- sizes as outline shapes in one tap (iphone 18), not drag handles. a size with no room is greyed out.
- move by tap (pick `move`, tap a free cell) and by drag. nothing reflows by itself; a drop on a same-size widget swaps them, anything else snaps back with "no room".
- inside a widget only sideways swipes; up and down stay with the home (the action launcher complaint).
- levels shown by tiny dots on the right edge (nothing).
- no stacks for now: four sizes on one grid already give room, and the stack reviews are lukewarm.

## what the platform guidelines say

- android: a widget fills its grid cells; touch targets at least 48dp; when a widget gets bigger, show more, do not just scale up; no stale content; empty states must still look intended.
- apple: a widget is for a glance. the smallest size has one tap target and at most four pieces of information. tapping goes to exactly what was shown. 16pt margins, and inner corners concentric with the tile's corners. do not write instructions inside a widget. do not show "last updated".

## what both get right, and our current home does not

our home today (`braun.html`): a headline, then four 2x2 tiles of equal size, each a grid of small dots with a tiny label.

1. **no hero.** four equal squares give the eye nowhere to start. both references have one thing that is clearly the biggest.
2. **dots carry too much.** we draw tasks, month and messages as tiny dots; they need study to read. the references use dots for one picture and plain type for the fact.
3. **one size only.** they mix 1x1, 2x1, 2x2 and 4x2. size says importance.
4. **no small actions.** nothing's 1x1 and 2x1 widgets are where torch, record and timers live. we removed our row of switches for looking like clutter; as widgets on the grid they would belong.
5. **labels too faint.** 11px grey under a dot grid is easy to miss. theirs are few, but clear.
6. **apps have no names.** minimaa labels them; nothing does not. ours do not, and our icons are placeholders.

## what we already have that they do not

- the two-line headline that states what is live.
- reading and replying to a message without leaving home.
- a full page behind every widget, in the same style.
- light and dark both.

## proposal for our widgets (for the owner to accept or change)

most of this is now built in `braun.html` (2026-12-20). differences: the default home keeps four main widgets plus torch and timer instead of a hero clock and a week strip; a 4x2 clock and the 4x2 day rows can be picked in edit mode.


- **sizes:** 1x1 circle, 2x1 pill, 2x2 square or circle, 4x2 wide. four columns, 8px gaps.
- **anatomy of a 2x2:** one dot picture or one big number, one line of bold text for the fact, one line of mono for the context. nothing else.
- **dots only where a picture helps:** the clock, the weather symbol, the battery, the equaliser, the day-progress field. tasks and messages become text.
- **default home, top to bottom:** headline · dot clock as the hero (4x2) · week strip or next event (4x2) · music disc (2x2) and one more (2x2) · one row of 1x1 and 2x1 actions (torch, timer, record) · apps · dock.
- **state in the accent:** an action that is on fills with the accent. an unread count is an accent dot.
- **more inside a widget:** a tap opens the full page (we have these). a vertical swipe inside the widget for a second level can come later.
- **tiles:** keep our flat `--sf` fill; try a hairline outline for the dark theme, as minimaa does, because our fill is hard to see on black.
- **never write instructions inside a widget.**
- **inside a tile:** label top-left, value bottom-left, status mark top-right. text in three strengths only: 100, 60, 30 percent of the ink colour.
- **a tile that cannot work says why in dots** (`allow notifications`), and a tap on it opens the permission step.
- **a 2x2 may be a circle** when the content is round: clock, disc, compass.
- **leave the middle of the home empty by default.** widgets on top, apps and dock at the bottom.
