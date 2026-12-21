# long-press menu research

date: 2026-12-22. scope: the menu that opens when you hold an app icon or a widget on a phone home screen.

how to read this:
- "seen" means i opened the screenshot and looked. the files are in `refs/research/longpress/`.
- "source" means the number is in code or a doc page i fetched. link is next to it.
- sizes taken from screenshots are estimates. i scaled pixels against the screen width in the image. treat them as plus or minus 10%.
- "not verified" means i could not confirm it from a page or an image.

## what the best ones share

1. the menu is small. it is 55 to 60% of the screen width on pixel, ios and oxygenos. samsung goes to about 70%. none of the good ones are full width.
2. the held item stays visible and sharp, outside the menu. the menu sits next to it with a small gap (ios, oxygenos) or a small tail (pixel, samsung). it never covers the thing you are holding.
3. no title for apps. pixel, ios, samsung and oxygenos show no app name in the app menu, because the icon is right there. samsung shows a title only for widgets and folders, where there is no label on screen.
4. two groups, clearly split. app shortcuts are one group. launcher actions (info, remove, widgets) are another. pixel uses two stacked containers with a 2dp gap. samsung uses a darker footer band. oxygenos uses a thick grey bar. ios 18 puts the size row between them.
5. the launcher actions get compressed when space is tight. samsung always shows them as one row of icon plus label. pixel source collapses them to an icon-only row when shortcuts plus system actions are more than 6. nothing os shows an icon-only row. ios 18 shows widget sizes as an icon-only row.
6. one row style. icon about 20 to 24dp, one line of text, regular weight, 14 to 17sp. no subtitles, no chevrons, no badges.
7. few items. pixel shows 3 system actions plus up to 4 shortcuts. oxygenos shows 3 plus shortcuts. ios 18 widget menu has 3 rows plus the size row. apple's doc says an app can provide four quick actions. android's doc says most launchers show up to four shortcuts.
8. destructive actions go last. ios colours only that row red (text and icon). samsung and oxygenos keep it the same colour as the rest.
9. the rest of the screen steps back. ios 18 and oxygenos blur everything else hard. pixel does nothing to the background and relies on the tail and shadow.
10. the menu grows out of the held item. pixel source scales from 0.5 at the tail to 1.02, then settles to 1.0.
11. hold then drag still moves the icon. the menu does not block it. pixel source: move 16dp while holding and the menu closes and the drag starts.

## what makes it feel cheap

- a wide or full-width sheet for 3 actions. nothing os stretches its pills to about 92 to 95% of the screen width and it reads as a toolbar, not a menu tied to an item.
- a menu that covers the held item, or sits far from it, so you lose track of what you pressed.
- a title that repeats a label already on screen.
- every row separated by a full-width line. the good ones use no lines (pixel new style, niagara), inset hairlines (oxygenos, ios 18), or a gap.
- mixed row styles in one menu: some rows with icons and some without, or different text sizes.
- icon-only actions with no label for things people do rarely. nothing os shows info, trash and pin as bare icons. samsung shows the same kind of row with labels and it is clearer.
- destructive action in the middle of the list, or styled the same as a safe one and placed first.
- disabled or greyed rows. apple's doc says to hide unavailable items in a context menu, not dim them.
- too many rows. the pixel android 14 change made the three system actions a tall list, and the android 17 beta report says google is already folding some back into an icon row.
- no motion, or a plain fade in the middle of the screen with no link to the item.
- no change to the background and no tail, so the menu floats with nothing tying it to the item.
- a tail that points at the wrong place when the menu flips sides.

## product by product

