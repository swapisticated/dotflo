# Home screen density: what makes a phone home feel calm instead of crowded

Date: 22 December 2026. Images: `/tmp/claude-1000/s/058891698311/scratchpad/research/img-density/` (117 files, 14 MB). Contact sheets: `/tmp/claude-1000/s/058891698311/scratchpad/research/sheets/`.

How to read this: "measured" means I measured pixels in a screenshot and converted to a share of screen width. "Estimated" means I judged it by eye from a 300-400 px wide image. "Not verified" means I could not open or confirm the source. dp values in brackets are the share of width rescaled to a 360dp screen.

## 1. Short answer

The calm reference screens share five things, and the home under review breaks all five.

1. **Few things.** 7-12 distinct elements on the home, and 1-4 widgets. The reviewed home can hold 16 widget cells plus clock, date, 4 apps and 3 dock items.
2. **A lot of nothing.** 35-75% of the screen is plain wallpaper. The reviewed home has close to 0% (clock block + 328dp grid + app row + dock fills an 800dp screen).
3. **Wider gaps than you think.** Gaps between widgets are about 4-6% of screen width (15-22dp at 360). Side margins are about 6-8% (22-29dp). The reviewed home uses 8dp gaps (2.2%) and 16dp margins (4.4%).
4. **One hero.** One element is clearly the biggest (clock, or one widget). Everything else is one or two steps quieter.
5. **Few tones.** Two or three greys plus one accent, 2-3 type sizes, one corner-radius family.

## 2. What the screenshots show

I collected 117 images: Nothing OS (official listing shots and user setups from a widget roundup), Minimaa, Niagara, Olauncher, a Pixel-style default (Lawnchair), One UI Home, iOS 14 press shots, iOS and Android "dumb phone" launchers, Nothing-style widget packs, a widget-heavy launcher as a counter-example, and Teenage Engineering product shots. Full URL list is in section 9.

