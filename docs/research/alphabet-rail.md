# alphabet rail research

date: 2026-12-22. scope: the strip of letters (or the scrollbar thumb) at the side of a long list that you drag to jump. app lists and contacts on phones.

how to read this:
- "seen" means i opened the image and looked. files are in `refs/research/rail/` (git-ignored).
- "source" means the number or sentence is in code or a doc page i fetched. the link is next to it.
- sizes read off screenshots are estimates. i scaled pixels against the screen width in the image (393pt for iphone, 360 or 412dp for android). treat them as plus or minus 15%. they are marked "est".
- "not verified" means i could not confirm it from a page or an image.
- most images are rest state. touch state is seen for niagara, launcher3 (old popup), samsung contacts and one proposed kvaesitso scroller. touch state on ios is not seen.

## why some feel native to the screen and others feel stuck on

the ones that belong follow the same six rules. the ones that look stuck on break at least two.

1. **no box of its own.** ios (contacts, app library), niagara and coloros draw only letters. no pill, no track, no background, no border. the strip is type sitting in the margin. the scrollbar family (pixel, google contacts new, nova) draws only a thumb 4 to 8dp wide and no track. seen: `ios16-applibrary-list-index.jpg`, `niagara-2026-rest.png`, `coloros16-drawer-index-photo.jpg`, `pixel-android15-drawer-rest.png`, `google-contacts-2024-scrollbar-new.jpg`. google removed the track on purpose in 2024: "a pill-shaped scroll bar that has Dynamic Color theming (like the one in the Pixel Launcher's app drawer) with no track container" (9to5google, https://9to5google.com/2024/10/25/google-contacts-scroll-bar/). the old one with a grey block and a track is `google-contacts-2024-scrollbar-old.jpg`: it looks like a desktop scrollbar bolted on.
2. **it lives in a gutter the list already gives it.** on ios the row separators stop before the index and the index sits in the leftover margin (seen: `ios-tableview-index-demo.png`, the separators and the grey section bands end about 12pt before the edge, the letters sit in that gap). in samsung contacts the track sits inside the list card's right padding (seen: `samsung-contacts-dots-touch.jpg`). nothing in the list is under it. the stuck-on case: `kvaesitso-proposed-scroller-rest.png`, where a translucent strip and the letters lie on top of the last column of icons. that is an open pull request, not shipped, and it shows the failure exactly.
3. **it is smaller and quieter than the list text.** ios index letters are about 0.6 of the row text size (est: about 11pt against 17pt rows) and the same colour as the row text in app library, tint blue in contacts. niagara letters are about the size of the app names but there are no other elements on that side. no good one is bolder or brighter than the list.
4. **its height is its content, not the screen.** ios: 27 entries at about 13pt pitch is about 40% of the screen height, centred on the list area, not stretched (est from `ios16-applibrary-list-index.jpg` and `ios17-contacts-rest.png`). niagara: about 49% of the screen, pushed to the lower right where the thumb is (est from `niagara-2026-rest.png`). coloros: about 40% (est, photo). the full-height ones (lynx, samsung track, scrollbars) are either a real scrollbar or look like a ruler: `lynx-drawer-index.png`.
5. **it lines up with something.** pixel's thumb travel starts just under the search bar and ends above the nav bar (seen). google contacts' bar starts at the list top and ends at the bottom nav, and its x is close to the search bar's right edge (est: bar 10dp from the edge, search bar 15dp). ios index is centred on the list, not on the screen. coloros puts the big current letter in line with the right icon column.
6. **what appears on touch comes from the strip.** niagara: the letters themselves bend toward the finger and one of them gets a round chip. launcher3 new style: the letters scale and slide, no separate object (source below). samsung: a circle the same family as the avatar circles in the list, level with the thumb. the stuck-on case is the old launcher3 teardrop: a 75 by 62dp coloured blob that covers the last column of icons (`launcher3-2020-popup-touch.jpg`, it hides the youtube icon).

the previous attempt failed rule 1 (a pill) and rule 2 (pushed in at the side). a pill is a container. none of the good letter strips have one.

## what the finger gets

ranked by how many of the good ones use it (out of the ones where i have touch evidence: niagara, launcher3 old and new, samsung contacts old and new, coloros, ios index replicas).

1. **the current letter is marked inside the strip** (5 of 6). niagara: the letter gets a chip. launcher3 new: scale up to 1.4. samsung old: highlighted cell. coloros: the letter turns blue. lynx: a rounded window over the letters now in view (rest state too).
2. **a large copy of the letter beside the finger, level with it** (4 of 6). niagara chip about 44dp, about 38dp left of the bent column (est). samsung circle about 61dp, centre about 60dp left of the track (est). launcher3 old popup 75 by 62dp, text 32dp, margin 19dp (source). never under the thumb, always toward the screen centre.
3. **the letters near the finger move out of its way** (3 of 6). niagara wave: peak about 70dp, about 6 letters each side (est). launcher3 new: raised cosine, up to 30px left and 1.4 scale, within 2 letter heights each side (source). xiaomi-style wave libraries copy it (`wavesidebar-library-demo.png`, a library demo, not a product).
4. **a tick per letter** (launcher3: `performHapticFeedback(CLOCK_TICK)` on each new section, source. ios and niagara: not verified from a page. two ios replicas document it: "A selection haptic plays on each letter change", https://suiss.app/ui/docs/interactions/section-index).
5. **the list answers at once, with the letter as a heading** (niagara replaces the home list with that letter's apps under a heading, samsung has a sticky "J" at the top left, coloros a large "S" at the top right). the jump is not animated in any of them (launcher3 source and niagara frames; others not verified).
6. **the rest of the screen steps back** (niagara only: wallpaper dims, clock goes away. seen in `niagara-2026-touch-r.png`).
7. **nothing extra** (ios system index in the images i have: no bubble at rest; touch state not seen, not verified).

fade timings, source launcher3: popup or letter list alpha in 200ms, out 150ms. thumb widens 6dp to 8dp in 150ms while scrolling. track alpha 30 of 255.

hide while idle: samsung contacts (dots appear along the right edge while the list scrolls, samsung support page), one ui 7 drawer (bar appears on scroll, video transcript, not seen), pixel thumb is always there. ios, niagara, coloros keep the letters visible.

empty letters: ios app library shows all of a to z and # (seen). coloros shows all (seen). niagara drops them (seen: no j q u x z). lynx drops them. windows phone dims them: "Letters with no items listed are grayed out" (https://learn.microsoft.com/en-us/previous-versions/windows/apps/jj735577(v=vs.105)). samsung turned letters into dots: "Начиная с Android 12 и One UI 4 алфавитный указатель в Контактах заменен на точки" (https://www.samsung.com/ru/support/mobile-devices/alphabetical-index-has-changed-in-contacts-app/). users pushed back for years (samsung community threads, "alphabet column on right side gone in contacts list").

few items: ios has `sectionIndexMinimumDisplayRowCount`, "the number of table rows at which to display the index list" (apple uitableview docs). windows phone app list showed letter headings only from about 45 apps (forum reports, not verified). androidx default fast scroller needs a 50dp minimum range (source: `fastscroll_minimum_range`).

apple's own warning: "Avoid adding an index to a table that displays controls — like disclosure indicators — in the trailing ends of its rows." (hig, lists and tables). same point as rule 2.

## table

all sizes est unless marked source. "edge" is the right edge unless said.

| product | edge, offset | visible width / touch width | letters vs list text | height, position | aligned with | on touch | hidden at rest |
|---|---|---|---|---|---|---|---|
| ios contacts (17) | right, letter centre about 7pt in | one letter, about 8pt / not verified | about 11pt semibold, blue; rows 17pt black | about 38% of screen, centred on the list | list area; separators end before it | not seen | no |
| ios app library (14, 16) | right, about 7pt in | about 8pt / not verified | about 11pt semibold white, same colour as rows | 27 entries at about 13pt pitch, about 41%, centred on list | under search field, above keyboard | not seen | no |
| pixel launcher / launcher3 (source: lawnchair 16-dev copy of aosp) | right, thumb flush (about 1dp gap seen) | 6dp, 8dp while scrolling / container 58dp, thumb touch inset -24dp | no letters at rest | thumb 52dp tall; travel from under search bar to nav bar | search bar bottom | old: popup 75x62dp, text 32dp, 19dp margin, left of thumb. new (flag letterFastScroller): letter list fades in, 14sp, scale to 1.4 and 30px lean near finger. tick per section | letters and popup yes, thumb no |
| google contacts (2024 new) | right, about 10dp in | about 4dp pill / not verified | none at rest; inline letter headings in list | list top to bottom nav | close to search bar right edge | not seen | no |
| samsung contacts (one ui 4+) | right, track centre about 14dp in | track about 12dp, dots about 23dp apart / not verified | dots, about 2dp, grey | full list card height, about 75% of screen | inside list card padding | thumb pill about 11x30dp; circle about 61dp, about 60dp left, level with thumb, white bold letter; sticky letter top left | dots show while scrolling (samsung page) |
| one ui 7 app drawer | right, inside the grid margin | thin grey bar | none | grid height | grid | "drag on that bar" to skip by letter (video transcript, not seen) | yes, shows on scroll |
| coloros 16 drawer (photo) | right, about 18dp in | one letter | about 10dp, white; a to z and #, about 13dp pitch | about 40%, upper half | big letter over the right icon column | current letter blue in strip; large letter (about 26sp) top right | no |
| hyperos 3 drawer | setting "scroll bar: original layout / a-z" seen in a settings screenshot; the strip itself not seen | | | | | | |
| niagara (2026 video, 2018 shots) | right, about 30 to 36dp in | one letter, about 14sp bold white / not verified (whole right side reacts, not verified) | same size as app names; only letters with apps; star on top | about 49% of screen, lower right | nothing else on that side; bottom near the gesture bar | wave about 70dp peak; chip about 44dp on the current letter; list swaps to that letter with a heading; wallpaper dims | no (can be hidden in settings, not verified) |
| lynx launcher | right, flush | about 5% of width | small, dim; only letters with apps, spread over the full height | full height | search bar bottom to nav | rounded window shows which letters are in view (seen at rest) | no |
| nova | right, flush | about 5dp thumb, no track | none | thumb about 45dp | search bar bottom | not seen | not verified |
| aio launcher | left: colour band per letter on the list's left edge; right: thin scrollbar | | inline letter headings | | | not seen | |
| windows phone 7.5/8 | no strip | full screen grid, 4 columns | letter tiles; empty ones grey | whole screen | opened by tapping a letter heading in the list | grid of all letters, tap one, list jumps (docs + seen) | grid is not on screen until asked |
| kvaesitso (open pull request, not shipped) | right, over the icons | about 40dp strip | large, bright | lower 40% | nothing | letter grows | no |
| androidx recyclerview default | flush, margin 0dp (source) | 8dp (source) | none | min range 50dp (source) | | none | fades |

sources for the launcher3 numbers: `res/values/dimens.xml`, `RecyclerViewFastScroller.java`, `LetterListTextView.java`, `AllAppsFastScrollHelper.java` in https://github.com/LawnchairLauncher/lawnchair (branch 16-dev). the shipped pixel build may differ: not verified.

## images

all in `refs/research/rail/`. 31 files, 5.8 MB.

- `ios17-contacts-rest.png`: ios 17 contacts. blue a to z and # at the right, centred on the list. small image (208 px wide). from wikipedia.
- `ios14-applibrary-list-index.jpg`: ios 14 app library list, three phones, white index at the right, an arrow added by the article. macrumors.
- `ios16-applibrary-list-index.jpg`: app library list, clearest view of the index against the rows. idownloadblog.
- `ios-tableview-index-demo.png`: stock uitableview index in a demo app on an old iphone. shows the gutter: separators end before the letters. appcoda.
- `pixel-android15-drawer-rest.png`: pixel launcher drawer, android 15 beta. red thumb at the top right, no track. 9to5google.
- `pixel-android12-drawer-rest.png`: same in android 12 dp1, blue thumb with a faint track. 9to5google.
- `launcher3-2017-popup-touch.png`: old launcher3 popup "A" while dragging, magenta teardrop left of the thumb. lawnchair issue 190.
- `launcher3-2020-popup-touch.jpg`: same on a dark drawer, "N", the popup covers an icon. lawnchair issue 1913.
- `google-contacts-2024-scrollbar-old.jpg`: grey block thumb with a track, letter column on the left. 9to5google.
- `google-contacts-2024-scrollbar-new.jpg`: thin teal pill, no track, letters moved into the list. 9to5google.
- `samsung-contacts-dots-touch.jpg`: one ui contacts while dragging. dot track, brown thumb, round "J" beside it, sticky "J" heading. samsung community.
- `samsung-contacts-dots-official.png`: samsung's own before and after: letters in a column, then dots. samsung support (ru).
- `oneui7-drawer-scrollbar-official.jpg`: one ui 7 alphabetical drawer, thin bar at the right in the third phone. samsung support (tw).
- `coloros16-drawer-index-photo.jpg`: photo of a phone on coloros 16. a to z at the right edge, "S" blue, large "S" top right. android central.
- `niagara-2026-rest.png`: niagara home at rest, letters lower right. frame from the short clip on niagara's site (a rendered phone, slightly tilted).
- `niagara-2026-touch-r.png`: finger on r. wave, yellow chip "R", list shows the r apps, wallpaper dimmed. same clip.
- `niagara-2026-touch-v.png`: finger on v, wave near the bottom. same clip.
- `niagara-2026-touch-k.png`: finger on k, wave in the middle. same clip.
- `niagara-black-touch-k.png`: a user's niagara on black, finger far left: the letters run over the app names. kvaesitso issue 995.
- `niagara-2018-rest.jpg`: 2018 niagara, letters at the right, lower half. droidviews.
- `niagara-2018-touch-p.jpg`: 2018 wave with chip "P". droidviews.
- `niagara-store-touch-m.png`: current store picture, wave with chip "M". google play.
- `kvaesitso-proposed-scroller-rest.png`: proposed scroller lying over the icon column. what to avoid. kvaesitso pull request 1895.
- `kvaesitso-proposed-scroller-touch-c.png`: same while touching "C".
- `windows-phone-jump-grid.png`: windows phone 8 letter grid, empty letters dark. microsoft archive blog.
- `windows-phone-addressbook-jump.png`: list with letter tiles as headings and the grid they open. microsoft docs.
- `windows-phone-jump-flow.png`: the flow: list, tap heading, grid, tap letter, list. microsoft docs.
- `lynx-drawer-index.png`: lynx launcher drawer, full-height index with a window over the letters in view. google play.
- `nova-drawer-scrollbar.png`: nova drawer, thin thumb at the right, no track. google play.
- `aio-applist.png`: aio launcher app list, letter headings and colour bands at the left. google play.
- `wavesidebar-library-demo.png`: frame of an open-source wave index demo (a library, not a product). github gjiazhe/WaveSideBar.

looked at and thrown away (not this component): store pictures of smart launcher, hyperion, action launcher, microsoft launcher, olauncher, ratio, minimalist phone, lawnchair, google phone, google files; nothing os 3 screenshots (drawer has no index in them); hyperos settings screens; one ui 7 drawer screenshots without the bar; article photos.

## recommendations for dotflo

context: dark, dot-matrix, thin lines, round keys. frame 360 by 800, margins 24. `src/ui/Rail.tsx` already has fixed a to z slots, dots for empty letters and a lean under the finger. the numbers below are in the frame's units. all three have no background, no pill, no track.

shared rules for all three:
- the list gives up a gutter of 28 at the right in every view (rows already have `paddingRight: 30` in the list views; the grids must end at 360 - 28 too). nothing of the list is ever under the rail.
- touch area: 44 wide from the screen edge, the full rail height plus 12 above and below. excluded from the system back gesture (launcher3 does this with gesture exclusion rects, source).
- hidden when the list fits on one screen or has fewer than 5 letters.
- a tick on each new letter. list jumps without animation.
- timings from launcher3: in 200ms, out 150ms.

### 1. scale (letters, ios placement, launcher3 motion)

- rest: 27 fixed slots (# and a to z). pitch 16, so 432 high (54% of 800). vertically centred between the bottom of the header and the top of the search control. letter centre 14 from the edge. letters 10, bold, ink at 45%. a slot with no apps is a 2.5 dot at ink 22%. the letter now in view is ink 100%, nothing else.
- touch: letters within 3 slots of the finger lean left up to 28 and scale to 1.4, raised cosine. the current letter is drawn in dots (5 by 7 glyph, dot pitch 4.4, so about 22 by 31) inside a round key 44 across, `--sf`, centre 72 from the edge, level with the finger, clamped to the rail. no tail.
- timings: lean follows the finger with no delay. key in 200ms (opacity plus scale 0.9 to 1), out 150ms, starting 250ms after lift.
- cost: lowest. most of it exists. work is placement: the gutter, the vertical centring, removing any container, the dot glyph in the key.
- from: ios index (placement, size ratio, height), launcher3 letter fast scroller (1.4, 30px, cosine), samsung circle (round, level with the finger).

### 2. dots (dots at rest, letters only under the finger)

- rest: 27 dots in one column. dot 2.5, pitch 12, so 324 high (40% of 800, the ios proportion), same vertical centring, dot centre 12 from the edge. letters with apps ink 55%, without ink 18%. the dot for the letter in view is 4 across, ink 100%.
- while the list scrolls by hand: the dot in view swaps to its letter (10, bold) for as long as the scroll lasts plus 600ms. this is the fix for samsung's problem, where nobody found the letters.
- touch: the 9 dots around the finger turn into letters (cross-fade 90ms each, 20ms stagger outward), lean left up to 24. the current letter is not in a key: it replaces the first line of the list's headline, drawn in dots at x 24, the list's own left margin. the second line stays ("12 apps").
- timings: column to letters 200ms, back to dots 150ms after 400ms.
- cost: medium. new: the dot to letter swap, the headline taking the letter. risk: it reads as a scrollbar until touched.
- from: samsung one ui 4 dots (rest), coloros and samsung sticky letter (the letter in the header, part of the layout), niagara (letters come out of the strip itself).

### 3. keys (no strip, a grid of round keys)

- rest: only a 2 wide, 40 tall line thumb, 6 from the edge, ink 30%, showing scroll position. it fades out 800ms after scrolling stops.
- open: tap any letter heading in the list, or drag the thumb. a full-screen layer over the list: 5 columns of round keys, 52 across, gap 13 (5 times 52 plus 4 times 13 is 312, which is 360 minus the two 24 margins). 6 rows hold # a to z and 3 spare. letters in dots, 5 by 7. keys with no apps: outline only, ink 22%, not pressable. the key of the letter in view is inverted (ink background).
- timings: in 180ms (opacity, keys scale 0.96 to 1), tap a key, list jumps, out 120ms.
- cost: low to medium. no gesture maths. slower in use: two taps, no scrubbing.
- from: windows phone jump list (grid, empty letters greyed, opened from a heading).

### which one

build 1.

- it is the only one where the function is visible without touching anything. samsung's dots show what happens when it is not.
- it keeps what the thumb learns: every letter in a fixed place.
- it answers the rejection directly: no container, sits in a gutter the list leaves, smaller than the row text, sized by its content.
- 2 is the quieter look and closer to the dot language. it is the one to try next if 1 still reads as too much type on the edge. its scroll-reveal is required, not optional.
- 3 is cheap to add later on a heading tap, on top of 1. it should not replace the rail.

## what to avoid

- a pill, card or tinted strip behind the letters. `kvaesitso-proposed-scroller-rest.png`, `google-contacts-2024-scrollbar-old.jpg`.
- the rail on top of list content. `kvaesitso-proposed-scroller-rest.png` (icons under the letters), `niagara-black-touch-k.png` (wave over app names when the list is wide).
- a bubble that covers a column. `launcher3-2020-popup-touch.jpg`.
- letters as large or as bright as the list. kvaesitso proposal.
- stretching 26 letters over the whole screen height. `lynx-drawer-index.png`: reads as a ruler, and the top letters are out of thumb reach.
- only dots with no way to see letters before touching. samsung contacts since one ui 4, and the complaints.
- a wave with no way to turn it down. a niagara user request: "the waving letters, to me, introduce a lot of of visual clutter and distraction" (https://niagaralauncher.featurebase.app/p/option-to-disable-alphabet-wave-motion). keep the lean small (28) and local (3 slots).
- an accent-coloured thumb or bubble. the accent is for "now" only. pixel and google contacts colour theirs; that is their system, not this one.
- showing it when the list fits on one screen (reported against pixel launcher on a forum, not verified).
- a row control at the right end of rows next to the rail (apple hig, quoted above).

## not reached

- ios index while a finger is on it, and what changed in ios 18 and 26. only found: swiftui got `sectionIndexLabel` and `listSectionIndexVisibility` in ios 26 (apple docs), and forum posts that the index went missing in macos 26 contacts. no iphone screenshots.
- apple music library, spotify, telegram, whatsapp, signal, kindle, notion, things, zune, ipod: no usable images found.
- motorola, oxygenos, nothing os index, hyperos a-z strip itself, one ui 7 drawer bar while touching.
- smart launcher, hyperion, action launcher quickdrawer, microsoft launcher, before launcher, olauncher forks: store pictures show no index. action launcher's a to z quickdrawer is described in articles only.
- material design guidance on fast scroll: none found. m3.material.io needs a browser to render; not fetched.
- reddit skipped on purpose. phonearena, gadgethacks and geekchamp refused automated fetches. exa search hit its rate limit after two queries. wikimedia commons search was rate limited.
- pixel launcher's new letter list on a real screen: only the source code, no screenshot.