| product | width (share of screen) | row height | corner radius | icons | text | destructive | anchor | rest of screen | actions visible | grouping |
|---|---|---|---|---|---|---|---|---|---|---|
| pixel launcher, android 13/14 (seen) | about 55% (216dp in source) | 52dp in source, looks about 54dp with the gap | each row is its own pill: big radius on outer ends, 4dp on inner ends (source) | left, 20dp for system actions, 35dp round for shortcuts (source) | 14sp (source), regular | none in app menu. "remove" is a drag target at the top | tail 12x10dp pointing at the icon centre (source). menu edge lines up with the icon | untouched. no dim, no blur | a14: app info + shortcuts, or app info, pause app, widgets as a list | every row a separate pill, 2dp apart. notification card below in a13, removed in a14 |
| pixel launcher, newer style, a14 qpr and a16 (seen) | about 55% | about 52dp | one container per group, radius about 26dp (lawnchair copy of the source uses 26dp) | left. line icons in a16, filled in a16 qpr1 | 14sp regular | none | tail at the bottom corner, pointing at the icon | untouched | 3 system (app info, pause app, widgets) + up to 4 shortcuts | two containers, 2dp gap. when total is over 6 the system actions collapse to one icon-only row (source) |
| pixel widget hold, a16 qpr3 (seen) | pill about 40% | about 40dp | full pill | x icon on the left | one word, about 14sp | it is the only action. dark pill, not red | small tail from the pill to the widget's top handle | untouched | 1 (remove) | widget gets an outline and 4 round handles, one per side |
| ios 18 app menu (seen) | about 56 to 60% | about 37 to 44pt | about 13pt | right side, monochrome | left aligned, about 17pt regular | red text and red icon. "remove app" is near the end, above "require face id" | no tail. about 8pt gap. menu edge lines up with the icon edge | heavy blur plus slight dim. held icon stays sharp and full colour | 3 app actions + size row + 4 system rows | hairlines between rows. icon-only widget size row splits app actions from system actions |
| ios 18 widget menu (seen) | about 58% | same | about 13pt | right | left, regular | "remove widget" red, last | no tail, about 8pt gap under the widget, left edges line up | heavy blur. widget stays sharp | edit widget, size row (4 icons), edit home screen, remove widget | hairlines. current size is the dark icon |
| ios 26 app menu (seen, apple user guide image) | about 61% | about 40 to 44pt | about 26pt, much rounder than ios 18 | left side now | about 17pt regular | red text and red icon, last row | no tail. opens right under the icon and overlaps the rows below | home screen behind looks sharp in this image. the menu is frosted glass | size row (5 icons) + 4 app actions + edit home screen, require face id, remove app | no lines at all. spacing only |
| one ui 7 app menu (seen, samsung support) | about 70% | list rows about 40dp. footer about 60dp | about 22dp | list: left, in a round chip. footer: icon on top, label under | list about 16sp. footer labels about 12sp | "uninstall" in the footer, same colour as the rest | small tail at the bottom pointing at the icon | wallpaper still visible. dim amount not verified | 4 shortcuts + 4 footer buttons (select, remove or add to home, uninstall, widgets) | one container. footer is a darker band |
| one ui 7 widget menu (seen) | about 67% | title about 50dp, footer about 60dp | about 22dp | footer: icon on top, label under. info icon at the right of the title | title bold and centred | "remove" in the middle of the footer, not coloured | tail pointing up at the widget. widget gets corner brackets | same as above | title + info, then create stack, remove, settings | title band, footer band |
| one ui 7 folder menu (seen) | about 45% | same | about 20dp | same footer style | folder name + pencil on the right | "remove" last, not coloured | under the folder | same | name, then select, enlarge, remove | same |
| oxygenos 15 (seen) | about 57% | about 55dp | about 20dp | left, outline, about 24dp | about 17sp regular | "remove" third, not coloured | no tail. about 10dp gap. right edges line up | strong blur. every other icon is a blob. held icon sharp, label hidden | app info, edit, remove + app shortcuts | inset hairlines that start at the text. thick grey bar before the shortcuts |
| nothing os 3, app drawer (seen) | about 92 to 95% | about 48dp | full pill | icon only, no labels, spread across the pill | only the "widgets" pill has text | trash icon in the middle, not coloured | sits in the grid where the row was. no tail seen | slightly dimmed in one shot, blurred in the other | info, uninstall, pin (+ widgets pill, + shortcuts) | separate pills stacked |
| niagara, app pop-up (seen, help centre) | about 77% | about 59dp | about 24dp | left, about 34dp squircle | title bold about 20sp, rows about 17sp regular | none | card opens under the app's row in the list | not dimmed in the shot | title + edit pencil, 4 shortcuts | no lines. title row then list |
| olauncher (source only, no screenshot) | inline, replaces the app row | one row | none | icon on top, label under | 12sp (source) | "delete" first, not coloured | it is the row itself | not verified | delete, rename, hide, info, close | one row |
| lawnchair | uses the aosp launcher3 popup, same numbers as pixel above (source). no screenshot found | | | | | | | | | |
| kvaesitso, smart launcher 6, before launcher, minimalist phone | not verified. no usable screenshot of the hold menu found | | | | | | | | | |
| one ui 6, one ui 8, colors os, ios 17 | not verified. no screenshot found | | | | | | | | | |

