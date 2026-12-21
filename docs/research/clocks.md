# Clock faces for the launcher home screen: research

22 December 2026. Images are in `/tmp/claude-1000/s/058891698311/scratchpad/research/img-clocks/` (88 files, all viewed as contact sheets; full list in the appendix). Sizes given "by eye" are my estimates from those images, not published specifications. Anything I could not confirm is marked "not verified".

## 1. What the real clocks do

### Phone clocks

**Nothing OS.** The lock screen digital face is four block-grid stencil digits with no colon, centred, about 60% of screen width, with the date in a small plain sans line above it at roughly 1/6 of the digit height (by eye, `nothing-lock-3.jpg`). The analog lock face has no ring and no dots: long and short radial tick lines, two short thick white hands, and a thin red second hand with a red centre dot (`nothing-lock-2.jpg`). The home-screen analog widget is a plain disc with two thick stub hands and almost no indices (`nothing-os5-features.jpg`). The "Life in Dots" widget uses rows of dots: white for elapsed, grey outline for remaining, one red dot for now (`nothing-lifeindots.jpg`). Nothing OS 3 shipped several lock clock styles (https://techwiser.com/nothing-os-3-0-tips-tricks-and-features/); OS 5 added "Gooey" and "Micrographics" and wallpaper-adaptive clock colour (https://www.91mobiles.com/reviews/nothing-os-5-hands-on/). Nothing reportedly sets big text in NDot 57 and small text in NDot 55, always capitals (https://denizaksimsek.com/2024/nothing-kwgt/; one developer's observation, not verified). I found no Nothing "Swiss railway" or world-clock widget image; not verified that they exist in that form.

**Pixel (Android 16).** Hours stacked over minutes, same weight, colour taken from the wallpaper palette. The default keeps each digit whole with clear line spacing. One style is the nearest thing to your (a): four very heavy rounded digits, two-on-two, overlapping. It layers the digits instead of cutting them: every digit keeps its full outline and open counters, neighbours alternate between two tones of one colour, and the block is about half the screen wide (`pixel-qpr1-3.jpg`, `pixel-clock-2.jpg`). Also: a size toggle switches to a small one-line clock in the corner (`pixel-clock-1..4.jpg`, https://techwiser.com/android-16-brings-new-lockscreen-customization-options-how-to-customize/). QPR1 added a slider for weight and width (reported by https://9to5google.com/2025/05/20/android-16-qpr1-redesigns-customization-for-lock-screen/; I read the images, not the article text).

**One UI 7.** Ten lock clock styles, two animated; font, size and colour are adjustable (https://www.sammobile.com/news/one-ui-7-lock-screen-clock-styles). The ones I saw: stacked two-line digits with the date and weather on one small line underneath; single-line `1:07` with the date below; one compact line of time + date + weather; analog with numerals and no ring (`oneui7-s1..s10.jpg`).

**iOS.** iOS 26 lets the default-font clock be stretched taller; width stays, height grows, and the date stays as one small line above (`ios26-stretch-2.jpg`, https://www.macobserver.com/tips/stretch-the-clock-on-the-lock-screen-in-ios-26/). iOS 27 added a compact one-line clock as the opposite option (`ios27-compact.jpg`, https://www.macrumors.com/how-to/ios-use-compact-lock-screen-clock/). The older iOS clock used proportional digits, so the time shifts when a 1 appears (https://pimpmytype.com/ios-clock/).

**Minimal launchers and widgets.** Niagara's default is a small left-aligned `16:33` with `Mon, 3 Nov` under it, directly above the app list; its newer styles make the weekday the big decorative element and keep the time small (`niagara-clock-comparison.jpg`, https://9to5google.com/2025/11/06/niagara-launchers-new-themes-perfectly-avoid-clashing-with-your-home-screen/). Text-clock widgets and the Pebble word face separate hour from minute by weight: bold hour, light minutes (`minimalistic-text.jpg`, `pebble-eink.jpg`). I could not get usable Lawnchair, Minimaa or current KWGT-pack screenshots; not verified.

### Physical objects

**Braun (AW10, BC02, ABW30, 4765).** Black or white dial, hands in the opposite tone, one yellow second hand. Numerals sit inside the minute track. Hands are thick batons: by eye the minute hand is 5-7% of the dial radius wide and reaches the inner edge of the minute track (about 0.85-0.9 R); the hour hand is the same width or wider and about 0.55-0.6 R (`braun-clock-3.jpg`, `braun-clock-2.jpg`). Lubs: two colours "and a bit of metal", and one typeface on every dial (https://www.dezeen.com/2017/09/18/braun-philosophy-about-reducing-bling-bling-watch-clock-designer-dietrich-lubs-interview/). Sources disagree on whether the AW10 numerals are Akzidenz-Grotesk or Helvetica (https://gearpatrol.com/2017/04/24/braun-aw10-aw50-reissue/); not verified.

**Swiss railway / Mondaine.** No numerals. Twelve thick hour bars, 48 thin minute bars, thick black hands with a short tail, and a red second hand ending in a disc. The second hand takes about 58.5 s per turn, pauses at 12, and the minute hand then jumps (https://en.wikipedia.org/wiki/Swiss_railway_clock; `sbb-face.jpg`, `sbb-zurich.jpg`).

**Junghans Max Bill.** Hairline indices and hairline hands, small numerals (`maxbill-1.jpg`). It works because it is black print on white at perfect contrast; it is the least robust of the three analog families when dimmed.

**Casio F-91W and Databank.** Three zones on one LCD: a small top row (weekday, date), large HH:MM, and seconds at roughly 60-65% of the main digit height on the same baseline. Colon is two small squares. Leading zero of the hour is dropped (`f91w-front.jpg`, `f91w-5051.jpg`, `databank-cmd.jpg`).

**Nixie and VFD.** One colour only (orange; cyan-green). Tall narrow digits, each in its own tube or cell, wide gaps between them. On the VFD the unlit segments stay faintly visible, which is most of the "device" look (`nixie-1.jpg`, `vfd-display.jpg`, `braun-et23.jpg`).

**Flip clocks (Solari Cifra 3, Braun phase 2, Copal).** Two panels, not four tiles: one flap stack carries the whole hour, one the whole minute (`cifra3.jpg`, `braun-phase2-flip.jpg`, `flipclock-3.jpg`). No colon. Bold white grotesque on black, digits filling roughly 70% of the panel height (by eye). The seam is a hairline at mid-height. The panel is only part of the object: the Cifra 3 window takes about half the cylinder. Hours and minutes use two different fonts on the Cifra 3 (https://collection.cooperhewitt.org/objects/1108968909; from the search summary, page not opened). Mechanism: each leaf carries the top half of one number and the bottom half of the next (https://en.wikipedia.org/wiki/Flip_clock).

**Teenage Engineering.** The screen is small and never the hero: thin line graphics on black with a few saturated colours (OP-1), or a segment LCD with pictograms and one small number (Pocket Operator), or a tiny label-sized readout (TP-7) (`te-op1.jpg`, `te-po12.jpg`, `te-tp7.jpg`). Colour lives on a few knobs.

**Vestaboard / Solari boards.** A fixed grid of character cells (6 rows by 22 on the Vestaboard, counted from `vestaboard.jpg`), most of them blank. Small text, lots of empty cells, strict rows.

**E-ink.** Large heavy black numerals with small labels, no greys, no motion (`eink-trmnl.jpg`, `pebble-eink.jpg`).

**LED dot matrix.** I only got component photos (`led-5x7.jpg`, `ledmatrix-3.jpg`); my station-clock photos were too distant to use. Not verified by image.

### What the good ones share

1. Every digit keeps its whole outline and is read in order. The one overlapping clock I found (Pixel's heavy style) layers digits in two tones; none cuts one digit out of another.
2. Hours and minutes are split by exactly one variable: brightness (your dot clock), weight (Pebble, text clocks), position (stacked Pixel, two flip panels), or nothing at all. Seconds are split by size (Casio).
3. The date is one small line, 1/5 to 1/6 of digit height, touching an edge of the time.
4. One accent, on one small moving part: Braun yellow, SBB red, Nothing red dot.
5. The texture comes from one display technology used strictly: dots, segments, flaps or print. Unlit elements stay faintly visible.
6. Motion is slow and mechanical: once a second or once a minute.

## 2. Craft knowledge

**Digit width.** Proportional digits make the time jump each minute, worst around 1. Tabular digits stop the jump but leave holes around 1; a serifed 1 fills the hole and changes the character of the face. Centring the colon and aligning hours right and minutes left looks wrong for 9:32 and 22:11; keep the colon in a fixed position (https://pimpmytype.com/ios-clock/). Dot-matrix, segment and flap displays are tabular by construction, which is one reason they feel calm.

**Stroke weight.** A TRRL numeral study reports best legibility with stroke/height under 1/6 for dark numerals on light, and about 1/12 for light numerals on dark (https://trid.trb.org/View/59532; from the search summary, the page would not load for me, not verified). The direction is well known: bright strokes on black look fatter than they are, so heavy white digits clog.

**Glance reading.** MIT AgeLab with Monotype found open humanist letterforms were read in about 10% less glance time than a tight square grotesque, for men, in a driving simulator (https://news.mit.edu/2012/agelab-automobile-dashboard-fonts-1005; Monotype-funded). Open apertures matter when the look is under a second.

**Dot matrix.** Real 5x7 LED modules use a dot diameter of roughly 0.65-0.8 of the pitch: 5.0 mm dots on 7.62 mm pitch for the HDSP-H57x, and 2 mm dots on a 2.54 mm pitch class of module (figures from distributor and Broadcom listings via search, https://www.broadcom.com/pages/en/led_displays/dot_matrix_displays/5x7_series/hdsp-703a/; the ratio is my arithmetic, datasheets not opened). 5x7 is the classic alphanumeric cell. For HH:MM in 5x7 you need 26 columns (5+1+5+1+1+1+5+1+5). In 328 dp that gives a maximum pitch of 12.7 dp, so 7 rows are at most 85 dp tall. A 7x9 grid would need 34 columns, pitch 9.6 dp: rounder digits, smaller dots, weaker dot effect. I found no published research on the ideal dot/pitch ratio; not verified.

**Analog dials.** Hierarchy is hands first, hour markers second, everything else last; people read hand angle against markers, not numerals. The minute hand reaches the minute markers; the hour hand visibly stops short. Hour and minute hands must differ in both length and width. Markers at 12, 3, 6, 9 can be bolder (https://www.tutkit.com/en/magazine/908-watch-design-designing-the-dial). Hour hands are normally about 2/3 the minute hand (https://www.clockparts.com/clock-hands/). I found no written rule set by Lubs on hand geometry beyond the Dezeen interview; not verified.

**Flip clocks.** Seam at exactly half height, one leaf falling per change, hours and minutes as two stacks (https://en.wikipedia.org/wiki/Flip_clock). Hobbyist write-ups treat the seam as the main visual cost of the format (https://hackaday.com/2024/05/16/non-split-flap-clock-does-it-with-fewer-flaps). I found no source for shadow or crop conventions; what I say about them below is from the photos.

## 3. Why the three disliked clocks likely fail (my inference)

**(a) Four heavy digits stacked two-on-two, each cut out of the previous.**
- Digits are told apart by small features: the openings of 3, 5, 6, 9, the bar of 7, the waist of 8. Cutting one digit out of another deletes exactly those features. The Pixel heavy style shows the version that works: digits overlap but each keeps its full outline and counters, neighbours are two different tones, and it is given half a lock screen. Yours is cut, one tone (not verified, I have not seen your render), and has 170 dp at most.
- Heavy white strokes on black already close up (stroke-weight evidence above). Heavy plus cut gives a solid block.
- A 2x2 block is roughly square. In a 328 dp wide strip it leaves more than half the width empty and reads as a badge or logo. The stacked style exists on lock screens, where it has a third of the screen.
- Reading order is unclear for a moment (rows or columns), and there is no hour/minute split by tone.

**(b) Analog face of 60 dots with larger hour dots, two line hands, thin accent second hand.**
- At 150 dp the radius is about 70 dp and 60 dots sit 7.3 dp apart. If the dots are 2-3 dp they are specks, and the "larger" hour dots can only be about 5 dp before they collide. The difference between hour and minute marks is too small. SBB and Braun use bars with a clear size jump, not same-shape dots.
- The dial ends up as 60 equal-weight points that draw more attention than the hands. That inverts the hierarchy (hands first).
- Two line hands differ only in length. The good dials differ in length and width, and their hands are thick: 5-8% of the radius by eye, so 4-6 dp here.
- A thin second hand with no mass at the tip or hub disappears. Braun gives it a yellow hub, SBB a red disc.
- A 150 dp circle in a 328 dp strip leaves half the width unused unless something is paired with it.

**(c) Four flip tiles with a seam.**
- Real flip clocks are two panels. Four separate tiles is the departure-board pattern, where each cell is small and there are hundreds of them.
- What makes a flip clock look like one is the window, the hairline seam, the two leaf halves catching light differently, and the fall. A flat rounded rectangle with a line through it has none of that, so it reads as four buttons.
- Tile padding costs size: four tiles in 328 dp leave about 76 dp each, so digits end up around 55-60 dp tall, smaller than a plain one-line clock in the same strip.
- The seam cuts through the middle of 3, 8, 6, 9 at the point where they differ. At small size that costs legibility for no gain.

## 4. Directions

Area assumed: 328 dp wide, 80-170 dp tall, black background, one accent (called A below), white at three levels: bright 100%, dim 45%, ghost 7%.

### 1. LCD module (Casio F-91W, Databank)
One segmented display with three zones.
```
 TUE  22 DEC                      <- 5x7 or 14-seg, 12 dp tall, dim
 ┌──┐┌──┐   ┌──┐┌──┐
 │18││  │ : │22││  │  ₄₇          <- seconds 60% height
 └──┘└──┘   └──┘└──┘
```
- Main digits 72 dp tall, 40 dp wide, segment thickness 7 dp (about 1/10), gap 10 dp, colon two 7 dp squares. Seconds 43 dp tall, same baseline. Total about 290 x 100 dp.
- Bright: HH:MM. Dim: seconds, top row. Ghost: all unlit segments. Accent: one small flag only (alarm or PM marker).
- Moves: seconds digits change each second, nothing else.
- Why: closest relative of the dot clock you like, and adds seconds and date without clutter.

### 2. Two-weight line (Pebble word face, Niagara, Braun dial type)
The plain typographic option and the direct replacement for (a).
```
 18 22
 TUE 22 DEC
```
- One line, left-aligned. Grotesque with open shapes, tabular digits. Cap height 96 dp. Hours weight 700, minutes weight 300, same size. A 14 dp gap instead of a colon, or a thin colon at 45%.
- Date under it in capitals, 13 dp, letter-spaced, left edge aligned with the hour.
- Bright: hours. Dim: minutes at 70%, date at 45%. Accent: none, or a 6 dp dot after the minutes that fades in and out once every 2 s.
- Moves: digits cross-fade on change, 200 ms.

### 3. Station dial with date block (SBB, Braun ABW30, Twemco)
Analog, rebuilt. This is the version worth keeping.
```
   ·  |  ·
  \       /        TUE
 —    ●————        22 DEC
  /   |   \
   ·  |  ·
```
- Dial 150 dp, R = 70 dp, placed left. No dots. 12 hour bars 4 x 14 dp at 100%; 48 minute bars 1.5 x 6 dp at 30%; bars at 12/3/6/9 5 dp wide.
- Hour hand 7 dp wide, 0.55 R (38 dp), with a 10 dp tail. Minute hand 5 dp wide, 0.88 R (62 dp), same tail. Square ends.
- Second hand in A, 1.5 dp wide, 0.75 R, with an 11 dp disc at 0.62 R. Runs the lap in 58.5 s, waits at 12, minute hand jumps.
- Right of the dial: weekday and date in two lines, 20 dp capitals, dim. This fills the strip.
- If seconds are off, keep one accent hub dot (8 dp) so the accent is still present.

### 4. Minute ring (your 60 dots, given a job; Braun 4765 inner ring, Life in Dots)
Keeps the dot dial idea but removes the hands.
- Ring of 60 dots, R = 68 dp, dot 4.5 dp (pitch 7.1 dp, ratio 0.63). Dots up to the current minute at 100%, the rest at ghost 10%. Every fifth dot 6 dp.
- Centre: the hour in 5x7 dot-matrix, pitch 9 dp, about 60 dp tall, bright.
- The current-minute dot is A. If seconds are on, it pulses once a second.
- Right side: date block as in direction 3.
- Reads as "18, and two thirds round". Less exact than digits at a glance; that is the trade.

### 5. Split-flap pair (Cifra 3, Braun phase 2)
Flip, rebuilt as two panels. Only worth doing with the full animation.
```
 ┌───────┐  ┌───────┐
 │  1 8  │  │  2 2  │
 ├───────┤  ├───────┤   <- 1.5 dp seam
 │       │  │       │
 └───────┘  └───────┘
```
- Two panels 150 x 120 dp, 12 dp apart, corner radius 6 dp, fill #141414. Digits heavy grotesque, cap height 86 dp (72% of panel), 100% white.
- Seam 1.5 dp pure black at exactly 50%. Upper half 6% darker than the lower half. 2 dp darker band under the seam as the shadow of the upper leaf (my reading of the photos, not a sourced rule).
- No colon. Accent: none on the panels; a 4 dp A dot between them at seam height if you want one.
- Moves: only the panel that changes. Upper leaf falls over 300 ms, slight overshoot, the new lower half appears as it lands. Minutes once a minute, hours once an hour.
- Honest view: without the fall and the half-tone difference it is two grey boxes. If the animation budget is not there, drop it.

### 6. Flap board, two rows (Solari departure board, Vestaboard)
A better use of the flap idea for a launcher: an information board, not four big tiles.
- Grid 20 columns x 2 rows, cells 14 x 22 dp, 2 dp gaps; total 318 x 46 dp. Could take 3 rows inside 80 dp.
- Row 1: `18:22  TUE 22 DEC`. Row 2: next event or weather. Empty cells stay visible at ghost level.
- Bright: time cells. Dim: everything else. Accent: one status cell.
- Moves: changed cells flip through 2-3 intermediate characters, 60 ms each.
- Small type, so it is a glance-board, not a hero clock.

### 7. VFD tube (Braun ET23, VFD clocks)
Direction 1 in a second skin, if you want one glowing option.
- Same geometry as 1, digits slanted 6 degrees, the whole display in A at 100% with a 6 dp soft glow at 25%, ghost segments in A at 8%. No white at all.
- This is the only direction where the accent is the whole clock, so the rest of the home screen must have no accent while it is active.

### 8. The dot-matrix clock you already like, finished
- Pitch 10 dp, dot 7 dp (0.7), 5x7, 26 columns: 257 x 67 dp. Hours 100%, minutes 55%.
- Add the unlit grid at ghost 6% behind the digits, as on a real module.
- Date row above or below in a 5-row small font at pitch 4 dp, dim. Nothing reportedly pairs a 5x7 with a 5x5 this way (not verified).
- Colon breathing: 2 s cycle, 100% to 35%, in A or white.

### What to drop
- Drop (a) as built. Direction 2 covers the "big bold type" slot. If you want to rescue it instead: layer instead of cut, alternate 100% and 55% white per digit, keep counters open, and accept that it needs the full 170 dp height.
- Drop the four-tile flip. Keep flip only as direction 5 or 6.
- Keep analog only as direction 3 or 4.
- If you want fewer: 8, 1, 2, 3 are the strong set. 5 depends on animation quality. 4, 6, 7 are optional.

## Appendix: images

- `braun-4765.jpg`: Braun alarm clock (type 4765): black dial, white hands, yellow second hand, green alarm hand, 24h inner ring. https://commons.wikimedia.org/wiki/File:Braun_AG_Wecker_4765_%28crop%29.jpg
- `braun-ab-type3.jpg`: Braun travel alarm, silver: grey dial, dark hands, yellow second hand. https://commons.wikimedia.org/wiki/File:Braun_AG_Wecker_Type_3_830_83.jpg
- `braun-aw10.jpg`: Braun AW10 wristwatch: white dial, grey hands, yellow second hand, numerals inside tick ring. https://commons.wikimedia.org/wiki/File:Braun_Armbanduhr_AW10_%28resized%29.jpg
- `braun-bn0281.jpg`: Braun BN0281 watch: white dial, black baton hands, yellow second hand. https://commons.wikimedia.org/wiki/File:Braun_Armbanduhr_BN0281.jpg
- `braun-clock-2.jpg`: Braun BC02 travel alarm: black dial, white hands, yellow second hand. https://commons.wikimedia.org/wiki/File:BC02_-_Braun_-_01.jpg
- `braun-clock-3.jpg`: Braun ABW30 wall clock, black: thick white hands, two-ring dial. https://commons.wikimedia.org/wiki/File:Braun_ABW30_(schwarz).jpg
- `braun-clock-4.jpg`: Braun ABW41 wall clock, silver: black hands. https://commons.wikimedia.org/wiki/File:Braun_ABW41_(silber).jpg
- `braun-et23.jpg`: Braun ET23 calculator: green VFD digits, coloured keys. https://commons.wikimedia.org/wiki/File:Braun_ET23.jpg
- `braun-phase2-flip.jpg`: Braun phase 2 flip clock (1972): hour and minute flaps, white on black. https://commons.wikimedia.org/wiki/File:Braun_Tischwecker_phase_2_von_1972.jpg
- `cifra3.jpg`: Solari Cifra 3 flip clock showing 1 00. https://commons.wikimedia.org/wiki/File:Solari_Cifra_3_.jpg
- `databank-1.jpg`: Casio Databank CD-401: LCD with day/date row above time. https://commons.wikimedia.org/wiki/File:Casio_Databank_Watch_CD-401_(edited).jpg
- `databank-2.jpg`: Casio DB-E30 Databank: LCD wristwatch, full view. https://commons.wikimedia.org/wiki/File:Casio_DB-E30_%22Tough_Solar%22_Databank_watch_(2).jpg
- `databank-cmd.jpg`: Casio Databank CMD-401: SUN 5-27 / 9:41 59. https://commons.wikimedia.org/wiki/File:Casio_Databank_watch_CMD-401_%28edited%29.jpg
- `dotmatrix-text.jpg`: Dot-matrix printed text with a magnified glyph. https://commons.wikimedia.org/wiki/File:Dot_matrix_example_text.png
- `eink-motofone.jpg`: Motorola F3: segmented e-paper display showing 11:01. https://commons.wikimedia.org/wiki/File:Motorola_F3.JPG
- `eink-trmnl.jpg`: TRMNL e-ink display: large bold date numeral with small labels. https://trmnl.com/assets/og/p2v1/home-81803603.jpg
- `f91w-5051.jpg`: Casio F-91W: FR 26 / 6:04 56. https://commons.wikimedia.org/wiki/File:Casio_F-91W_5051.jpg
- `f91w-front.jpg`: Casio F-91W close-up: TH 6 / 19:45 08. https://commons.wikimedia.org/wiki/File:Casio_F-91_W_front_closeup_minor_retouch.jpg
- `flipclock-2.jpg`: Solari Cifra 5 (Gino Valle, 1957): one frame per digit pair, 14 59. https://commons.wikimedia.org/wiki/File:Cifra_5_digital_flip_clock_designed_by_Gino_Valle_(1957).jpg
- `flipclock-3.jpg`: Copal 1970s flip alarm clock, red case: 14 29 with date wheels at the side. https://commons.wikimedia.org/wiki/File:Copal_japan_1970s_Alarm_flip_number_electric_clock.jpg
- `ios26-lock-wallpaper.jpg`: iOS 26 lock screen wallpaper gallery and glass clock. https://images.macrumors.com/t/gO68IgZIj4LfcBURrnxuaKL9gSI=/400x0/article-new/2025/07/ios-26-lock-screen-wallpaper.jpg
- `ios26-stretch-1.jpg`: iOS 26 stretched lock screen clock in hand, 4:31. https://www.macobserver.com/wp-content/uploads/2026/01/A-stretched-clock-on-an-iPhones-wallpaper-1200x800.jpg
- `ios26-stretch-2.jpg`: iOS 26 lock screen editor: clock 4:30 stretched tall, date above. https://www.macobserver.com/wp-content/uploads/2026/01/A-stretched-clock-on-a-wallpaper-on-iPhone-600x1298.jpg
- `ios26-widgets.jpg`: iOS 26 lock screen widget row. https://images.macrumors.com/t/Cn2_6ISfAJ3RlFe5N8LHihKPeGQ=/400x0/article-new/2025/06/ios-26-b2-widgets.jpg
- `ios27-compact.jpg`: iOS 27 compact lock screen clock: small time and date on one line. https://images.macrumors.com/article-new/2026/08/cat-couch-lock-screen-clock-compact-mode.jpeg
- `kwgt-hongkiat.jpg`: Kustom widget examples: analog square, calendar, circular clock. https://assets.hongkiat.com/uploads/minimalistic-clock-calendar-widgets/KWGT-Kustom-Widget-Maker.jpg
- `lcd-timeton.jpg`: Timeton 1979 LCD watch: weekday row above 12:01 24. https://commons.wikimedia.org/wiki/File:Digitaluhr_Timeton_1979.JPG
- `led-5x7.jpg`: 5x7 LED matrix module, lit. https://commons.wikimedia.org/wiki/File:5x7Display.jpg
- `led-ti-watch.jpg`: Texas Instruments LCD watch. https://commons.wikimedia.org/wiki/File:Digitaluhr_von_Texas_Instruments.jpg
- `ledmatrix-3.jpg`: VQC10 four-character 5x7 LED matrix display. https://commons.wikimedia.org/wiki/File:VQC10D.jpg
- `maxbill-1.jpg`: Junghans Max Bill watch: thin indices, thin hands. https://commons.wikimedia.org/wiki/File:Junghans_Max_Bill_Uhr.jpg
- `maxbill-2.jpg`: Junghans Max Bill Automatic, photo. https://commons.wikimedia.org/wiki/File:Junghans_Max_Bill_Automatik.JPG
- `maxbill-3.jpg`: Junghans Max Bill kitchen clock with timer. https://commons.wikimedia.org/wiki/File:Max-bill_junghans_retouched.jpg
- `minimalistic-text.jpg`: Text clocks: digits, and words with the hour in bold. https://assets.hongkiat.com/uploads/minimalistic-clock-calendar-widgets/Minimalistic-Text.jpg
- `mondaine-1.jpg`: Mondaine Classic watch with date window. https://commons.wikimedia.org/wiki/File:Mondaine_Classic_A669.30008.16SBO_watch.jpg
- `mondaine-2.jpg`: Mondaine digital LCD watch (1970s ad). https://commons.wikimedia.org/wiki/File:Mondaine_Digital_Wristwatch.jpg
- `mondaine-3.jpg`: Mondaine watch, SBB dial, red second hand. https://commons.wikimedia.org/wiki/File:Mondaine_model_30332.jpg
- `niagara-clock-comparison.jpg`: Niagara launcher clock styles: small 16:33 with date; decorative MON. https://9to5google.com/wp-content/uploads/sites/4/2025/11/ClockComparison-1.jpg
- `niagara-hero.jpg`: Niagara launcher hero shot. https://niagaralauncher.com/wp-content/uploads/2026/02/hero-img-1024x576.webp
- `niagara-setup-cat.jpg`: Niagara setup with script weekday. https://9to5google.com/wp-content/uploads/sites/4/2025/11/CatSetup2-1.jpg
- `niagara-setup-red.jpg`: Niagara setup with brush-script weekday. https://9to5google.com/wp-content/uploads/sites/4/2025/11/RedMountainSetup-1.jpg?quality=82&strip=all&w=1600
- `nixie-1.jpg`: Six-tube Nixie clock, large tubes. https://commons.wikimedia.org/wiki/File:Nixie_Tube_Clock.jpg
- `nixie-2.jpg`: Nixie tube close-up: stacked cathodes, orange glow. https://commons.wikimedia.org/wiki/File:Nixie_tube_clock_(6808132153).jpg
- `nixie-3.jpg`: Nixie laboratory clock: three pairs labelled hours, minutes, seconds. https://commons.wikimedia.org/wiki/File:Nixie_clock_boxed.jpg
- `nixie-clock2.jpg`: Six-tube Nixie clock in wooden case. https://commons.wikimedia.org/wiki/File:NixieClock.jpg
- `nothing-gooey.jpg`: Nothing OS 5 clock face picker, Gooey style. https://techpp.com/wp-content/uploads/2026/11/GooeyClock.jpg
- `nothing-ledsign.jpg`: Nothing home screen: Life in Dots widget and green LED sign widget. https://cdn.beebom.com/content/2026/09/nothing-os-widgets-green-led-light-1-20260911.png
- `nothing-lifeindots.jpg`: Nothing Life in Dots widget: dot rows, red marks now. https://cdn.beebom.com/content/2026/09/nothing-os-widgets-life-in-dots-20260911.png
- `nothing-lock-2.jpg`: Nothing OS 3 lock screen analog clock: radial ticks, red second hand. https://techwiser.com/wp-content/uploads/2024/10/Nothing-OS-3-Lock-Screen-2.webp
- `nothing-lock-3.jpg`: Nothing OS 3 lock screen block-grid digital clock 1822. https://techwiser.com/wp-content/uploads/2024/10/Nothing-OS-3-Lock-Screen-3.webp
- `nothing-lock-4.jpg`: Nothing OS 3 lock screen with expanded widget area and small time. https://techwiser.com/wp-content/uploads/2024/10/Nothing-OS-3-Lock-Screen-4.webp
- `nothing-os5-features.jpg`: Nothing OS 5 home screens with analog and digital clock widgets. https://techpp.com/wp-content/uploads/2026/11/Nothing-OS-5-features.jpg
- `nothing-os5-hero.jpg`: Nothing OS 5 hero: NOS 5.0 set in dot-matrix type. https://static.hub.91mobiles.com/wp-content/uploads/sites/9/2026/09/Nothing-OS-5.0-hands-on-review-1.png?v=3
- `nothing-widgets-hero.jpg`: Nothing home screen full of widgets. https://cdn.beebom.com/content/2026/09/best-nothing-os-widgets.jpg
- `onca-clock.jpg`: Onca clock widget: thin ring with numerals inside. https://assets.hongkiat.com/uploads/minimalistic-clock-calendar-widgets/Onca-Clock-Widget.jpg
- `oneui7-font.jpg`: One UI 7 clock font and weight slider. https://static.beebom.com/wp-content/uploads/2025/01/Change-One-UI-Clock-Font-and-Size.jpg
- `oneui7-s1.jpg`: One UI 7 style: stacked 01/07 with date and weather below. https://www.sammobile.com/wp-content/uploads/2024/12/Samsung-One-UI-7.0-Lock-Screen-Clock-Style-1-249x540.jpg
- `oneui7-s10.jpg`: One UI 7 style: stacked thin rounded digits. https://www.sammobile.com/wp-content/uploads/2024/12/Samsung-One-UI-7.0-Lock-Screen-Clock-Style-10-249x540.jpg
- `oneui7-s2.jpg`: One UI 7 style: single-line 1:07 with date below. https://www.sammobile.com/wp-content/uploads/2024/12/Samsung-One-UI-7.0-Lock-Screen-Clock-Style-2-249x540.jpg
- `oneui7-s3.jpg`: One UI 7 style: one small line with time, date and weather. https://www.sammobile.com/wp-content/uploads/2024/12/Samsung-One-UI-7.0-Lock-Screen-Clock-Style-3-249x540.jpg
- `oneui7-s4.jpg`: One UI 7 style: time above a larger date line. https://www.sammobile.com/wp-content/uploads/2024/12/Samsung-One-UI-7.0-Lock-Screen-Clock-Style-4-249x540.jpg
- `oneui7-s5.jpg`: One UI 7 style: analog with numerals. https://www.sammobile.com/wp-content/uploads/2024/12/Samsung-One-UI-7.0-Lock-Screen-Clock-Style-5-249x540.jpg
- `oneui7-styles.jpg`: One UI 7 clock style picker. https://static.beebom.com/wp-content/uploads/2025/01/Change-Clock-Styles-in-one-UI-7.jpg
- `pebble-eink.jpg`: Pebble watch faces: digits, words with bold hour, analog. https://upload.wikimedia.org/wikipedia/commons/5/5e/Pebble_watch_trio_group_04.png
- `pixel-clock-1.jpg`: Android 16 Wallpaper & style: stacked lock screen clock. https://techwiser.com/wp-content/uploads/2025/05/Android-Clock-1.webp
- `pixel-clock-2.jpg`: Android 16 clock style picker and size slider. https://techwiser.com/wp-content/uploads/2025/05/Android-Clock-2.webp
- `pixel-clock-3.jpg`: Android 16 clock colour picker. https://techwiser.com/wp-content/uploads/2025/05/Android-Clock-3.webp
- `pixel-clock-4.jpg`: Android 16 large clock toggle. https://techwiser.com/wp-content/uploads/2025/05/Android-Clock-4.webp
- `pixel-qpr1-2.jpg`: Android 16 QPR1 lock screen with heavy stacked clock. https://9to5google.com/wp-content/uploads/sites/4/2025/05/Android-QPR1-Lock-Screen-2.jpg
- `pixel-qpr1-3.jpg`: Android 16 QPR1 clock colour and slider. https://9to5google.com/wp-content/uploads/sites/4/2025/05/Android-QPR1-Lock-Screen-3.jpg
- `pixel-qpr1-4.jpg`: Android 16 QPR1 Wallpaper & style. https://9to5google.com/wp-content/uploads/sites/4/2025/05/Android-QPR1-Lock-Screen-4.jpg
- `sbb-aarau.jpg`: Swiss station clock on Aarau station facade. https://commons.wikimedia.org/wiki/File:Bahnhofsuhr_Aarau.jpg
- `sbb-face.jpg`: Swiss railway clock face drawing. https://commons.wikimedia.org/wiki/File:Swiss_railway_clock.svg
- `sbb-zurich.jpg`: Swiss railway clock, Zurich. https://commons.wikimedia.org/wiki/File:BahnhofsuhrZuerich_RZ.jpg
- `solari-board.jpg`: Solari split-flap departures board (MoMA). https://commons.wikimedia.org/wiki/File:Solari_Board_MoMA_01.jpg
- `splitflap-1.jpg`: Solari split-flap board with green segment clock above. https://commons.wikimedia.org/wiki/File:Solari_di_Udine%27s_split-flap_display.jpg
- `splitflap-3.jpg`: Split-flap platform display, Sakai station. https://commons.wikimedia.org/wiki/File:Split-flap_display_of_Sakai_Station.jpg
- `splitflap-fra.jpg`: Split-flap display, Frankfurt. https://commons.wikimedia.org/wiki/File:FallblattanzeigerFRA_P1000741.jpg
- `te-ep133.jpg`: Teenage Engineering EP-133. https://assets.teenage.engineering/_img/6978c061edd4be589c072ea3_1024.webp
- `te-op1-smem.jpg`: Teenage Engineering OP-1, photo. https://commons.wikimedia.org/wiki/File:Teenage_Engineering_OP-1_Synthesizer_at_SMEM_Playroom.jpg
- `te-op1.jpg`: Teenage Engineering OP-1: small OLED among coloured knobs. https://assets.teenage.engineering/_img/6509496bb045b1bd68c0375b_1024.webp
- `te-po.jpg`: Pocket Operator: segment LCD with pictograms. https://commons.wikimedia.org/wiki/File:Pocket_Operator_drum-machine.jpg
- `te-po12.jpg`: Pocket Operator PO-12 in case: LCD with small number top right. https://commons.wikimedia.org/wiki/File:Teenage_Engineering_PO-12_in_case.jpg
- `te-tp7.jpg`: Teenage Engineering TP-7: tiny screen, TODAY 0:01:37. https://assets.teenage.engineering/_img/645bb28938efc47f2e731f5e_1024.webp
- `twemco.jpg`: Twemco calendar clock: analog face with flap date row above. https://commons.wikimedia.org/wiki/File:Twemco_Quarts_automatic_calendar_clock%2C_Ommelander_Ziekenhuis_Groningen_Scheemda_%282019%29_01.jpg
- `vestaboard.jpg`: Vestaboard: 6 x 22 grid of flap cells, mostly blank. https://directus.vestaboard.com/assets/fb07ccbf-e564-4664-a3b6-fc7dd9867bf9
- `vfd-clock.jpg`: VFD clock tube, unlit segments. https://commons.wikimedia.org/wiki/File:VFD_clock.jpg
- `vfd-display.jpg`: VFD clock display, cyan segments, 22:00. https://commons.wikimedia.org/wiki/File:Vacuum_fluorescent_display.JPG
