# widget library research: how phone home screens add, place, resize and remove widgets

Checked 22 December 2026. Every factual claim has a source link. "Not verified" means I could not confirm it from a source or a screenshot. Screenshots I actually opened are in `/tmp/claude-1000/s/058891698311/scratchpad/research/img-widgets/` and listed near the end.

## the short version

- Every good picker has the same four steps: open from a long-press on empty home screen, browse previews, pick a size, place. They differ in how much dragging they demand.
- The clearest trend since 2024 is **tap to add with auto-placement**, with drag kept as the second option. Pixel added it in Android 15, Samsung and iOS already had it.
- The second trend is **resize and settings on the widget itself** after placing (handles, a size row in the long-press menu, a pencil), so the size choice in the picker is not final.
- The common failures are: previews that do not match the real widget, a setup screen that dead-ends, resizing with no visual feedback, and widgets that sit empty with no explanation.

## pixel launcher (android 14 to 16)

**Entry.** Touch and hold empty home screen space, tap Widgets. Or touch and hold an app icon, tap Widgets. ([Pixel help](https://support.google.com/pixelphone/answer/2781850?hl=en))

**Browse.** A bottom sheet titled "Widgets" with a search field at the top. Since Android 15 the top of the list has system suggestions in categories such as Essentials, Suggested for you, News & magazines. ([9to5Google, May 2024](https://9to5google.com/2024/05/21/android-15-add-widget/)) Below that is a list of apps; each row is app icon, app name, "N widgets", and a chevron that expands the row in place. ([Pixel help](https://support.google.com/pixelphone/answer/2781850?hl=en)) After Android 16 QPR2 (December 2025) the suggestions and the app list became two tabs, "Recommended" and "Browse", switched by a floating pill at the bottom of the sheet. Only one blog reports this, but its screenshots show it clearly. ([Jetstream](https://jetstream.blog/en/google-pixel-widget-tab-ui-refresh-android-16-qpr2/)) A "Show all" button that hides most widgets by default was found in code in January 2025; whether it shipped is not verified. ([Android Authority](https://www.androidauthority.com/pixel-filtered-widgets-3513018/))

**Preview.** Each widget is drawn at roughly real proportion, with its name and grid size ("4 × 1", "2 × 2") centred underneath, and a one-line description if the app supplied one (seen in screenshots). From Android 15, apps can push a preview built from the person's own data instead of placeholder content. ([9to5Google](https://9to5google.com/2024/05/21/android-15-add-widget/), [Android docs](https://developer.android.com/develop/ui/views/appwidgets/previews))

**Size.** Not chosen in the picker. Each entry has one default size; you resize after placing.

**Place.** Two ways. Touch and hold the preview, the sheet goes away, you see your home screens, slide and drop. ([Pixel help](https://support.google.com/pixelphone/answer/2781850?hl=en)) Or tap the preview: an "+ Add" pill appears under it (it replaces the name and size label) and one more tap places it. Before Android 15 a tap only showed a toast, "Touch & hold to move a widget". ([9to5Google](https://9to5google.com/2024/05/21/android-15-add-widget/))

**No room.** With Add, "if there's no opening on your current homescreen, the widget is placed on the next available space". ([9to5Google](https://9to5google.com/2024/05/21/android-15-add-widget/)) What happens when you drag onto a full page is not verified.

**Afterwards.** Resize: touch and hold, lift; an outline with dots on the sides appears; drag the dots; tap outside to finish. Move: touch and drag. Remove: drag up to "Remove". ([Pixel help](https://support.google.com/pixelphone/answer/2781850?hl=en)) Settings: if the widget declares itself reconfigurable, a pencil button shows in its bottom-right corner while the resize outline is up. ([Android docs](https://developer.android.com/develop/ui/compose/glance/configuration))

**New in 2026.** Pixel 10 and newer have "Create My Widget": Widgets, then Create, describe the widget in text, review a preview, tap "+ Add". Editing is touch and hold, Edit, type the change. ([Pixel help](https://support.google.com/pixelphone/answer/18835879?hl=en)) I did not check whether Android 17 changed the picker again: not verified.

## samsung one ui home (one ui 7 and 8)

**Entry.** Touch and hold the home screen, tap Widgets. ([Samsung US](https://www.samsung.com/us/support/answer/ANS10000945/))

**Browse.** "Recommended widgets at the top of the screen; swipe up to view the additional widgets." ([Samsung US](https://www.samsung.com/us/support/answer/ANS10000945/)) One UI 7 reworked this: the recommended list now lets you "preview various formats of selected widgets at once". ([Samsung CA](https://www.samsung.com/ca/support/mobile-devices/changes-to-the-home-screen-on-the-samsung-galaxy-devices/)) There is a search bar and then groups per app. ([Sammyfans, via search result](https://www.sammyfans.com/2024/12/31/widgets-heres-everything-new-in-samsung-one-ui-7-0/)) I could not get a screenshot of the picker itself: layout not verified.

**Size and place.** "Select a widget, and then select your desired widget option. Tap Add." Samsung's own steps describe tap-then-Add, not drag, and say "Repeat this process to add more widgets". ([Samsung US](https://www.samsung.com/us/support/answer/ANS10000945/))

**Afterwards.** Move: touch and hold, drag. While dragging, the screen dims and a dot grid plus an outline of the target cells appear (seen in screenshots). Resize: drag the white border; the frame is drawn as four corner brackets and the widget's text re-wraps as it grows. "Apps and widgets on the Home screen will automatically adjust to make space." Tap outside to save. ([AT&T tutorial, Galaxy Z Fold7](https://www.att.com/device-support/article/140762/samsung/galaxy-z-fold7/)) Settings: touch and hold, Settings, where Samsung's own widgets offer background colour and transparency plus per-widget options. Remove: touch and hold, Remove. ([Samsung US](https://www.samsung.com/us/support/answer/ANS10000945/))

**Stacks.** Touch and hold a widget, Create stack, pick another widget, Add. Swipe left or right on the stack to switch. Edit stack lets you add with a plus and remove with a red minus. Auto rotate is gone since One UI 6.1.1. ([Samsung US](https://www.samsung.com/us/support/answer/ANS10000945/)) A community post says you can also drop a same-size widget onto another and that a stack holds up to 7; not verified officially. ([Samsung community](https://r2.community.samsung.com/t5/Tech-Talk/One-UI-Tip-Declutter-with-Stacked-Widgets/td-p/22304416))

**Other.** One UI 7 added name labels under Samsung's widgets so they line up with icons; the label eats some widget height. Home screen editing is blocked in landscape. ([Samsung CA](https://www.samsung.com/ca/support/mobile-devices/changes-to-the-home-screen-on-the-samsung-galaxy-devices/))

## nothing os

**Entry and place.** Long-press empty space, choose Widgets in the pop-up, drag the widget out. ([Nothing support, via search result](https://support.nothing.tech/hc/en-us/articles/39997519002385-How-do-I-add-the-Nothing-Ear-widget-to-the-Phone)) Whether Nothing has a tap-to-add button is not verified.

**Browse.** Nothing OS 3.0 (late 2024) redesigned the widget library into two pages: Nothing's own widgets first, "swipe left to browse third-party widgets". ([Nothing changelog, via search result](https://nothing.community/d/22838-nothing-phone-2a-nothing-os-v30-241210-2057-changelog), [Beebom](https://beebom.com/nothing-os-3-0-hands-on-review/)) An Android Authority writer said he would prefer Google copy this two-page swipe layout. ([Android Authority](https://www.androidauthority.com/pixel-filtered-widgets-3513018/)) I could not get a screenshot of the library: layout not verified.

**Sizes.** Nothing OS 4.0 (November 2025) added 1×1 and 2×1 versions of Weather, Pedometer and Screen Time. ([Gizmochina](https://www.gizmochina.com/2025/11/22/whats-new-nothing-os-4-0-update-android-16/))

**Recent changes.** 4.0 also added Playground, where people make widgets by describing them to an AI, and a "Widget Drawer" that keeps those in one place. ([Gizmochina](https://www.gizmochina.com/2025/11/22/whats-new-nothing-os-4-0-update-android-16/), [Android Authority](https://www.androidauthority.com/nothing-essential-apps-3602447/)) Playground's gallery is a 4-column grid of square grey tiles, each with the widget centred, its name top-left in small caps, a like count top-right and the author bottom-left (seen in screenshot). Nothing OS 5.0 is out as of September 2026 and made the Glyph Timer a home and lock screen widget. ([Beebom](https://gadgets.beebom.com/guides/best-nothing-os-widgets))

**Per-widget behaviour.** Tapping the Glyph Timer widget opens a large card over a blurred home screen with the dial, a Seconds/Minutes switch, Start, and a round close button below. The Pedometer has a one-setting page (daily goal with minus and plus) and a hint, "Swipe up on the widget to access different functions" (seen in screenshots, [Beebom](https://gadgets.beebom.com/guides/best-nothing-os-widgets)).

## ios (18, 26, 27)

**Entry.** Touch and hold the background until icons jiggle, tap Edit (top-left), tap Add Widget. The Edit menu has four rows: Add Widget, Customize, Edit Wallpaper, Edit Pages. ([Apple support, September 2026](https://support.apple.com/en-us/118610), screenshot)

**Browse.** "Scroll or search to find the widget you want, tap it." ([iPhone User Guide, iOS 27](https://support.apple.com/guide/iphone/iphb8f1bf206/ios)) I did not get a current screenshot of the gallery's first page: layout not verified.

**Size.** After tapping a widget you "swipe through the size and style options", then tap Add Widget. ([iPhone User Guide](https://support.apple.com/guide/iphone/iphb8f1bf206/ios)) The detail sheet shows the app name and a close button at the top, a title, one description line, one large preview card per page, page dots, and a full-width Add Widget button pinned to the bottom (seen in an older screenshot, [iDownloadBlog](https://www.idownloadblog.com/2022/04/06/how-to-use-widgetsmith/)).

**Place.** Add Widget drops it on the current page; "while the apps are still jiggling, move the widget where you want it", then tap Done. ([iPhone User Guide](https://support.apple.com/guide/iphone/iphb8f1bf206/ios)) What happens when the page is full is not verified.

**Afterwards.** Touch and hold a widget: the menu's top row is four small size icons, then Edit Widget, Edit Home Screen, Remove Widget in red. ([Apple support](https://support.apple.com/en-us/118610), screenshot) Since iOS 18 a curved handle sits on the bottom-right corner of each widget in jiggle mode; drag it to grow or shrink. ([9to5Mac](https://9to5mac.com/2024/07/16/ios-18-lets-you-change-widget-sizes-right-from-your-home-screen)) An app icon can be turned into its widget from the same size row, and back. ([iPhone User Guide](https://support.apple.com/guide/iphone/iphb8f1bf206/ios)) Remove asks for confirmation; in jiggle mode each widget also has a minus badge. ([Apple support](https://support.apple.com/en-us/118610))

**Stacks.** Drag one widget onto another, up to 10. Edit Stack lets you reorder and toggle Smart Rotate and Widget Suggestions. ([Apple support](https://support.apple.com/en-us/118610))

## other launchers

**Niagara.** No grid. One slot above or below the clock: long-press the clock, tap "Add custom widget". Adding a second widget makes the launcher offer a stack (up to four, swipe to switch); stacks and per-app pop-up widgets need Pro. ([Niagara help](https://help.niagaralauncher.app/article/41-adding-multiple-widgets)) An empty pop-up shows its own instruction text: "Long-press this pop-up and tap on Edit pop-up to add apps, shortcuts or a widget" (seen in screenshot). User reports: resizing inside a pop-up "gives no visual feedback", the main widget "constantly resizes itself", and one size is forced on every widget in a stack. ([feedback board](https://niagaralauncher.featurebase.app/p/widget-resizing-inside-pop-up-folder-gives-no-visual-feedback), [same](https://niagaralauncher.featurebase.app/p/main-widget-constantly-resizes-itself), [same](https://niagaralauncher.featurebase.app/p/widget-size-per-widget-in-widget-stack))

**Smart Launcher 6.** Its picker is a full-screen page titled "Widgets" with back and search icons. First section is "Smart widgets: responsive and dynamic widgets by Smart Launcher", shown as a 2-column grid of square preview cards with a name and a "Responsive" tag under each; Pro-only ones carry a "Pro" label (seen in [Play Store](https://play.google.com/store/apps/details?id=ginlemon.flowerfree) screenshot). Widgets can be placed freeform and are rearranged when the grid size changes. ([SL6 changelog](https://docs.smartlauncher.net/faq/changelog/6.0)) Built-in widgets change layout when resized below a limit. ([Smart Launcher blog, April 2026](https://www.smartlauncher.net/blog/the-sticky-update)) Exact add steps are not verified.

**Kvaesitso.** Widgets are a vertical list, not a grid; the clock is always first. You press "Edit widgets" and each widget gets a tune icon that opens its own settings (weather: compact mode; calendar: which calendars, hide all-day events). ([docs](https://kvaesitso.mm20.de/docs/user-guide/widgets/weather-widget.html), [docs](https://kvaesitso.mm20.de/docs/user-guide/widgets/clock.html), [docs](https://kvaesitso.mm20.de/docs/user-guide/widgets/calendar-widget.html)) Settings are stored per widget. ([release notes](https://newreleases.io/project/github/MM2-0/Kvaesitso/release/v1.24.0)) The calendar page documents why a calendar may not show up, which is the kind of empty state a calendar widget has to explain. Add and reorder steps are not verified.

**Lawnchair.** Its docs only cover problems: widgets with a setup screen can fail to appear, and the suggested fix is to switch default launcher and back. ([Lawnchair docs](https://docs.lawnchair.app/troubleshooting/widget-issues)) Picker layout not verified.

**Minimaa.** Its store screenshots show fixed widget slots. Tapping a slot opens a bottom sheet titled "Widget, choose active widget" with a plain text list (icon, name, tick on the current one). No sizes, no drag. ([Play Store](https://play.google.com/store/apps/details?id=com.minimaa.minimal.detox.launcher)) Behaviour beyond the screenshot is not verified.

## widget apps

**KWGT.** You add an empty KWGT widget of a chosen size from the system picker, then tap it to open the editor, pick a preset from an installed pack, adjust, save. ([SammyGuru](https://sammyguru.com/kwgt-ultimate-guide/)) The current app has an Explore screen with "New widget" and "Import" buttons, a "Currently applied" row with edit pencil, and pack lists (seen in [Play Store](https://play.google.com/store/apps/details?id=org.kustom.widget) screenshot).

**Widgetsmith.** Design first, place second. In the app, widgets are listed by size ("Small #1", "Medium #1") with a thumbnail and an "Add Small Widget" link. Then on the home screen you add a Widgetsmith widget of that size, and choose which design it shows through Edit Widget. ([Widgetsmith FAQ](https://widgetsmith.app/widgetsmith-faq), [iDownloadBlog](https://www.idownloadblog.com/2022/04/06/how-to-use-widgetsmith/)) The FAQ tells people to rename widgets so they can find them, which shows the default names are a known problem. The gallery card for an unconfigured widget is a grey box with instructions in it (seen in screenshot).

## what google and apple tell developers

**Android.**
- A widget with no preview image, or an inaccurate one, is "low quality". ([widget quality](https://developer.android.com/design/ui/mobile/guides/widgets/widget_quality_guide))
- Top tier: the preview "includes user content, applies a system theme, or both", the widget has a helpful description and a unique name, and it resizes to 2×1 plus at least two of 1×1, 2×2, 4×2, 4×4. ([same](https://developer.android.com/design/ui/mobile/guides/widgets/widget_quality_guide))
- "Imagine the widget picker as a shopping window." Do not publish several widgets that differ only in colour or shape; make that a setting. ([discovery](https://developer.android.com/design/ui/mobile/guides/widgets/discovery-promotion))
- Limit picker previews to 6 to 8 variations per app. ([configuration](https://developer.android.com/design/ui/mobile/guides/widgets/configuration))
- Only open a setup screen during placement if the widget would be empty without it. Otherwise ship a good default and let people configure later. Keep setup to 1 or 2 screens, show a preview while customising, and never cancel the add if setup is abandoned. ([configuration](https://developer.android.com/design/ui/mobile/guides/widgets/configuration))
- Empty and signed-out states must fill the widget and show "a distinct use case or a call to action". ([widget quality](https://developer.android.com/design/ui/mobile/guides/widgets/widget_quality_guide))
- When a widget grows, rearrange to show more; "don't scale text and icons linearly". ([same](https://developer.android.com/design/ui/mobile/guides/widgets/widget_quality_guide))

**Apple.**
- "Design a realistic preview"; use real data, or realistic sample data if real data is slow. ([HIG](https://developer.apple.com/design/human-interface-guidelines/widgets))
- Descriptions start with a verb ("See the current weather conditions...") and never say "This widget shows". ([HIG](https://developer.apple.com/design/human-interface-guidelines/widgets))
- "Group your widget's sizes together, and provide a single description" so people do not think each size is a different widget. ([HIG](https://developer.apple.com/design/human-interface-guidelines/widgets))
- Offer several sizes only when it adds value; do not just stretch the small one. ([HIG](https://developer.apple.com/design/human-interface-guidelines/widgets))
- Loading state is a skeleton of the real layout; signed-out state says what signing in gets you. ([HIG](https://developer.apple.com/design/human-interface-guidelines/widgets))

## criticism worth keeping in mind

- "Android widgets are often ugly, unoptimized... require several hoops to specify the exact station". The complaint is inconsistent design and painful setup. ([Android Authority, 2026](https://www.androidauthority.com/if-android-killed-widgets-i-wouldnt-miss-them-3631838/))
- Google's own widgets are more useful on iOS because they have per-widget options; Samsung's shared options (shape, colour, opacity) across all its widgets are held up as the model. ([Android Authority](https://www.androidauthority.com/google-widgets-better-iphone-than-android-3511901/))
- Top reader comment on the Add button story: the missing feature was stacks. ([9to5Google](https://9to5google.com/2024/05/21/android-15-add-widget/))
- Niagara's resize complaints above: no feedback while resizing reads as broken.
- I found no formal usability study of widget pickers: not verified that one exists.

## images (all opened and looked at)

Pixel
- `pixel-a16qpr2-recommended-tab.jpg` – https://jetstream.blog/wp-content/uploads/2025/12/Android-16-QPR2-1-6.jpg – sheet with drag handle, title, search field, suggestion cards in a loose 2-column layout, app icon + name under each, floating Recommended/Browse pill at bottom.
- `pixel-a16qpr2-browse-tab.jpg` – https://jetstream.blog/wp-content/uploads/2025/12/Android-16-QPR2-2-4.jpg – one-column app list: icon, name, widget count, chevron on the right.
- `pixel-a16qpr2-before.jpg` – https://jetstream.blog/wp-content/uploads/2025/12/Android-16-QPR2-6.jpg – close-up of the pill.
- `pixel-a15b1-picker.jpg` – https://i0.wp.com/9to5google.com/wp-content/uploads/sites/4/2024/05/android-15-beta-1-widgets-1.jpg – expanded app group, one widget per row, name and "4 × 1" under it, toast "Touch & hold to move a widget".
- `pixel-a15b2-add-button-1.jpg`, `pixel-a15b2-add-button-2.jpg` – https://i2.wp.com/9to5google.com/wp-content/uploads/sites/4/2024/05/android-15-beta-2-widgets-1_1bf69a.jpg and https://i0.wp.com/9to5google.com/wp-content/uploads/sites/4/2024/05/android-15-beta-2-widgets-2_4267d9.jpg – before and after tapping: the label is swapped for a cyan "+ Add" pill.
- `pixel-a15b2-generated-previews.jpg` – https://i0.wp.com/9to5google.com/wp-content/uploads/sites/4/2024/05/android-15-beta-2-widget-previews.jpg – tablet picker (app list left, "Essentials" previews right) and placeholder vs personal preview.

Android docs
- `android-doc-reconfigure-button.png` – https://developer.android.com/static/images/appwidgets/widget-reconfigure-button.png – resize outline with four side dots and a pencil in the bottom-right corner.
- `android-doc-config-do.png` – https://developer.android.com/static/images/design/ui/mobile/widgets/widget-configuration-2.png – one-screen setup: three rows, tap one, widget is added.
- `android-doc-preview-do.jpg` – https://developer.android.com/static/images/design/ui/mobile/widgets/02_Do.jpg – preview card with name and "4x2" beneath.
- `android-doc-widget-picker.webp` – https://developer.android.com/static/images/design/ui/widget/widget_widget-picker.webp – in-app "Get the widget" prompt leading to the picker.

Samsung
- `samsung-fold7-oneui8-step1..5.jpg` – https://content.ozmo.com/authoring/image/ (five files, from the AT&T tutorial) – widget at rest, dragging over a dimmed dot grid, corner-bracket resize frame at 2 cells, stretched to 4 cells with text re-wrapped, result. The widget's empty state reads "Get started > Start a countdown to a big event".

Nothing
- `nothing-os5-*.png` (6 files) – https://cdn.beebom.com/content/2026/09/nothing-widgets-…-20260911.png – widgets on home and lock screen, Glyph Timer expanded card, Pedometer settings page.
- `nothing-playground-essential-apps.jpg` – https://www.androidauthority.com/wp-content/uploads/2025/09/Nothing-Essential-Apps-on-Playground.jpg – 4-column gallery of community widgets.

iOS
- `ios27-add-widget-home-menu.png`, `ios27-add-widget-today-view.png` – https://cdsassets.apple.com/live/7WUAS350/images/ios/ios-27-iphone-17-pro-add-widget-home-view-menu.png (and `…-today-view.png`) – jiggle mode, minus badges, Edit menu with four rows, tick button top-right, resize handle on widget corner.
- `ios27-edit-widget.png`, `ios27-edit-widget-stacks.png` – same folder, `…-edit-widget.png`, `…-edit-widget-stacks.png` – long-press menu: size icon row, Edit Widget, Edit Home Screen, Remove Widget.
- `ios-icon-to-widget-guide.png` – https://ipcdn-web.apple.com/assets/v2/web/fc5d100e-7298-4e1b-87be-9197e5b2e607 – app icon menu with icon/small/medium/large/large-tall row at the bottom.
- `ios18-resize-9to5mac.jpg` – https://9to5mac.com/wp-content/uploads/sites/6/2024/06/ios-18-widgets.jpg – same size row on iOS 18.

Others
- `widgetsmith-add-widget.jpg`, `widgetsmith-edit-widget.jpg`, `widgetsmith-in-app.jpg` – https://media.idownloadblog.com/wp-content/uploads/2022/03/ (Add-Widgetsmith-Widget.jpg, Edit-Widgetsmith-widget-iPhone.jpg, Add-widget-in-Widgetsmith.jpg) – iOS gallery detail sheet, Edit Widget picker, in-app list by size.
- `niagara-add-widget.png` – https://d33v4339jhl8k0.cloudfront.net/docs/assets/5e884e2004286364bc97d1f8/images/609fa2c9c3a61017bc30983f/file-XesuPpgafs.png – pop-up cards, one empty with instruction text.
- `playstore-smartlauncher-sheet.jpg`, `playstore-kwgt-sheet.jpg`, `playstore-minimaa-sheet.jpg` – Play Store listing screenshots, already collected in this research folder by another task; exact image URLs are in `ps_smartlauncher.urls`, `ps_kwgt.urls`, `ps_minimaa.urls` next to this file.

Not found as screenshots: Samsung's widget list, Nothing's widget library, the iOS gallery first page, Kvaesitso, Lawnchair.

## what this means for a launcher with ~20 built-in widgets

Everything in this section is my inference from the material above, not something a source states.

The system pickers are built for hundreds of third-party widgets, so they need search, per-app groups and recommendation tabs. With about 20 widgets that all belong to the launcher, most of that is overhead. The closer models are Smart Launcher's own-widgets grid, Nothing's first page, and Apple's size carousel.

**Screens, in order**

1. **Long-press empty space** opens a small menu: Widgets, Wallpaper, Home settings. Same place every platform uses.
2. **Library.** One full-height sheet, one scroll, no tabs. Two-column grid of cards. Each card is the widget drawn by the real component at its default size, with real data when the permission is already granted and fixed sample data when not. Under it: name, and the sizes as small text ("2×2 · 4×2"). One card per widget, not per size (Apple's "group sizes" rule). Four or five plain headings (time, day, media, device, messages) are enough; skip search at this count. Mark widgets already on the home screen.
3. **Widget detail.** Tap a card: a sheet with a swipeable carousel of its 1 to 3 sizes, page dots, the grid size written out, one description line that starts with a verb, and a full-width **Add** button. Each carousel page is drawn at true scale against a faint 4-column grid so the footprint is obvious.
4. **Placement.** Add auto-places in the first free block on the current page that fits, otherwise the next page, otherwise a new page, and then the launcher scrolls there and leaves the widget selected. Long-press on a card or carousel page starts a drag for people who want to aim. Never fail silently: if it went to another page, say which one.
5. **Edit state on the widget.** Right after adding, and on any long-press: corner brackets or handles that snap only to that widget's supported sizes, the other items shifting out of the way live, a dot grid while dragging, and a small menu with a size row, Settings, Remove. Tap outside to finish. Remove should be undoable for a few seconds rather than confirmed with a dialog.
6. **Per-widget settings.** One pencil, one short sheet, with a live preview at the top. Shared options (background, accent) identical across all widgets; widget-specific ones below (city, calendars, 12/24h).

**Rules that fall out of the research**

- Place first, ask later. Never put a permission or setup screen between Add and the widget landing. The widget shows its own call to action ("allow location to show weather") that fills the tile, and tapping it asks.
- The preview must be the real component. A separate preview image will drift from the real thing, which is exactly what Google's guide calls low quality.
- Each size is a different layout, not a scaled one.
- Resizing must show feedback on every frame; Niagara's reports show what happens when it does not.
- Stacks are the feature people ask for most, but they are a second step, not part of redoing the add flow.

## could not verify

- Samsung widget list layout (columns, card sizes): no screenshot obtained; text descriptions only.
- Nothing widget library layout, and whether it has tap-to-add: no screenshot; changelog and one review only.
- Current iOS gallery first-page layout; the detail sheet description comes from a 2022 screenshot.
- What iOS, Pixel (drag) and Samsung do when the target page is full.
- Whether Pixel's "Show all" tiered list shipped; whether Android 17 changed the picker.
- The Recommended/Browse tabs rest on one blog, though with screenshots.
- Samsung "drop to stack" and the 7-widget limit (community post only).
- Add and reorder steps for Smart Launcher, Kvaesitso, Lawnchair; Minimaa beyond one store screenshot.
- Whether KWGT's Explore/Library screens (store screenshots) match the shipping build.
- Nothing support and Nothing changelog and Sammyfans lines are from search-result summaries; I could not open those pages directly.