extra notes from the screenshots:
- pixel a13 showed a notification card inside the popup. a14 removed it (9to5google, link below).
- pixel shortcut rows in the old style had a "=" drag handle on the right, to drag a shortcut out to the home screen. the new style drops the handle.
- ios 18 widget and app menus share one layout. the only difference is which rows are in it.
- ios 18 has a second way to resize: in jiggle mode the widget gets a thick curved handle on its bottom right corner (seen).
- pixel before a16 qpr3: you remove a widget by dragging it to a "remove" target at the top while the page shrinks into an outline (seen). qpr3 adds the pill.
- android authority reports plus and minus resize buttons in a16 qpr3 beta 2, and a "move" entry plus an icon row for bubble and app lock in a later beta. text read, images not loaded, so the look is not verified.

## guideline numbers

### material 3 menu (compose source, read directly)

from `Menu.kt` and `MenuTokens.kt` in androidx:
https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Menu.kt
https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MenuTokens.kt

- item min width 112dp, max width 280dp
- item height 48dp
- item horizontal padding 12dp
- menu vertical padding 8dp
- gap between leading icon and text 8dp (12dp with a mouse)
- group vertical padding 2dp, group min height 32dp
- keeps 48dp from the top and bottom of the screen, 8dp from the sides
- container shape: corner extra small = 4dp (`ShapeTokens.kt`)
- container elevation: level 2 = 3dp (`ElevationTokens.kt`)
- container colour: surface container
- motion: scale uses the "fast spatial" spring, fade uses the "fast effects" spring. standard scheme values in `StandardMotionTokens.kt`: fast spatial damping 0.9, stiffness 1400. fast effects damping 1.0, stiffness 3800.
- typography token for the item label: not verified.

material 3 expressive "vertical menu" (9to5google write-up, images seen):
https://9to5google.com/2025/11/22/material-3-expressive-menus/
- rounder container, selection highlight is inset and rounded, not full width.
- new "with gap" option next to "with divider" to split groups. quoted rules: "avoid changing the size of the gap", "limit the number of gaps in a menu to one or two", "don't use gaps in scrollable menus".
- exact radius for the new menu: not verified.

### aosp launcher popup (the pixel menu), from source

read from the lawnchair repo, which carries the launcher3 files:
https://github.com/LawnchairLauncher/lawnchair/blob/15-dev/res/values/dimens.xml
https://github.com/LawnchairLauncher/lawnchair/blob/15-dev/src/com/android/launcher3/popup/ArrowPopup.java
https://github.com/LawnchairLauncher/lawnchair/blob/15-dev/src/com/android/launcher3/popup/PopupContainerWithArrow.java
https://github.com/LawnchairLauncher/lawnchair/blob/15-dev/src/com/android/launcher3/popup/PopupPopulator.java