Gaps in the corpus, stated plainly: no genuine Pixel Launcher screenshot (Lawnchair's Pixel-style default stands in), no current iOS default home (only the iOS 14 press image), no Braun-themed phone setups, and no OP-1 field screen (the product page returned no images). The Teenage Engineering images are product photos where the display is small. Reddit-style user setups could not be fetched.

### Table (25 screens). Element and empty-space figures are estimated by eye unless marked measured.

| # | File | What | Elements | Widgets | Empty % | Side margin | Widget gap | Type sizes | Tones | Corners | Card or bare | Dock |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | bb-nothing-away-time-1 | Nothing OS user home | 10 | 1 | 60 | 7.5% measured (27dp) | n/a | 2 | 2 + wallpaper | large round-rect, circles | opaque light card | 4 round keys + search pill, no bar |
| 2 | bb-nothing-life-in-dots | Nothing OS user home | 8 | 2 | 50 | 7.5% measured | about 12% vertical | 2 | black, white, red, green | large round-rect | opaque dark card | same |
| 3 | bb-nothing-metro-widget-1 | Nothing OS user home | 7 | 1 | 60 | 7.5% | n/a | 2 | dark + blue | large round-rect | opaque dark card | same |
| 4 | bb-nothing-recorder-2 | Nothing OS user home | 9 | 3 | 40 | 7.5% | 6% horizontal (22dp) | 2-3 | white, grey, red | round-rect + pill | opaque cards | same |
| 5 | bb-nothing-sticky-note | Nothing OS user home | 10 | 4 | 30 | 7.5% measured | 6% h (22dp), 12% v (43dp) measured | 3 | white, grey, red, yellow | round-rect + pill | opaque cards | same |
| 6 | bb-nothing-snake-game-1 | Nothing OS user home, dark | 8 | 1 | 65 | 7.5% | n/a | 1 | black, white, red dot | round-rect | opaque dark card | 5 round keys + search pill |
| 7 | ps-nothing-launcher-1 | Nothing Launcher official | 11 | 5 | 35 | 6% | 5% | 2 | white, grey, red | round-rect, pill, circle | opaque cards | 4 round keys + search pill |
| 8 | ps-nothing-launcher-2 | Nothing Launcher official | 10 | 2 | 40 | 6% measured (22dp) | 5% measured (19dp) | 2 | white, black, red hand | circle + round-rect | opaque cards | same |
| 9 | ps-nothing-launcher-3 | Nothing Launcher official | 10 | 5 | 40 | 6% | 5% | 2 | white, grey, red | mixed | opaque cards | same |
| 10 | ps-community-3 | Nothing community widgets | 10 | 6 | 25 | 7% | 5% | 2 | black, white, red | round-rect, pill, circle | opaque dark cards | 4 round keys |
| 11 | ps-minimaa-2 | Minimaa, dot clock | 10 | 3 | 15-20 | 8% measured (29dp) | 4% measured (15dp) | 3 | black, white, 2 greys, red dot | round-rect about 12dp | hairline outline, fill equals background | none; 6 round keys in 3 columns |
| 12 | ps-minimaa-1 | Minimaa, text list | 10 | 2 | 35 | 8% | n/a | 3 | black, white, grey | pill | mostly bare | none; text list |
| 13 | ps-olauncher-2 | Olauncher | 8 | 0 | 75 | n/a (centred) | n/a | 3 | white on photo | none | bare text | none |
| 14 | ps-olauncher-4 | Olauncher | 8 | 0 | 75 | about 8% | n/a | 3 | white on photo | none | bare text | none |
| 15 | ps-niagara-1 | Niagara (small banner) | about 8 | 1 | 60 | about 8% | n/a | 2-3 | wallpaper tint + white | none | bare | none; list |
| 16 | ps-lawnchair-1 | Pixel-style default | 8 | 1 | 65 | about 9% | n/a | 2 | wallpaper-tinted | circles + pill | bare text widget | 4 keys + search pill, no bar |
| 17 | ps-oneui-home-1 | One UI Home (older) | 11 | 2 | 50 | about 7% | n/a | 3 | 8+ icon colours | squircles | bare weather, pill search | 4 icons, no bar |
| 18 | ios14-widgets | iOS 14 press shot | about 17 + labels | 3 | 15 | about 5-7% | about 5% | 2 | 10+ colours | continuous round-rect | opaque cards | translucent bar, 4 icons |
| 19 | ps-smartlauncher-1 | Smart Launcher simple | 13 | 1 | 45 | about 8% | n/a | 3 | wallpaper + 8 icon colours | squircles | bare | search pill |
| 20 | ps-smartlauncher-2 | Smart Launcher widget-heavy (counter-example) | about 21 | 8 | 5 | about 4% | about 2-3% | 4+ | 10+ | mixed | translucent cards on busy wallpaper | 4 keys |
| 21 | ps-kwgt-1 | Custom widget setup | 6 | 1 | 60 | centred | n/a | 2 | white on dark | none | bare | 5 icons in a column |
| 22 | ps-kwgt-4 | Custom widget setup | 10 | 4 | 40 | about 8% | large | 3 | white on purple | thin outline | mostly bare | 5 line icons |
| 23 | ps-indistractable-2 | Text launcher | 8 | 1 | 75 | about 8% | n/a | 2 | black, white | none | bare | none |
| 24 | ps-minimo-1 | Text launcher | 8 | 0 | 70 | about 9% | n/a | 3 | white on gradient | none | bare | none |
| 25 | ps-brute-1 | Text launcher | 13 | 0 | 60 | about 9% | n/a | 2 | black, white | pill | bare | 5 small icons + search |

Patterns I am confident in from this table:

- Every calm screen has **12 or fewer elements**. The two that go past that (rows 18, 20) are also the two that look busiest.
- Widget count on the Nothing homes is **1-6, usually 1-4**, and they sit in the top half with the bottom half empty until the dock.
- **Nothing's gaps are 2-3 times the reviewed home's.** Measured on row 5: side margin 22 px of 293 (7.5%), horizontal gap between widgets 18 px (6%), vertical gap between widget rows 35 px (12%). A dock key is 39 px (13%, about 48dp at 360) with 27 px (9%) between keys.
- **Minimaa is the densest calm example** (row 11, about 15-20% empty) and it gets away with it by other means: 3 columns instead of 4, pure monochrome with one red dot, cards drawn as a hairline with no fill contrast, and no dock at all.
- Text launchers reach 70%+ empty by having no widgets and no icons. That is a different product; it marks the far end of the scale.
- Teenage Engineering displays (TP-7, EP-133 product photos): tiny screen, one or two items at a time, one or two colours on black. Labels are printed on the hardware, not on the screen. Estimated from photos only.

## 3. Published numbers

**Android / Material**
- Compact-width margin: "A standard margin value for compact sizing is 16 dp". https://developer.android.com/design/ui/mobile/guides/layout-and-content/content-structure
- Material aligns most measurements to 8dp, small elements to 4dp. https://m2.material.io/design/layout (via search summary; the M3 page itself is script-rendered and was not opened: not verified for M3).
- Grouping: "Implicit containment uses whitespace ... explicit containment uses objects like divider lines and cards". Same page also says "Don't overwhelm your user with too many actions per view" (layout basics). https://developer.android.com/design/ui/mobile/guides/layout-and-content/content-structure and https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-basics
- Touch target 48x48dp. https://developer.android.com/design/ui/mobile/guides/widgets/widget_quality_guide
- Widget size on "a typical 5x4 grid handset" (Pixel 4): 1x1 = 57x102dp, 2x1 = 130x102dp, 4x1 = 276x102dp; formula (73n - 16) x (118m - 16). So the stock grid pitch is 73dp wide with 16dp between adjacent widgets. https://developer.android.com/develop/ui/views/appwidgets/layouts
- Launcher3 ships grid options named 3_by_3, 4_by_5 (4 columns, 5 rows, 4 hotseat icons) and 5_by_5 (5 hotseat icons); 5_by_5 applies from 406dp width. https://raw.githubusercontent.com/LineageOS/android_packages_apps_Trebuchet/lineage-22.2/res/xml/device_profiles.xml (a LineageOS fork of Launcher3; per-cell border-space values were not in the lines I read: not verified).
- M3 shape scale in the Compose source: 4, 8, 12, 16, 28dp. https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ShapeTokens.kt
- Widgets "must use the corner radius provided by system". https://developer.android.com/design/ui/mobile/guides/widgets/widget_quality_guide (the often-quoted 28dp outer / 16dp inner widget radius: not verified).

**Apple**
- Widget margins: "Use the standard margin width for widgets — 16 points for most widgets — to avoid crowding their edges and creating a cluttered appearance"; 11 points for tighter groupings. https://developer.apple.com/design/human-interface-guidelines/widgets
- "Balance information density. Sparse layouts can make the widget seem unnecessary, while overly dense layouts are less glanceable." Same page.
- "Display only the information that's directly related to the widget's main purpose." Same page.
- Minimum text 11 points in widgets. Same page.
- Widget sizes by screen: 360x780 screen gives small 155x155, medium 329x155, large 329x345; 393x852 gives 158, 338x158, 338x354. Same page. Derived by me: on a 360pt screen the widget area is 329pt wide, so side margin is about 15.5pt and the gap between two small widgets is 19pt (5.3% of width); on 393pt it is 27.5pt margin and 22pt gap.
- Default control size 44x44pt. https://developer.apple.com/design/human-interface-guidelines/accessibility
- "Use progressive disclosure to make layouts cleaner"; "you might use negative space, container shapes, or separator lines to show which elements are related". https://developer.apple.com/design/human-interface-guidelines/layout

**Nothing** (all from search-result summaries; the articles were not opened: not verified)
- Nothing OS 2.0 goal described as reducing "the clutter and noise on the home", concept called "functional aesthetics". https://mobilesyrup.com/2023/06/09/nothing-os-2-will-feature-a-minimalist-and-personal-android-experience/
- Monochrome home intended "to make apps less enticing"; design lead quoted "We're not doing widgets just for the sake of doing widgets". https://inverse.com/tech/nothing-phone-2-software-bruno-viegas-interview

**Dieter Rams** (titles verified)
- "Good design is unobtrusive", "Good design is thorough down to the last detail", "Good design is as little design as possible". https://www.vitsoe.com/gb/about/good-design
- Applied to a home screen (my reading): each widget must earn its place, nothing decorative, and spacing must be exact everywhere.

**Teenage Engineering** (search summary only: not verified)
- Founder: "I set up restrictions when I design." https://www.sfmoma.org/read/stay-curious-stay-naive-an-interview-with-teenage-engineering-jesper-kouthoofd/

## 4. Research on clutter and perceived quality

- **Visual complexity is the main driver of first-impression appeal.** Reinecke et al. (CHI 2013): 450 websites, 548 raters; models of complexity and colourfulness plus demographics explained about half the variance in appeal after 500 ms; colourfulness mattered "but is not nearly as important as the overall visual complexity". https://www.eecs.harvard.edu/~kgajos/papers/2013/reinecke13predicting.shtml
- **Low complexity plus a familiar layout wins.** Tuch et al. (2012): "websites with low VC and high PT were perceived as highly appealing"; tested at 17-1000 ms exposure. https://research.google/pubs/the-role-of-visual-complexity-and-prototypicality-regarding-first-impression-of-websites-working-towards-understanding-aesthetic-judgments/
- **Same on mobile.** Miniukovich and De Angeli (2014): six automatic metrics (colour depth, dominant colours, clutter, symmetry, figure-ground contrast, edge congestion) explained about 40% of complexity and 36% of aesthetics ratings for mobile app screens. https://iris.unitn.it/handle/11572/101623 (from search summary: not verified in the paper). Their 2015 work splits it into amount of information and organisation of information (symmetry, grid). https://iris.unitn.it/handle/11572/101632
- **Every extra item costs.** NN/g heuristic 8: "Every extra unit of information in an interface competes with the relevant units"; clutter includes decoration-only elements and "excessive font or color variation". https://www.nngroup.com/articles/aesthetic-minimalist-design/
- **Whitespace groups better than boxes.** NN/g: "using whitespace alone to create clear groupings reduces the visual complexity of a design"; "too many borders and colored boxes that exist purely for decoration add clutter". Borders are for when spacing cannot do the job. https://www.nngroup.com/articles/common-region/ and https://www.nngroup.com/articles/gestalt-proximity/
- **Type sizes.** NN/g recommends no more than 3 sizes. https://www.nngroup.com/articles/visual-hierarchy-ux-definition/ (from search summary).
- **Whitespace and prestige.** Pracejus, Olsen and O'Guinn (2006) found consumers and creative directors share a reading of white space as signalling prestige, and argue that meaning is historical, not inherent. https://ideas.repec.org/a/oup/jconrs/v33y2006i1p82-90.html (abstract level only). Treat "more space looks premium" as a convention, not a law.

## 5. Sheets and menus

- **Row heights (M3, from Compose source):** one-line 56dp, two-line 72dp, three-line 88dp; leading icon 24dp. https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ListTokens.kt
- **Bottom sheet (M3, from Compose source):** top corners use the extra-large shape (28dp), drag handle 32x4dp. https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/SheetBottomTokens.kt (side padding and section spacing values: not verified).
- **Apple:** 44x44pt controls; "consider supporting the medium detent to allow progressive disclosure of the sheet's content"; "Display only one sheet at a time". https://developer.apple.com/design/human-interface-guidelines/sheets
- **Progressive disclosure:** show the few most-used options first and move the rest one level down; anything on the first screen is read as important. https://www.nngroup.com/articles/progressive-disclosure/ (from search summary).
- **Seen in screenshots:** Lawnchair's settings root is 8 two-line rows (icon, title, grey subtitle), no dividers, nothing else on the screen. Its "At a Glance" page groups 2-4 rows per card with a small section label above each card. Nothing's own app uses dark cards with 2-3 large options per row and a section title inside the card. Minimaa's widget picker is a half-height sheet with a title, a one-line subtitle and single-line rows with one icon and a tick; row pitch is about 38dp by my measurement, tighter than M3's 56dp, and it still reads as calm because each row has one icon, one label and nothing else.

What reduces crowding in a sheet, in order of effect: fewer rows per screen (6-8), one decision per sheet, a subtitle that shows the current value so the user need not open the row, section gaps larger than row gaps (roughly 24dp vs 0-8dp; my inference), and no divider lines when spacing already separates rows.

## 6. What to change on a 360x800 home that has a big clock, a 4x4 widget grid, 4 apps and a dock

Everything in this section is **my inference**. Each item names the evidence. Ranked by expected effect.

1. **Cut the default grid from 4 rows to 2 rows.** Target at most 3-4 widgets and at most 12 elements on the default home. Evidence: table rows 1-12 (calm homes have 1-6 widgets, 12 or fewer elements); rows 18 and 20 (the crowded ones exceed it); NN/g heuristic 8; Reinecke and Tuch on complexity. Check: count elements on the default home; it must be 12 or fewer.
2. **Leave at least 30% of the screen empty by default**, in one block, between the widgets and the app row. Evidence: Nothing homes 30-65% empty, Pixel-style 65%. With a 28dp status bar, a 170dp clock block, a 148dp widget band, a 90dp app row, a 64dp dock and a 24dp nav bar, about 250dp (31%) stays free. Check: measure the free band; it must be 240dp or more.
3. **Raise the widget gap from 8dp to 16dp** (12dp minimum). Evidence: Nothing 5-6% of width (19-22dp), iOS 19pt on a 360pt screen, stock Android 16dp between widgets, Minimaa 4% (15dp). 8dp is 2.2%, below every reference.
4. **Raise side margins from 16dp to 24dp.** Evidence: Nothing 6-7.5% (22-27dp), Minimaa 8% (29dp), One UI about 7%. 16dp is the Material minimum for app content and the iOS figure for the smallest phones, so it is defensible but it is the floor. With 24dp margins and 16dp gaps the cell becomes (360 - 48 - 48) / 4 = 66dp; a 2x2 widget is 148dp, close to iOS's 155pt small widget and Nothing's roughly 145dp.
5. **Make the vertical gap between groups larger than the gap inside a group.** Clock to widgets and widgets to apps: 32-40dp. Inside the widget band: 16dp. Evidence: Nothing's measured 12% vertical gap between widget rows; NN/g proximity (near means related).
6. **Keep one hero.** The dot-matrix clock is the hero, so no widget on the default home should be taller than the clock block, and the date line should be one small size, not a second display face competing with it. If serif stays, use it only there. Evidence: NN/g three sizes maximum; Miniukovich on organisation; Minimaa uses three sizes and one face family plus the dot clock.
7. **Prefer 2x2 and 4x2 widgets over 1x1 on the default home.** Sixteen 1x1 tiles are sixteen focal points; two 2x2 tiles are two. Evidence: Nothing official shots use mostly 2x2 and 2x1; Apple's smallest home widget is 2x2 icon cells.
8. **Quieten the cards.** On a black wallpaper, either drop the card fill and keep a hairline (Minimaa), or keep a fill but only one step lighter than the background, and never both fill and stroke. Opaque contrasting cards are right only on photo wallpapers (Nothing). Evidence: row 11; NN/g common region on boxes adding clutter.
9. **One accent, used at most once or twice per screen.** Minimaa uses one red dot on the whole home; Nothing uses red on one element. Check: count accent-coloured items; 2 or fewer.
10. **Drop app labels on the default row or drop the row.** The app row and the dock are two rows of round keys doing the same job. Options: merge the 4 apps into the dock, or keep the row and reduce the dock to the pill alone. Nothing uses one row of 4 keys plus a search pill and nothing else at the bottom.
11. **One radius family.** Circles for keys, one round-rect radius for all cards, pill only for the dock pill. Evidence: M3 shape scale is a short fixed list; Rams "thorough down to the last detail".
12. **Sheets:** 6-8 rows per sheet, 56dp one-line or 72dp two-line rows with the current value as the subtitle, section label plus 24dp gap between groups, no dividers, advanced options one level down, never a sheet on a sheet. Evidence: section 5.

Order of work if only three things get done: items 1, 3 and 4. They are the measurable differences between the reviewed home and every reference.

## 7. What could not be verified

- No real Pixel Launcher, current iOS default, Braun-themed, or OP-1 field screenshots were obtained; substitutes are named in section 2.
- Element counts and empty-space percentages are eyeballed from small images; only the figures marked "measured" came from pixel measurement, and those were converted assuming the screenshot spans the full screen width.
- Nothing and Teenage Engineering quotes, the NN/g three-sizes and progressive-disclosure lines, the Material 8dp/4dp grid line, and the Miniukovich numbers come from search-result summaries, not from the opened pages.
- M3 numbers come from the Compose source tokens, not from m3.material.io. Sheet side padding, the M3 spacing-token values and the widget 28dp/16dp radius were not confirmed.
- Launcher3 per-cell spacing values were not read; the file is from a LineageOS fork, not AOSP directly.
- The "whitespace looks premium" claim rests on one advertising paper (abstract only) and convention.
- Status bar, nav bar, clock block and dock heights used in the vertical budget are my assumptions about the reviewed home, not measurements of it.

## 8. Sources

Listed inline after each claim above.

## 9. Image list

Name, description, URL. Files are in `img-density/` with the same name.

- `ps-nothing-launcher-1`: Nothing Launcher official listing shot: home with widgets, round keys, search pill. https://play-lh.googleusercontent.com/Hd4UQxhh0WbZp7xJYDvkQYdYOgE26dyk7aPX5unP9kunw1vnI_ici-W7edInD_aYxEa7pb0jl_TGh5PV5xK1ZDY=w400
- `ps-nothing-launcher-2`: Nothing Launcher official listing shot: home with widgets, round keys, search pill. https://play-lh.googleusercontent.com/wHDHYTf44n9QbSecLqQms2oD2fnB32jwLEdz7YzXjkKx0hsPo3jjnfONE64TTAQwfF-m95fpBrQqJp0qG6hCEQ=w400
- `ps-nothing-launcher-3`: Nothing Launcher official listing shot: home with widgets, round keys, search pill. https://play-lh.googleusercontent.com/Q4V7JfaQVC3gDfZQzAPmcbX3b2_ALKbvwzZtMMc6rEslhdP-ePZV-tfO2R4cIxYcElXcroCRVza1hOBfoHHi3A=w400
- `ps-olauncher-2`: Olauncher listing shot: clock plus text app list. https://play-lh.googleusercontent.com/eAqw1hySr2wcraHuFqJF3OgcrIPgiPnkBy7cfPjJuhYCXurTSzuMxp1LnOa-WoChJLYO_0otUT_2Jr0blQm1Txc=w400
- `ps-olauncher-3`: Olauncher listing shot: clock plus text app list. https://play-lh.googleusercontent.com/niiBxU_9fliYJtoTGVdHel25sbmj9ujXD7iyIgXGIYUepUxcJdj_hEox8Q_fMHAwZeivQhLkGhsCEURQjYR9=w400
- `ps-olauncher-4`: Olauncher listing shot: clock plus text app list. https://play-lh.googleusercontent.com/VpRqXVa11kUel5-P0O4mITuiPWubnb-azyHcQuQqTMtIUGSLdrnTdGvkieuN_fQzYsjbnPjpHeoZmClC6lfw=w400
- `ps-olauncher-5`: Olauncher listing shot: clock plus text app list. https://play-lh.googleusercontent.com/44iZxqteH_7vFLWGmvwGXXB-kUfQCruQiekuqOQzib98VmKfZrOYDBcwy9zHI31_BsGFvRlr7anl9Kf2gXOB=w400
- `ps-olauncher-6`: Olauncher listing shot: clock plus text app list. https://play-lh.googleusercontent.com/0sxsnmoYVGNg12qXHFpju_28_-TSbUrMEv35HN03sOO-RodGO70gCvPFRBN1YDicL71mwihb7SPAaEXmekAa5Q=w400
- `ps-minimalistphone-2`: minimalist phone listing banner: dialogs and sheets. https://play-lh.googleusercontent.com/znJJ9reZj-mByxA3xSu8q6mCroPKsvId-VweSBYi_B2A_4dOGuD_WC8-dz-9oRD078tmJWKUz4vm4m7pdadb=w400
- `ps-minimalistphone-3`: minimalist phone listing banner: dialogs and sheets. https://play-lh.googleusercontent.com/TOdIBFFXe5oJOSGnGyeRem5aAGXaIeT_Zo4VUKwaP_qlG0rSHHTaXghtg2h6_RGRrhLVamCmgiSvSUlIBa9EUA=w400
- `ps-minimalistphone-4`: minimalist phone listing banner: dialogs and sheets. https://play-lh.googleusercontent.com/MC0knyAoKZXU--K62OYJgGYJsm8NSyWLNLK0yQhWUFFtv9dcjSWv-mG6kNK51EBrJpzhUYe0ySu-u7YN6PYnKjQ=w400
- `ps-nothing-widgets-1`: Nothing audio app listing shot: dark cards, grouped controls (used for sheets/menus). https://play-lh.googleusercontent.com/MiZJ8TSwC4DXQ5FNK_FMvi8d9LRHk_GuOXCIydZuBNU_tkBU_ggPkNQFqCGEMoUmCARYVh7qX48En5EItrrFAg=w400
- `ps-nothing-widgets-2`: Nothing audio app listing shot: dark cards, grouped controls (used for sheets/menus). https://play-lh.googleusercontent.com/T7YZSIC_cfbMhmIYI7eqafHSK-UQnxkv0p22pRZDC21_x4jSIg2eVliFsirLt4CPOomd1GNiaWt7LrIgEa5iaF8=w400
- `ps-nothing-widgets-4`: Nothing audio app listing shot: dark cards, grouped controls (used for sheets/menus). https://play-lh.googleusercontent.com/NpoCWn7zIbGmvBK_EW1v96tqtH1vgIa7-qrk8YP4AQppAX5YO9p0KgxB86ZtYclDPflvrOT5P85rIbe2Cmwv_ew=w400
- `ps-nothing-widgets-5`: Nothing audio app listing shot: dark cards, grouped controls (used for sheets/menus). https://play-lh.googleusercontent.com/o9gp3wFb5qbcQ_FLP7MqpATzLo9FbTII72NayhK-KpuGfDz22eVIi5y0sGdEpiV6QNV8sWORtpyehudhltqBPA=w400
- `ps-nothing-widgets-6`: Nothing audio app listing shot: dark cards, grouped controls (used for sheets/menus). https://play-lh.googleusercontent.com/5hnh-fPNglcfOHfGiKOrS8gc2XXxuh8yicussSTk-x5v7LfTu1S-RKU9wzqauZV6Wxk3k0L1yx2j2gcfftH7pQ=w400
- `ps-smartlauncher-1`: Smart Launcher listing shot: simple home and widget-heavy home (counter-example). https://play-lh.googleusercontent.com/9IV6_rbu5sn9T6XDF_CADWNxlHTnCMUSsrKipBIOrgov7C_Zuw6dUst6JcpeLmJlaaLC8GEElvGDze6bx0mxKg=w400
- `ps-smartlauncher-2`: Smart Launcher listing shot: simple home and widget-heavy home (counter-example). https://play-lh.googleusercontent.com/HL8__M_VhbG_ckePMBqo5L3YYi42T6UphW_FNOKKFbNmwBVfeuM9jtVtTgw6l-Km198qN_yZ7RuB83Kcu7xemg=w400
- `ps-smartlauncher-3`: Smart Launcher listing shot: simple home and widget-heavy home (counter-example). https://play-lh.googleusercontent.com/uc2pB3mtmc1KCwXyx-5l44RPXOcCNqsB8gLKRELZ-QRTZA_X7tP40wXx_OEJ74hkNpACCb8jmBiw0HNuUW6Jxg=w400
- `ps-smartlauncher-4`: Smart Launcher listing shot: simple home and widget-heavy home (counter-example). https://play-lh.googleusercontent.com/MUUoE6DX71UOBtgQHNfrP67AjCpOrzg6MmgT8LJFm4o5XTS36CRL9UvBhw0nvk9i7NhC2-Nif3oaidi67-gN=w400
- `ps-smartlauncher-5`: Smart Launcher listing shot: simple home and widget-heavy home (counter-example). https://play-lh.googleusercontent.com/FyVRD4SJL32TkdLZz1xYL-uBjbFifuMM6Ws5nBfjSzVSgRcCP4kBnS1ulG9WEuoXdtGZ_7yDFrRXdOgwsq0I=w400
- `ps-smartlauncher-6`: Smart Launcher listing shot: simple home and widget-heavy home (counter-example). https://play-lh.googleusercontent.com/NutMQLHecum-ndsEYU94m4vIyhNx-O4sR-LY7PLPPjvK1QO0XfetvLO0x5PZO6C9pwRuz6RdNNKZY5pMhT9Bfw=w400
- `ps-minimaa-1`: Minimaa launcher listing shot: dot clock, week strip, hairline cards, round app keys. https://play-lh.googleusercontent.com/ACS0H_99NAk918OUE1q_47ylnR2p0orktR0qAQoOinH_3_GloFqg6n7zI6WnFtpbHHtqm1wyS1Z3MqTUHGjK=w400
- `ps-minimaa-2`: Minimaa launcher listing shot: dot clock, week strip, hairline cards, round app keys. https://play-lh.googleusercontent.com/k7ijCtu28Dcz5DqztfLj3A2YD0lJ1TcoFMnN3by89p2iEc3cU7rrBbAb1K-EUAHaUAhbmYJPtZq8jtQ4Ez9KEw=w400
- `ps-minimaa-3`: Minimaa launcher listing shot: dot clock, week strip, hairline cards, round app keys. https://play-lh.googleusercontent.com/eMvdwnHSiMwML1aAEfOSCOwb2ko0gyoqxj2bQMXKEOM94O6EcoErjqIFiz4CO3dBr3saWDChqzDN4aVC4zZY=w400
- `ps-minimaa-4`: Minimaa launcher listing shot: dot clock, week strip, hairline cards, round app keys. https://play-lh.googleusercontent.com/KlH_TGDILTdNAyg2qp-tTkoc3omeTFbXeTmeuaKc06KZztdN65nCeBbaptgAR_UvuXIl_JyXtZJpm8JZt_YH7Q=w400
- `ps-minimaa-5`: Minimaa launcher listing shot: dot clock, week strip, hairline cards, round app keys. https://play-lh.googleusercontent.com/R0lx8TXJaTKfbcyk-kPxG7HeZYCUi58H_uGYcXDGt_eu67lsV_Wdd_FJzPUh9h-xS49nIcCM2jNROmDDuQD3ab0=w400
- `ps-kwgt-1`: Custom widget maker listing shot: minimal widget setups. https://play-lh.googleusercontent.com/iQu4G8SGgk-40f0FnwCn8Dva4BtBB41G3_N3l7iWNed3yXEQHN_lFrjShqHd3XwzNMqArpcQpSDAgstur4qS=w400
- `ps-kwgt-2`: Custom widget maker listing shot: minimal widget setups. https://play-lh.googleusercontent.com/wf6fbHWjwZttWjqVBsLaKDLaZ1VDdtCf42P5T9-igQw44RKSPbCt1lOVI9B6yWxBl64v5nZJlquwlCbg0YyOcQ=w400
- `ps-kwgt-3`: Custom widget maker listing shot: minimal widget setups. https://play-lh.googleusercontent.com/9yHhy-8Twhmty3ew6BYanMH3UUL5ltrSA3LE93I_I2_jj4QJT5gbUoVKR94uFchZHNKkkxlfnB9Bo73PDgwg3w=w400
- `ps-kwgt-4`: Custom widget maker listing shot: minimal widget setups. https://play-lh.googleusercontent.com/uQT_wfNFz0aCz6VmeNReidel0DklQD6gl97PW8XweaVmKtFR18VV97jDO63bGm9gGoJrtIRcj0bvjtTsNy84=w400
- `ps-kwgt-5`: Custom widget maker listing shot: minimal widget setups. https://play-lh.googleusercontent.com/wMoHmm6LwnLEO-akNqzanixy3w98O_aTrANRuO3d4ZG_nlV-9ORJfrot62rSF41-7uzJH4sIFrcDx47KaBeLHQ=w400
- `ps-kwgt-6`: Custom widget maker listing shot: minimal widget setups. https://play-lh.googleusercontent.com/S2WsyAv3fi3CybxhrtAzBL4ynsqEakYHMB_vPBuAj2rezNBDElAnKxUDmTUhys6P5wGBjKf5Rw1dh6X7PkP2sw=w400
- `ps-oneui-home-1`: One UI Home listing shot: default home, drawer, edit mode. https://play-lh.googleusercontent.com/eby0ITlfHV4ZbCpcNyYkY_IG9zBy1x4-ogOXyQUkFvOwnXCL-Dk6BpGsNQ4dVc1-NYHJfc0gkD7S7Dgwb9WD=w400
- `ps-oneui-home-2`: One UI Home listing shot: default home, drawer, edit mode. https://play-lh.googleusercontent.com/AjZYWnHkl2ozAIsJmOtswt5xLEPVtHdeN7PjV4yOYGGPHLHZJxDJyTZwhKE3pcAMAvORPpUj_4DiDbZ0c2j4=w400
- `ps-oneui-home-3`: One UI Home listing shot: default home, drawer, edit mode. https://play-lh.googleusercontent.com/Vp0ny13A5tFCWH9Gi5i9x8qxHwGN7DWox9S9UpSRWedDT1u_m1XMVSzVn1UmdjnlFxVPs4-ctOzeJrK7hTzTFQ=w400
- `ps-oneui-home-4`: One UI Home listing shot: default home, drawer, edit mode. https://play-lh.googleusercontent.com/aYm6nbumMCSS1CLqkEI0C0eaOmXw0GI-PnEnw9Ab3C71RSw-nPvjF6MYtZnBBav3COHYjTPDQoyo7oYk5WB-=w400
- `ps-nothing-weather-1`: Nothing Weather listing shot. https://play-lh.googleusercontent.com/-vXpCXLYWyAm75Osj8ybVdndym3T5s4ID9qyBnlqlwp35DJJycflur80Dv-7VuA-GNk8-LDtpKEdY4qlhuEk=w400
- `ps-nothing-weather-3`: Nothing Weather listing shot. https://play-lh.googleusercontent.com/yPXiEAepkCRXQ6JjP-tPFC8kSmR-ELuEZ5_YXgDgOBQ7fKSWcnRr0tEZMr888YBZ2sEMpTJEQVDxtBOWvAmG=w400
- `ps-niagara-1`: Niagara launcher listing banner: list home, small. https://play-lh.googleusercontent.com/93fSwUrRMEZgveBqTjqA2kYuubVSDCoCXjmB3HYt52v2flKRHfIZ314OHHUsWQWFwNST-fHfacG3vY77D_GSZjo=w400
- `ps-niagara-2`: Niagara launcher listing banner: list home, small. https://play-lh.googleusercontent.com/1aS6qyrnVcnC3xd0FyYNpXTr0tXs-C1h-4b0rfJ2_OQPXmlnnPUAGnjDZj2-tlQMimzd2QJ-_ulRerB3UsPr2G8=w400
- `ps-niagara-3`: Niagara launcher listing banner: list home, small. https://play-lh.googleusercontent.com/MMdIbehwhwrsGLxbCChgwVECJF83yvjqA9yrkOBCPpP_elPhmo0Wj_wQUj3gFUf8L5xBUIosUpDTf60CIISMTg=w400
- `ps-niagara-4`: Niagara launcher listing banner: list home, small. https://play-lh.googleusercontent.com/yxnADeWvYM3ChVdB6XgWDXPoCLyCbc_ATRT-jSRKVkI2-D7nS55ihKycmGiljQnsxnJFWe11O3ZuMAq2zo-j=w400
- `ps-niagara-5`: Niagara launcher listing banner: list home, small. https://play-lh.googleusercontent.com/QeLK9B3wxwoy-W2n2ZnImvTa23hoqjcabYSqwgSxo5W6-5q3jQ_tY5PU2YiFdwj6TJXWUGmwA4D-9ecyG4AvWDA=w400
- `ps-lawnchair-1`: Lawnchair (Pixel-style) listing shot: default home, drawer, settings lists. https://play-lh.googleusercontent.com/KfcgVFyICG6hevKz4csrmD3QKStV4Xhe3vXgWslgkeElBx-UMakpiO6Q_sWhpYJc2QHkM8xr6py1CXL26TUiPw=w400
- `ps-lawnchair-2`: Lawnchair (Pixel-style) listing shot: default home, drawer, settings lists. https://play-lh.googleusercontent.com/qx2WmsEUmWDmllYYJopM7Ti1x4wf9m559ApniuCLWV_oAm624JTfLOdegmU1UlzkSAcn9P5VHwL41TuzbXjehNg=w400
- `ps-lawnchair-3`: Lawnchair (Pixel-style) listing shot: default home, drawer, settings lists. https://play-lh.googleusercontent.com/HmadbPKX_PfqDx0WfGxg9ssfmaKGWO9vEz8nNyGpz1TBQR0fTSNMrsoL3x3z3FmgeWM9KJQdxBvtKsY65DXuBno=w400
- `ps-lawnchair-4`: Lawnchair (Pixel-style) listing shot: default home, drawer, settings lists. https://play-lh.googleusercontent.com/Sqn3K6RbWiPIEkiKkDB52lqLjFxl7MewaUInQpfoi_KCgs9ChR4x4W8El87qmlVSngokrBJzNr0KippZou7hJik=w400
- `ps-lawnchair-5`: Lawnchair (Pixel-style) listing shot: default home, drawer, settings lists. https://play-lh.googleusercontent.com/A1hBA2mps8zuQS4HJJXr9HHZeytGtBk6tgIfQB3UhDGu643X-z9UGtDzzozFp8mowrPkzMlv6a1caZASFgUwHpY=w400
- `bb-nothing-away-time-1`: Nothing OS user home screen with Nothing widgets (widget roundup article). https://cdn.beebom.com/content/2026/09/nothing-widgets-away-time-1-20260911.png
- `bb-nothing-glyph-timer-1`: Nothing OS user home screen with Nothing widgets (widget roundup article). https://cdn.beebom.com/content/2026/09/nothing-widgets-glyph-timer-1-20260911.png
- `bb-nothing-pedometer-1`: Nothing OS user home screen with Nothing widgets (widget roundup article). https://cdn.beebom.com/content/2026/09/nothing-widgets-pedometer-1-20260911.png
- `bb-nothing-recorder-2`: Nothing OS user home screen with Nothing widgets (widget roundup article). https://cdn.beebom.com/content/2026/09/nothing-widgets-recorder-2-20260911.png
- `bb-nothing-quick-settings-3`: Nothing OS user home screen with Nothing widgets (widget roundup article). https://cdn.beebom.com/content/2026/09/nothing-widgets-quick-settings-3-20260911.png
- `bb-nothing-snake-game-1`: Nothing OS user home screen with Nothing widgets (widget roundup article). https://cdn.beebom.com/content/2026/09/nothing-widgets-snake-game-1-20260911.png
- `bb-nothing-sticky-note`: Nothing OS user home screen with Nothing widgets (widget roundup article). https://cdn.beebom.com/content/2026/09/nothing-os-widgets-sticky-note-20260911.png
- `bb-nothing-metro-widget-1`: Nothing OS user home screen with Nothing widgets (widget roundup article). https://cdn.beebom.com/content/2026/09/nothing-os-widgets-metro-widget-1-20260911.png
- `bb-nothing-life-in-dots`: Nothing OS user home screen with Nothing widgets (widget roundup article). https://cdn.beebom.com/content/2026/09/nothing-os-widgets-life-in-dots-20260911.png
- `bb-nothing-green-led-light-1`: Nothing OS user home screen with Nothing widgets (widget roundup article). https://cdn.beebom.com/content/2026/09/nothing-os-widgets-green-led-light-1-20260911.png
- `te-645bb28938efc47f2e731f5e`: Teenage Engineering product photo (TP-7, EP-133 or OB-4): device and its small display. https://assets.teenage.engineering/_img/645bb28938efc47f2e731f5e_512.webp
- `te-6846e19e2ab3f728bee01108`: Teenage Engineering product photo (TP-7, EP-133 or OB-4): device and its small display. https://assets.teenage.engineering/_img/6846e19e2ab3f728bee01108_512.webp
- `te-684689e25740f25d964ac614`: Teenage Engineering product photo (TP-7, EP-133 or OB-4): device and its small display. https://assets.teenage.engineering/_img/684689e25740f25d964ac614_512.webp
- `te-6847f26a44b8c61146f18ca4`: Teenage Engineering product photo (TP-7, EP-133 or OB-4): device and its small display. https://assets.teenage.engineering/_img/6847f26a44b8c61146f18ca4_512.webp
- `te-66f277fdbc8939145aaad5fe`: Teenage Engineering product photo (TP-7, EP-133 or OB-4): device and its small display. https://assets.teenage.engineering/_img/66f277fdbc8939145aaad5fe_512.webp
- `te-645bc46838efc47f2e736f2b`: Teenage Engineering product photo (TP-7, EP-133 or OB-4): device and its small display. https://assets.teenage.engineering/_img/645bc46838efc47f2e736f2b_512.webp
- `te-6978c061edd4be589c072ea3`: Teenage Engineering product photo (TP-7, EP-133 or OB-4): device and its small display. https://assets.teenage.engineering/_img/6978c061edd4be589c072ea3_512.webp
- `te-696765ef204ba5607c12fabc`: Teenage Engineering product photo (TP-7, EP-133 or OB-4): device and its small display. https://assets.teenage.engineering/_img/696765ef204ba5607c12fabc_512.webp
- `te-654e36ff255502e470bf1e4e`: Teenage Engineering product photo (TP-7, EP-133 or OB-4): device and its small display. https://assets.teenage.engineering/_img/654e36ff255502e470bf1e4e_512.webp
- `te-65d37efc55eb9ffa283cb35a`: Teenage Engineering product photo (TP-7, EP-133 or OB-4): device and its small display. https://assets.teenage.engineering/_img/65d37efc55eb9ffa283cb35a_512.webp
- `ios14-widgets`: Apple press image, iOS 14 home screen with widgets and dock. https://www.apple.com/newsroom/images/product/os/ios/standard/Apple_ios14-widgets-redesigned_06222020_inline.jpg.large.jpg
- `ios14-home`: Apple press image, iOS 14 Home app (grouped tiles). https://www.apple.com/newsroom/images/product/os/ios/standard/Apple_ios14-my-home-app-screen_06222020_carousel.jpg.large.jpg
- `android-widget-weather-size-5x4`: Android developer docs: weather widget at a grid size. https://developer.android.com/static/images/appwidgets/weather-size-5x4.png
- `android-widget-weather-size-3x2`: Android developer docs: weather widget at a grid size. https://developer.android.com/static/images/appwidgets/weather-size-3x2.png
- `ps-nkwgt-1`: Nothing-style widget pack listing banner. https://play-lh.googleusercontent.com/SDwJttc4sg4Yvv-Y2If_1JRoMEu9wWd2ikdsPAx1Qnyn3lwvet0rknAdoNWW0UkGv0X1JdgZYpPl-v202xgVdA=w400
- `ps-nkwgt-2`: Nothing-style widget pack listing banner. https://play-lh.googleusercontent.com/WTAQ6ZJG0C5zfwdi0fweFEPqiY4XIKWHj5tKMxR8NGneBtooteTxw8VeHogAoPU6bzoAfpK-f7QlBb1GFYtRIQ=w400
- `ps-nkwgt-3`: Nothing-style widget pack listing banner. https://play-lh.googleusercontent.com/hGOhVWgrAeelKJPnNJSBLs0m_WSong4gIVjLuRE1r7w9FxACGqBDBjNF5kvslsxmQbBvNVIh0J8uv1QIE92NYac=w400
- `ps-community-1`: Nothing community widgets listing shot: dark widgets on home. https://play-lh.googleusercontent.com/4zYly6s8ImIeH69lRfJ6WAwXP9CzrDtSpau6MDpnuWXdXTXWRv5hRphFp9OXnlt9kf1gx9ZjeKEIohy9_6_x4Q=w400
- `ps-community-2`: Nothing community widgets listing shot: dark widgets on home. https://play-lh.googleusercontent.com/1K3rwyXpD5OQey3nQWPqScNzYVl0xLAry-SsyDw06Ps09ydtQprBgnHDkaQbJW9wMaRBEZza5KIR7wnQST8_zQ=w400
- `ps-community-3`: Nothing community widgets listing shot: dark widgets on home. https://play-lh.googleusercontent.com/yooRSsH4jyO5er2_dtoBVOY7hySzCNkq79pHfRaJ_mEyppFYyzI3k3VvkM9HEPYCBBllJ4DNxZ5_CqvT8vrgow=w400
- `ps-jnd-1`: Nothing-inspired widget pack listing shot. https://play-lh.googleusercontent.com/8Kr8ovz53Mi9yOgzB7yQU29fEbYxaLmRRUTI5F02mq0npyL8Igvqx_ZOsR6WGF17cYG_mJD4c0TNvOE1YqctZg=w400
- `ps-jnd-2`: Nothing-inspired widget pack listing shot. https://play-lh.googleusercontent.com/tLy3Ydp90DQxn-W0VcfBcgAO_V9OqUw4kHL6Ib36p1n1sGNvvjpX2p14gnXeii19kBl4cHkzXTW5ebMizTgbbA=w400
- `ps-jnd-3`: Nothing-inspired widget pack listing shot. https://play-lh.googleusercontent.com/QwCc-YMr52KPXqFXKjAkWfReMP76iAdT9N3hFYxvkZBSrOpvWxMzkUKgcQqL3r5Je-TvpTg7pwmwMlfQ6LIOEQ=w400
- `ps-dotmatrix-1`: Dot-matrix widget pack listing banner. https://play-lh.googleusercontent.com/-dQBkch-zuXJPHHLvBuDytBbt0SKfUQa3xpsQ9q98jFnsb43EWZyC7udtqsOC2EB9VdQwZmtfiwnTkLdwItpvw=w400
- `ps-dotmatrix-2`: Dot-matrix widget pack listing banner. https://play-lh.googleusercontent.com/N-R2OoaIHotO4PCAuvX6enzsKB52sUzP_ZIMBE7VrRqVAcXOMg9EBTUn55o3JT1hiS6qA9WqHReU2GxsTlnsIQ=w400
- `ps-dotmatrix-3`: Dot-matrix widget pack listing banner. https://play-lh.googleusercontent.com/ID6u5k4kBGavs0BJOwHXNdPRHgH2_bq2r3gRkQ8NfL2ttimlCAL3Dj-s9SWJ4zdLJpOf3_oKPBw8K4Av2aE_gG4=w400
- `ps-yinyang-1`: Minimal launcher listing shot: illustrated wallpaper, clock, 4 dock keys. https://play-lh.googleusercontent.com/pZf5R4dtYiZ3E1JZCoAg3dv2My8zSAIge_LFXo3udmqpbmcCSMqVkecSDcTG48bSGn5xezzA_FqO5mw6GYKeWA=w400
- `ps-yinyang-2`: Minimal launcher listing shot: illustrated wallpaper, clock, 4 dock keys. https://play-lh.googleusercontent.com/OTFL7zcB1fuNclj_yLZulUd8nbzyknzP-_mBr44EbKDvfntrUlobjdy5QT4NHAyNv2E0XZeVCCCzoHfifGE9Mg=w400
- `ps-yinyang-3`: Minimal launcher listing shot: illustrated wallpaper, clock, 4 dock keys. https://play-lh.googleusercontent.com/uwCfTCWKWsJUytjkVfdbvmaaxTS32ZFVUGdTpe-h-nli1wTVYoLK7CefBfhuFlX8NGjTnYBVxOmmHhrJ4CNfEA=w400
- `ps-indistractable-1`: Text launcher listing shot: black home with clock and app names. https://play-lh.googleusercontent.com/jPWXcvxPs66Chc5oZyWm9tblhNSXBBeM4tCycIpLfx5Ax62c58hZ4bYVcZeaQBuresLC2pXmQS4HEqevjnfutQ=w400
- `ps-indistractable-2`: Text launcher listing shot: black home with clock and app names. https://play-lh.googleusercontent.com/gqmFKxMJUcsmt2tT0IoZ3591uj_0HvDKEjS8evI_01wYlQl_V8owBiXijcTy_6Hn-gxPy3b92VzNaZjwz3GJFQ=w400
- `ps-indistractable-3`: Text launcher listing shot: black home with clock and app names. https://play-lh.googleusercontent.com/pH2UClIi6UTTzrXZcftecgSS3xzTjxFBf-h1_OvLh5K2KlFpbh10XxRgTZIuBtFLanyXLNU_hO9Z-A0XfqdG=w400
- `ps-flow-1`: Minimal launcher listing shot: icon list home. https://play-lh.googleusercontent.com/ecTNWApFub1QguwXI9ESQhGhFwa_okk2aOUONs7OKBwadysUTOawuuqg6d1F7wPK5luAuV-KX02PaWRUjqi5sw=w400
- `ps-flow-2`: Minimal launcher listing shot: icon list home. https://play-lh.googleusercontent.com/javHBrzeN1g95ZlmjrxvMGi53dk-X8B6HvENvcHGhklOZ1DyZQQiTD0IEhOT_2SKNZQH3nfvQAFHHKCzMSNsIA=w400
- `ps-flow-3`: Minimal launcher listing shot: icon list home. https://play-lh.googleusercontent.com/tYXouW312ctfm_kMp1ugZwYSsikBIBa52qDK6Bn4Nn7kLT9RWQKurHLawtdojyi214F9J9F7b2HrMUBrKUgYzQ=w400
- `ps-minimo-1`: Text launcher listing shot: clock, app names. https://play-lh.googleusercontent.com/cL2wRBa6BtpI4yYZlp_dfLeTJPboyAm1XhkvwBBWydK-WDFfMr1xOdp1ljMsXbGY32x079NmkgU8aZ00hxDmvw=w400
- `ps-minimo-2`: Text launcher listing shot: clock, app names. https://play-lh.googleusercontent.com/dBXdj5OKEjGtZSb5KUUwzSqOMuD3fT8nkesXYzx0n4sWuuFpnrYgXcIpXC8C7LVako4uaIHGZwuWSYffQtQ=w400
- `ps-minimo-3`: Text launcher listing shot: clock, app names. https://play-lh.googleusercontent.com/Y3-uxXy2_oNHejz8SSB5gz8uzhhYvPBM2D6kGhY-ii06igrp76mnsPeLJzlWHXJJXvn2XgBiob0-4lbBaPYVpA=w400
- `ps-brute-1`: Text-plus-tiles launcher listing shot. https://play-lh.googleusercontent.com/PufbMOhKh1RyXhMMcaQKkDQZuCxu2yxseE0CRKI1DDeD3Bg7gMEYIKXGbT1PLVh0ORojiqPzsfyXKdQWcXFsaQ=w400
- `ps-brute-2`: Text-plus-tiles launcher listing shot. https://play-lh.googleusercontent.com/-W49podkb0dH2zWT5dwI9wteXQWIPUJlghOOlgdQfcnYgbss8mSEahrpUgvxrNwVnBvDjKJwT3D-l5uaARyHNg=w400
- `ps-brute-3`: Text-plus-tiles launcher listing shot. https://play-lh.googleusercontent.com/EXkwxt-3v4OUyuIpTDfE6xHm800twhdd1hA6Z_ViQm_Bw7a9P9BcpsvZfK9d7nwhD7msbJ28eCdyLM7EJamOzg=w400
- `ps-before-1`: Text launcher listing shot with notification filter. https://play-lh.googleusercontent.com/DZR8fGK6tjPvrTQOsNNkTbsiiQwiceNmAd8wAploctzbajS4y95Q8Rsy6HjXHGmlP8JkinjUY3I5GwJ-6fOtdw=w400
- `ps-before-2`: Text launcher listing shot with notification filter. https://play-lh.googleusercontent.com/MfBS8lyeHSYRgon_1COKbzidfgM3w9y3irpE70DCS_t7y1upZff5qsNUILJqwxGB51send2HSAV-UnjnLsgTZ2Y=w400
- `ps-before-3`: Text launcher listing shot with notification filter. https://play-lh.googleusercontent.com/6WEP_wwCXxrj94X-Rh68H-fBRepxUdmTgWr1DG9VKRgrBgBlNzYonZrz6ZUA8J2g9_3rBnciRBV7Eje9AzWPkOI=w400
- `ps-mslauncher-1`: Microsoft Launcher listing shot: feed-heavy home. https://play-lh.googleusercontent.com/U89wc8SOjoZNYa4u_mfCuEJgT4Fj8uzeACp1bXAKs5GotBpKlnFuPw6Mpcgm2AL3Sbt8FVje5UCC-UUrDXqv=w400
- `ps-mslauncher-2`: Microsoft Launcher listing shot: feed-heavy home. https://play-lh.googleusercontent.com/pnHK-r1mm7EDPZE_SGs2Qka5QEsaZmy2lo_b15WmUTnicWjajHF_nanWaaTsop2mYF8-r9cA_mORjfmMMQKcaQ=w400
- `ps-mslauncher-3`: Microsoft Launcher listing shot: feed-heavy home. https://play-lh.googleusercontent.com/03HyNPZmbCju6WsI1NpqDQF1oC-2AgGFEdZHRmPPRMMYoQzGiFw8pPBjCkOIxMWXPDrzPgt5b63JABFey0Pn=w400
- `ps-nova-1`: Nova Launcher listing shot. https://play-lh.googleusercontent.com/pMKMY_9ITRYP6cgFTIih6G8oiRj6AlaRWot-vuc-Y-5JyI2cPe07CEjcV1tcxADVzSLx_yQpsjc7yjlTHmJd9g=w400
- `ps-nova-2`: Nova Launcher listing shot. https://play-lh.googleusercontent.com/6OnP8ZyIufGfp213mc0yyR4ApUIelPluRk0VrB0t_xIhtbLLieFDqO5fEzxo72RiAW-ttnpKXyats1UQ9xnjiA=w400
- `ps-nova-3`: Nova Launcher listing shot. https://play-lh.googleusercontent.com/EZy_5gIMi_7-Z9xLlTwUWJ3AEJ6NOdxsZVY1qjJTLVDZuAFBLPJqN84AnOQwnjCYVxThIrNDoqYCqW-yYFmicg=w400
- `ios-minimalistlaun-1`: iOS minimal/dumb-phone launcher App Store screenshot: text list home. https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/01/b8/95/01b8958a-5d6d-3b49-a443-63a6652cb93c/Slice_3.jpg/392x696bb.jpg
- `ios-minimalistlaun-2`: iOS minimal/dumb-phone launcher App Store screenshot: text list home. https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/4c/8f/61/4c8f6165-3eb3-6683-b3a8-1993b6f573a0/Slice_3__U00281_U0029.jpg/392x696bb.jpg
- `ios-blankspaceslau-1`: iOS minimal/dumb-phone launcher App Store screenshot: text list home. https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/fb/1c/38/fb1c38b0-f79d-791c-8e4a-969df4cebcce/5.5_Focus_White.png/392x696bb.png
- `ios-blankspaceslau-2`: iOS minimal/dumb-phone launcher App Store screenshot: text list home. https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/d6/f2/9b/d6f29b4b-dcfd-1510-3f3e-fa7dcf58e73d/5.5_Clouds.png/392x696bb.png
- `ios-dumbphonedp-1`: iOS minimal/dumb-phone launcher App Store screenshot: text list home. https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/6c/f6/ea/6cf6ea68-4f1e-4c26-743f-d1b2dcc8d2b0/enus-1-1320x2868-261014.png/320x480bb.jpg
- `ios-dumbphonedp-2`: iOS minimal/dumb-phone launcher App Store screenshot: text list home. https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/d7/d4/42/d7d442b3-a041-03b8-4cb4-9fb3833c8b93/enus-2-1320x2868-261014.png/320x480bb.jpg
- `ios-dumbify-1`: iOS minimal/dumb-phone launcher App Store screenshot: text list home. https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/91/13/e4/9113e47b-6a56-ff5f-f640-88c21f7ae051/Apple_iPhone_18_Pro_Max_Screenshot_1.png/320x480bb.jpg
- `ios-dumbify-2`: iOS minimal/dumb-phone launcher App Store screenshot: text list home. https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/29/01/32/2901320a-14ea-b414-e103-cace9c3aa55d/Apple_iPhone_18_Pro_Max_Screenshot_2.png/320x480bb.jpg