sizes:
- item width 216dp, item height 52dp, item vertical padding 12dp
- gap between containers 2dp, inner corner 4dp, single item radius 100dp (full pill)
- padding start 10dp, end 14dp
- shortcut icon 35dp (comment says it should look like 32dp). system action icon 20dp
- text starts 54dp from the left on shortcut rows. text size 14sp
- tail 12dp wide, 10dp tall, tip radius 2dp, centre 26dp from the menu edge
- elevation 2dp
- icon-only header row: 52dp tall, 48dp touch target per icon

counts:
- `MAX_SHORTCUTS = 4`, of which `NUM_DYNAMIC = 2` are kept for dynamic shortcuts when there are more than four.
- `SHORTCUT_COLLAPSE_THRESHOLD = 6`: if shortcuts plus system actions are more than 6, system actions become one icon-only row and "widgets" gets its own row.

motion (the newer set of values in the file):
- open: scale x and y from 0.5 to 1.02 in 200ms with the "emphasized decelerate" curve, then 1.02 to 1.0 in another 200ms with path curve (0.3, 0, 0.33, 1). fade in 83ms, linear.
- close: scale 1.0 to 0.5 in 233ms with "emphasized accelerate". fade out 83ms, starting after 150ms.
- the scale pivot is the tail, so the menu grows out of the icon.
- older values in the same file: open 276ms, close 200ms.

hold and drag:
- long press time: launcher uses 0.75 of the system value (`CheckLongPressHelper.java`). the system default is 400ms (`ViewConfiguration.java` in aosp). so 300ms.
  https://github.com/LawnchairLauncher/lawnchair/blob/15-dev/src/com/android/launcher3/CheckLongPressHelper.java
  https://github.com/aosp-mirror/platform_frameworks_base/blob/master/core/java/android/view/ViewConfiguration.java
- the menu opens first. the drag only starts once the finger moves more than 16dp (`deep_shortcuts_start_drag_threshold`). then the menu goes away and the icon follows the finger.
- when the drag view appears it zooms in 150ms (`VIEW_ZOOM_DURATION` in `DragView.java`).
- haptic: `Workspace.java` calls `performHapticFeedback(HapticFeedbackConstants.LONG_PRESS)`. which exact moment it fires was not checked.

### android app shortcuts doc

https://developer.android.com/develop/ui/views/launch/shortcuts
- "Most supported launchers display up to four shortcuts at a time, including both static and dynamic shortcuts."
- "The maximum number of shortcuts a device supports varies. Use the getMaxShortcutCountPerActivity() method to determine how many shortcuts a particular device supports."
- order: the launcher source sorts by rank with manifest shortcuts before dynamic ones (comment in `PopupPopulator.java`).

### apple hig, context menus

https://developer.apple.com/design/human-interface-guidelines/context-menus
- "Aim for a small number of menu items."
- "Hide unavailable menu items, don't dim them."
- "Aim to place the most frequently used menu items where people are likely to encounter them first." it adds that the menu can open above or below the item, "so you might also need to reverse the order of items to match the position of the menu."
- "In general, you don't want more than about three groups in a context menu."
- destructive items: "list them at the end of the menu and identify them as destructive". "The system can display a destructive menu item using a red text color."
- "A context menu seldom displays a title."
- submenus: "keep them to one level."
- preview: "the system animates the preview image as it emerges from the content, dimming the screen behind the preview and the menu."

### apple hig, home screen quick actions

https://developer.apple.com/design/human-interface-guidelines/home-screen-quick-actions
- "you can provide a total of four."
- "a Home Screen quick action menu also lists items for removing the app and editing the Home Screen."
- each action has "a title, an interface icon on the left or right (depending on your app's position on the Home Screen), and an optional subtitle."
- "Don't use an emoji in place of a symbol or interface icon."

### feel, things i could not pin to a page

- ios: press, slide to a row, release to pick it, without lifting. not verified from a page. known behaviour.
- ios: haptic tap when the menu opens. not verified from a page.
- ios: blur radius and dim amount. not verified. in the ios 18 shots the icons behind are unreadable blobs.
- pixel: the android police piece describes the open as expanding "from the icon itself" and bouncing back slightly. matches the source numbers above.
  https://www.androidpolice.com/android-13-qpr3-bouncy-popup-pixel-launcher/

## saved images

folder: `refs/research/longpress/` (22 files, about 3.1 mb)

- `pixel-a13-app-menu-notification.jpg` : android 13. app info and pause app as separate pills, notification card under them, tail to the icon.
- `pixel-a13-app-menu-shortcut-notification.jpg` : android 13. app info, one shortcut with "=" handle, notification card with a count badge.
- `pixel-a14-app-menu.jpg` : android 14. app info plus one shortcut. two dark pills, tail, no dim.
- `pixel-a13qpr3-old-vs-new-popup.jpg` : side by side. old: icon-only header row plus separate pills. new: one container for pause app, app info, widgets and one for shortcuts.
- `pixel-a16-vs-a16qpr1-app-menu-photo.jpg` : photo of two phones. line icons vs filled icons. same two-container layout.
- `pixel-a16-widget-drag-to-remove-old.jpg` : widget being dragged to the "remove" target at the top, page shown as an outline.
- `pixel-a16qpr3-widget-hold-remove-and-handles.jpg` : held widget with a dark "x remove" pill above it and four round resize handles.
- `ios18-widget-menu-and-app-menu.jpg` : ios 18. left: widget menu with size row, edit home screen, red remove widget. right: app menu with shortcuts, size row, system rows. background blurred.
- `ios18-widget-menu-size-row.jpg` : ios 18. widget menu close up: edit widget, four size icons, edit home screen, remove widget. second phone shows the result.
- `ios18-jiggle-widget-resize-handle.jpg` : ios 18 edit mode. minus badges and the curved resize handle on the widget corner.
- `ios26-app-quick-actions.png` : ios 26, from apple's user guide. glass menu, icons on the left, size row on top, red remove app last.
- `oneui7-home-app-hold-menu.png` : one ui 7 home. four shortcuts, then footer row: select, remove, uninstall, widgets.
- `oneui7-drawer-app-hold-menu.png` : one ui 7 app drawer. same menu, footer has "add to home" in place of "remove".
- `oneui7-widget-hold-menu.png` : one ui 7 widget. corner brackets on the widget. menu: title with info icon, then create stack, remove, settings.
- `oneui7-folder-hold-menu-support.png` : one ui 7 folder. name with pencil, then select, enlarge, remove.
- `oneui7-folder-hold-menu.jpg` : same folder menu on a real wallpaper, from a review.
- `oxygenos15-app-hold-menu.jpg` : oxygenos 15. app info, edit, remove, thick bar, one shortcut. everything else blurred.
- `nothing-os3-drawer-app-hold-menu.jpg` : nothing os 3 drawer. icon-only pill (info, trash, pin) and a "widgets" pill.
- `nothing-os3-drawer-app-hold-menu-2.jpg` : nothing os 3 drawer, second source. icon-only pill with four icons and a shortcut row.
- `niagara-app-popup-shortcuts.png` : niagara pop-up card. bold app name, edit pencil, four shortcut rows.
- `material3-expressive-menu-gap-vs-divider.jpg` : material 3 expressive menu, group split by a gap vs by a divider.
- `material3-expressive-menu-gap.jpg` : material 3 expressive menu, single container vs two with a gap.

thrown away after looking: kvaesitso repo screenshots (no hold menu), olauncher store screenshots (no hold menu), smart launcher blog images (marketing), one ui 7 settings and widget picker shots, a niagara settings screen, android 17 search bar shots.

## sources i could not reach or use

- reddit: skipped on purpose.
- the search tool with page text hit its rate limit after one query. the rest was plain web search plus direct page fetches.
- medium (niagara blog): blocked the fetch.
- phonearena one ui 7 review and gadgethacks ios 18 page: returned an empty shell.
- android authority articles: text read, images load by script and were not fetched.
- m3.material.io spec pages: not fetched. numbers come from the compose source instead.
- no screenshots found for: lawnchair, kvaesitso, smart launcher 6, olauncher, before launcher, minimalist phone, one ui 6 and 8, coloros, ios 17 hold menus.

## recommendations for a small dark minimal launcher

the current card (name on top, shortcuts in a list, one row of icon plus label buttons at the bottom) is the samsung layout. that is a good base. these are the changes and numbers. the numbers are my picks, built from the sources above. they are proposals for the owner to accept or reject, and a starting point to check on the phone. where they clash with `docs/DESIGN.md`, that file wins.

size and shape
- width: 232dp. go to 248dp when the bottom row has 5 buttons. that is 59 to 63% of a 393dp screen. never full width.
- outer radius 22dp. inner radius between groups 6dp.
- one dark surface, a little lighter than the wallpaper scrim. no border, or a 1dp border at about 8% white.
- keep 8dp from screen edges.

rows
- shortcut rows: 48dp tall. icon 20dp on the left, 14dp from the edge, 12dp gap to the text. text 14sp, regular weight, one line, cut with an ellipsis.
- at most 4 shortcuts. if the app has none, the group is not drawn at all.
- no lines between rows.

bottom action row
- 60dp tall. equal columns. each column at least 48dp wide.
- icon 20dp on top, label 11sp under it, 4dp between them. labels one word, lowercase.
- split it from the shortcuts with a 2dp gap or a slightly darker band. one split only.

title
- app list and home apps: drop the name. the held item is visible right there. this is what pixel, ios, samsung and oxygenos do.
- widgets: keep the name, since a widget has no label. 14sp, medium weight, one line, 44dp tall.

order of actions (most used first, destructive last)
- app list: add, rename, hide, info, uninstall.
- home app: rename, change, info, remove, uninstall. "remove" only takes it off the home. "uninstall" stays last.
- widget: change, info, remove. rename only if widgets really have a name the user sees. uninstall does not belong on a widget.
- uninstall is marked by position (last), not by the orange accent. in this design the accent means "now", so it should not also mean "danger". options to raise with the owner: keep uninstall in the ink colour like samsung and oxygenos, or give it a muted red like ios. remove stays neutral either way, since it loses nothing.
- hide an action that does not apply (system app cannot be uninstalled). do not grey it.
- if the menu opens above the item, reverse the group order so the action row stays nearest the finger.

anchor
- gap of 8dp between the menu and the held item. line up the menu edge with the item edge on the side that has room.
- open below when there is room, else above. no tail needed when the gap is this small and the background is dimmed. if the background is left untouched, add a tail like pixel's (12 by 10dp).
- the held item stays at full brightness, above the scrim. a small lift is enough: scale to 1.04.

rest of the screen
- black scrim at about 30%, faded in over 100ms. blur only if it is free on the device. a scrim alone already beats pixel, which does nothing.
- tap outside closes. back closes.

motion
- hold time 300ms, same as the stock launcher.
- one short haptic the moment the menu appears.
- open: scale from 0.5 to 1.0 with the pivot at the corner nearest the item, 200ms, strong ease out. fade in 80ms. a 2% overshoot is optional. skip it if the launcher's tone is calm.
- close: 150 to 230ms, ease in, scale back toward the item, fade in the last 80ms.
- picking an action: close first, then act. do not stack a second menu.

hold then drag
- menu opens at 300ms while the finger is still down.
- if the finger then moves more than 16dp, close the menu and start moving the item.
- nice to have later: slide onto a row and release to pick it. needs the menu to track the finger without a lift.

leave out
- notifications inside the menu. pixel removed them in android 14.
- subtitles, chevrons, submenus.
- icon-only actions without labels.
- lines between every row.
- more than 4 shortcuts or more than 5 actions.
- a title that repeats the visible label.
