# app drawer: what others did, what to borrow, eight concepts, five visual directions

date: 22 december 2026. images: `refs/research/drawer/` (42 files) and `refs/research/drawer/visual/` (38 files), 80 files, about 10 MB, git-ignored. older refs used again: `refs/nothing/dark-app-drawer-pair.jpg`, `refs/objects/` (radio scales, braun t 1000, solari cifra 3, casio databank, op-1).

how to read this:
- **seen** = i opened the image and describe what is on it.
- **page** = the words are on the page named in the sources section.
- **memory** = i know it from before, i did not open a page for it today. treat as not verified.
- "apps per screen" is counted in the screenshot where i could, else marked as a guess.
- nothing here was tried with a thumb on a phone.

what the drawer has today (from `docs/PROTOTYPE.md`): four most used, then all apps a to z, a letter rail on the right, search over apps, contacts and sums, web as the last result, auto-open when one app is left. so the plain job is done. this report is about making it a place with character and more use.

## 1. what the memorable ones do

1. **they change what the list is made of, not only how it looks.** ap15 makes the list out of words whose size is the use count. windows phone makes it out of letter tiles. a station scale makes it out of positions on a line. each one picked one property of an app (name, first letter, how often, what kind) and made that the layout.
2. **the order never moves.** windows phone's team tried ordering by recent and frequent use and wrote that it "can prove disorienting and confusing, since app order is constantly changing" (page). ap15 changes size, not position. niagara keeps a to z. the ones people keep for years let the hand learn a place.
3. **there is a two-step jump that needs no reading.** letter first, then app. windows phone: tap a letter header, get a grid of letters, tap one. niagara: slide the thumb down the edge. jukebox: one letter key, one number key. rotary dial and t9: a few keys with letters on them. two coarse moves beat one fine scroll.
4. **empty states show what cannot be opened.** windows phone dims the letters that have no apps (seen). a radio scale has gaps where there is no station. you see the shape of your phone before you touch it.
5. **the drawer answers things, it does not only launch.** kvaesitso shows `400 * 12 = 4.800` and `30 min` as five units with a "start timer" key (seen). sesame lists "spotify: mgmt little dark age" and "whatsapp: mom cell" as rows (seen). the field is a place to do a thing.
6. **one hand, bottom half.** niagara's letters curve toward the thumb. olauncher lists names with the keyboard already up. key launcher puts a number pad in the bottom half and results above it (seen).
7. **few things per screen, or all of them, never the middle.** light phone shows 5 words. ap15 shows all 33 apps with no scroll. the forgettable drawers show 20 to 30 icons and make you scroll anyway.
8. **the physical ones give each item an address.** b4 on a jukebox, "bay - bee" on a card drawer, a number on a scale, floor 4 on a lift dial. an address can be learned. a scroll position cannot.

## 2. what makes a clever drawer annoying after a week

1. **slow to find the rare app.** ap15 is fast for the big words and slow for the small ones: the tiny names are the ones you do not remember well. a pie menu holds 4, 6 or 8 apps (page) and then you type anyway.
2. **the layout moves.** anything sorted by recent use reshuffles. auto categories put an app where you did not expect it: 9to5google called nothing's copy of the app library a misstep, android authority said it feels like apple's app library and questioned whether it is ai (page, read through a search summary).
3. **you must read.** text-only lists lose the icon. a developer of a text launcher names this himself: new apps are hard to find because people remember the icon, not the name (already in `docs/features-research.md`). monochrome icons have the same cost in a smaller dose.
4. **two steps where one would do.** categories and folders add a tap and a decision ("is maps travel or utilities?"). fine at 150 apps, a tax at 40.
5. **novelty with no job.** terminal launchers are fun for a day. typing `launch discord` (seen) is slower than typing `dis`. animation that plays every time (flaps, flips) gets old if it delays the tap.
6. **illegible type.** dot-matrix letters need about 5 by 7 dots each. small dot text in grey on black is the first thing a user will complain about. dots are good for big, short things (a letter, a count, 3 to 8 characters), bad for 30 full names.
7. **the keyboard covers it.** olauncher with the keyboard up shows 7 names (seen). a drawer that puts results at the top and keys at the bottom makes the thumb travel.
8. **permission creep.** contacts, files, calendar, usage time and notifications each need a grant. kvaesitso asks per feature. a drawer that is broken until five grants are given is annoying on day one.
9. **gesture-only paths.** press-slide-release and pie menus are fast once learned and invisible before. this project's rule 7 already says gestures are shortcuts on top of taps.

## 3. table: phones and launchers (section a)

| thing | what it is | what is original | job it does better than a plain list | cost in clarity or speed | apps per screen |
|---|---|---|---|---|---|
| niagara (`niagara-wave-alphabet.png`, seen) | one column of favourites on home, letters down the right edge | while the thumb slides, the letters bend into a wave toward the thumb and a big bubble shows the letter; the list jumps live. empty letters are left out (the shot has 16 letters, no a, b, e) | reach any app in one slide with one hand, no page change | names only plus small icon; long lists per letter still need a second move. pop-up folders are paid (from features-research) | 3 rows visible under the "m" header in the shot; favourites on home: about 8 (memory) |
| ap15 (`ap15-word-wall.png`, seen) | all app names as a wall of words, no icons | size is use: the listing says it counts opens and gives "emphasis" to them; default rule "30% most used with larger text size" (page). position stays a to z | the whole phone on one screen, the common ones hit without aiming | small names are tiny next to the big ones; no icons; breaks past about 60 apps (guess) | 33 names, no scroll |
| kvaesitso (`kvaesitso-*.png`, seen; docs in `refs/launchers/Kvaesitso`) | search-first home; pull to get favourites, tags, all apps | one field does apps, wikipedia card, files, sums, units, and typed things: a time offers "set alarm", `11 min` offers "start timer", a date offers "schedule event", a phone number offers call and message (page: quick actions). tags as chips ("favorites, games, music"), personal and private tabs. filters above the keyboard | replaces five apps for small jobs | busy: chips, cards and grids at once. needs grants per feature. material look, no character | about 35 icons, 5 columns |
| lynx (`lynx-drawer-letter-sections.png`, `lynx-search-apps-contacts-settings.png`, seen) | a side dock plus a drawer split by letter headers, letter rail | search results come as kinds: apps, then "contacts" with call and message keys per row, then "settings" | call from the result row | ordinary grid otherwise | 12 icons in the shot, 4 columns |
| before launcher (`before-apps-recent-folders-az.png`, seen) | text home, then a list | the list has three bands with small labels at the right: "recent", "folders", "az". folder "travel" opens in place with indented rows. a notification filter is the main feature | recent first without reordering the a to z part | still a list; one more thing to scan | about 10 rows |
| ratio (`ratio-drawer-tiles-by-letter.png`, seen) | grey tiles with mono icons under big letter headers; category "drawers" on home | every app is the same grey tile with a white line icon, so the screen reads as one panel. an "auto group" screen with "creativity" (seen in listing). listing claims universal search and a time tracker (page) | calm look, grouped by kind | mono icons all look alike; you read the labels | about 17 tiles, 5 columns |
| olauncher (`olauncher-text-list-keyboard-up.png`, seen) | text list, keyboard opens with it | nothing but names and a blank field; type and it opens | fastest typed launch, zero decoration | no icon, no extras; its store art says "no icons, no distractions" (seen) | 7 names with keyboard up |
| smart launcher 6 (`smart-launcher-category-bar.png`, seen) | grid with a bar of six category icons at the foot | apps sort themselves into kinds; the bar switches kind ("utilities" in the shot), search and a bag icon in the header | one tap narrows the list to 11 | wrong-category misses; icons for categories must be learned. its search: not seen | 11 in the shot, 4 columns |
| yantra / terminal (`yantra-terminal-launch.png`, seen) | a prompt. `launch discord` prints "locating 'discord'… found com.discord" | everything is a typed command; listing art says "~20 minimal commands" (seen) | none for launching. good for typed verbs (call, bluetooth, uninstall) | slowest path to an app; needs recall of verbs | 0 |
| t9 pad: key launcher (`key-launcher-t9-search.jpg`, seen) | a phone number pad in the lower half, results above | typed 7468 → "photos" and a contact "harbour hou…", matched letters in orange, a pin on photos, a filter key "all" | ten big keys, no keyboard, 2 to 4 taps, works without looking | you must map letters to digits; names with odd spelling fail | 2 results in the shot; 12 keys |
| pie launcher (`pie-launcher-radial.png`, seen) | hold anywhere, a ring of icons grows around the finger, slide and release | icons are bigger toward one side of the arc; no home screen at all. listing: "use 4, 6 or 8 icons" and "muscle memory without even looking" (page) | fastest launch for a fixed few | nothing visible until you hold; rest is typing. a gesture-only home was already rejected here | 7 in the shot |
| sesame (`sesame-search-deep-links.png`, seen) | a search layer | results are places inside apps: "spotify: damn. by kendrick lamar"; another store shot (seen, not kept) had "whatsapp: mom cell", "slack: #general" and a contact row with message and call keys | skips the app's own home | depends on app shortcuts and on learning; noisy rows | 2 icons + 8 rows in the kept shot |
| windows phone 7/8 (`windows-phone-*.png`, seen; blog page) | a to z list with square letter headers; tap a header for a full-screen letter grid | the jump grid: 28 tiles (#, a to z, globe), tiles with apps are lit, empty ones dark. the team wrote the headers appear only "when you have installed at least 45 apps". search filters the list and ends with "search marketplace" | two taps to any letter, and you see which letters exist | one row per app is tall: a reviewer counted "at most 10 apps at once" (page) | 6 apps with headers in the shot; 28 letters in the grid |
| webos (`webos-launcher.png`, `webos-card-stack.jpg`, seen) | paged icon grid titled "applications"; a search field on the card view | the field says "just type" (in french in the shot) and sits over a stack of open cards | search without opening a search screen | the launcher itself is an ordinary grid | 9 + a cut row, 3 columns |
| ios app library (`ios-app-library.png`, seen) | auto categories as tiles | each tile shows 3 big icons and a 4-icon cluster. first two tiles are "suggestions" and "recently added". big icons open the app, the cluster opens the category (memory) | new apps have a fixed home; no filing work | you cannot fix a wrong category (memory); search is still faster | 6 tiles in view, about 40 icons |
| nothing os 3 smart drawer (`nothing-os3-*.png`, `refs/nothing/dark-app-drawer-pair.jpg`, seen) | same idea in grey | a row of 4 on top, then tiles: social, games, entertainment, utilities, lifestyle, travel. the older ref shows a "hidden" tile and a hold card "hide icon / pin to top / app info" with mono icons on black | pin row + categories + hidden in one view | criticised as a copy (see section 2). mono icons need labels | 4 + 6 tiles; "social" opened shows 19 apps, 4 columns |
| light phone ii (`light-phone-2-text-menu.jpg`, seen) | e-ink, a centred list of words | 5 words: phone, alarm, calculator, calendar, hotspot. nothing else on the screen | no choice to make | only works when the device has 10 things | 5 |
| pixel / lawnchair | grid, search on top, a predicted row (memory) | the predicted row changes by time and place (memory) | first row is often right | the row moves; grid is the generic thing to avoid. lawnchair shots seen and discarded: plain grid | 20 to 25 (guess) |
| blackberry 10 universal search | type from home, results by kind with actions (memory) | "instant actions": type a verb and a name to send a message (memory, not verified) | typed verbs | no image found | not seen |
| sailfish os | swipe up from the bottom edge for a grid (memory) | the pull gesture (memory) | one-hand reach | only a cover-page shot found, discarded | not seen |
| apple watch honeycomb / list | hex cloud of round icons that grow at the centre, or a to z list (memory) | size by position, crown to zoom (memory) | dense on a tiny screen | hard to find an app in the cloud (memory) | not seen |
| zune, palm phone, punkt | big cropped type (zune), big icons (palm), text menu with keys (punkt) (memory) | type as the interface | calm | no images reached | not seen |

## 4. table: other software, and physical things (sections b and c)

| thing | what you see | what is original | job it does better | cost | items per view |
|---|---|---|---|---|---|
| ipod menu (`ipod-4g-mono-menu.jpg`, seen) | title "ipod", five rows (music, extras, settings, shuffle songs, backlight), one dark bar, chevrons | the wheel: one thumb circling moves the bar, faster circle is faster list, a click per row (memory) | long lists with no screen touch and exact stop | one item at a time; no jump except by speed | 5 rows |
| playdate launcher | no screenshot reached. the maker's podcast says: "a list of games and each one takes over the whole screen and you step through them" (page, through a search summary). later firmware added a compact list with name and small icon (same) | one card per item, each card is the item's own art, crank steps through (crank part: memory) | every item has a face you recognise | one per screen is slow past 20 | 1 per screen, or a list |
| teenage engineering op-1 / op-z / tx-6 / ep-133 | no screen shots reached. op-1 photos in `refs/objects` show a small dark screen beside four coloured encoders (seen) | each of 4 colours on screen maps to the knob of that colour (memory). ep-133 uses segment icons like a calculator (memory) | you never ask "which control does this" | few things at once | 4 to 8 (memory) |
| rabbit r1, analogue pocket, game boy, casio databank, synth patch browsers | only hardware seen (r1 showing a clock; databank showing day and time above number keys) | databank: a number pad doubles as letters to store names (memory). synths: bank letter + patch number (memory) | bank + number is an address | paging through banks | 1 to 4 lines (memory) |
| split-flap board (`splitflap-frankfurt-closeup.jpg`, `splitflap-gare-du-nord-board.jpg`, seen) | rows of white capitals on black flaps: "karlsruhe 13", "dortmund 6", "münchen 9", each with a number at the right; the big board has three columns under "depart / departure / abfahrt" and a red led clock | fixed columns: name left, one number right. top row is next (memory). change is shown by the flaps moving | "what is next" at a glance, and a second fact per row | capitals only, fixed width | 9 rows in the close-up; about 25 per column on the big board |
| led / flip-dot boards | no image reached in the first pass; see section 9 | same rows, drawn in dots; a ticker scrolls what does not fit (memory) | this is the house style already | scrolling text is slow to read | — |
| radio scale with station names (`radio-dial-am-station-names.jpg`, `radio-dial-stationized.jpg`, `refs/objects/braun-t-1000-radio-000.jpg`, seen) | a fan of arcs with city names (london, berlin, paris, moscow, japan) and a pointer from the centre; a flat scale with call letters stacked in columns over the numbers 55 to 170, grouped "pacific northwest" and "california", one thin vertical needle, a green tuning eye; the braun has stacked band lines behind one needle | every item has a fixed place on a line. one needle selects. several bands share one needle. density of names shows where the stations are | scrubbing: the hand moves, the eye reads only what is under the needle | names at odd angles, small type | 40 to 100 names, but you read 3 or 4 near the needle |
| jukebox (`jukebox-tableside-selector.jpg`, `jukebox-wurlitzer-3500.jpg`, seen) | two columns of paper title strips, and under them keys a to k (no i) over 1 to 10. the plate reads "press one letter - button and one number - button for each selection". the wurlitzer has a wide lit panel of strips under a row of keys | every title has a code. browse by reading strips, select by two keys | two presses to any title, and regulars know their codes | you must look up the code the first times | about 20 strips |
| rolodex (`rolodex-rotary.jpg`, seen) | cards on a wheel, blue tabs b, c, d, top card typed "aaa road travel" with a number | spin fast to a tab, then flip card by card. the tab is the coarse step | coarse then fine with the same motion | one card at a time | 1 card, 3 tabs in view |
| card catalogue (`card-catalog-subject-drawers.jpg`, seen) | a wall of small drawers, each with a label of a range: "bay - bee", "bef - berf", "berg - berlin:s". one drawer pulled open with cards and tab dividers | the label is a range, not a letter, so drawers are equal in size | equal chunks: busy letters get more drawers | you must know the alphabet order inside the range | 12 drawers in the shot |
| rotary dial and letter keypad (`rotary-dial-letters-1940.jpg`, seen) | ten finger holes; "abc 2, def 3 … wxy 9, z operator 0"; centre card "lakewood 2697" with LA in capitals | letters share keys, so a name becomes a short number | ten targets instead of 26 | collisions between names | 10 keys |
| lift floor dial (`elevator-floor-indicator-vintage.jpg`, seen) | a brass dial with numbers and one hand; under it a strip "piso · principal · 2º · 3º · 4º · 5º" | one hand over a short fixed list tells where you are | position in a list at a glance | only for short lists | 7 |
| tv channel knob, typewriter tab scale | no images reached | a knob with detents, one click per channel (memory) | haptic count: you can go "three clicks" blind | linear only | not seen |
| braun et66 / t3 | in `refs/objects` | round keys in a tight grid, one coloured key; a scale read through a small window | the key grid is the model for a pad | none | 12 to 20 keys |

## 5. features power users expect (section d)

| feature | who does it well | how it looks there | note for this drawer |
|---|---|---|---|
| fuzzy search, best match opens on enter | kvaesitso, olauncher, kiss (memory) | field, list filters live | have it. keep auto-open |
| t9 search | key launcher (seen) | pad in the lower half, matched letters in the accent colour | fits round keys very well |
| app shortcuts and deep links in results | sesame (seen), pixel (memory) | "app: place" rows | android needs the default-launcher role for shortcuts (repo fact) |
| contacts with call and message on the row | lynx, sesame (seen) | two small keys at the right of the row | have it as a second tap; move the keys onto the row |
| calculator | kvaesitso (seen) | the sum small, the answer big, right aligned | have it. show the answer in dots |
| unit and currency conversion | kvaesitso (seen: `30 min` → 1800 seconds, 0,5 hour, 0,021 days) | one row per unit with a unit badge | cheap to add for time, length, weight. currency needs a network source |
| typed quick actions: alarm, timer, event, call, website | kvaesitso (page) | chips under the field: "start timer" | the timer and clock natives already exist here |
| settings shortcuts | lynx (seen: a "settings" band in results) | a kind in the results | open system panels (wifi, bluetooth) since they cannot be toggled |
| web search handoff | kvaesitso (seen: chips google, google play, youtube), windows phone ("search marketplace") | chips, or one last row | have it as the last row |
| recent, new, most used | before (seen: "recent" band), ios ("recently added" tile), ap15 (size) | a band or a tile with a fixed place | a fixed band is fine. do not reorder the main list |
| tags, folders, categories | kvaesitso tags (seen), smart launcher bar (seen), nothing and ios tiles (seen) | chips; a bar; tiles of 3 + 4 | manual tags are honest. auto categories draw complaints |
| hidden apps | nothing (seen: "hidden" tile), before, ratio (page) | a tile or a row at the end | have it |
| work profile | kvaesitso (seen: "personal / private" tabs) | two tabs over the grid | needed for anyone with a work phone |
| usage time or notification info per app | ap15 (page: "view which app have notifications directly in the apps list"), olauncher (seen: "1h 12m" by the clock), ratio (page) | a mark or number by the name | a dot for unread is in style. usage timers lean toward the detox tools this repo rejected |
| press-slide-release | pie launcher (page), niagara's slide (seen) | hold, slide, let go | only as a shortcut over visible taps |
| alphabet scrub with haptics | niagara (seen), windows phone grid (seen) | wave of letters; a grid of letter tiles | have a rail. dim empty letters, tick per letter |
| gestures to open the drawer | every launcher | swipe up | have it |
| notification filter | before (page: claims "open your phone 40% less") | a list of filtered notifications | different feature; leave |

## 6. productivity tools and command surfaces (section e)

what matters for each: the entry point, grouping and ranking, how actions on a result are shown, the empty query, and why it feels fast.

| tool | entry point | grouping and ranking | actions on a result | empty query | why it feels fast |
|---|---|---|---|---|---|
| raycast (`prod-raycast-root-search.png`, `prod-raycast-ios-favorites.png`, seen; manual pages) | one hotkey, one field: "search for apps and commands…" | seen: sections "suggestions" and "commands"; each row is icon, name, grey source name, and the kind at the far right ("command"). ranking (page): exact alias, alias prefix, fuzzy title score, subtitle and keywords, then frecency, "a blend of frequency and recency". "the more often, and the more recently, you pick a result for a given query, the higher it ranks" | bottom bar shows the main action ("open command ↵") and "actions ⌘k". the action panel "lets you discover and execute actions on any selected item" (page). first action runs on enter | favourites "at the top of root search when the search bar is empty", recent files, and today's calendar events (page). on the phone app (seen): a row of four big keys (ai, notes, quicklinks, snippets), then a "favorites" list | it learns per query, so two letters are enough the second time. aliases: "short, custom keywords" (page) |
| alfred | hotkey, one field (memory) | results numbered with a shortcut each; learns by use (memory) | a modifier shows actions (memory) | nothing shown until you type (memory) | keyword first, then the query (memory). only small icons reached from its site, discarded |
| macos spotlight | one shortcut (memory) | grouped by kind with headers; top hit first (memory) | preview at the side; sums and conversions answer in the row (memory) | recent searches in newer versions (memory) | top hit is preselected, enter opens it |
| vs code (`prod-vscode-command-palette.png`, `prod-vscode-prefix-modes.png`, seen) | one shortcut, a field at top centre | a flat list of "file: new file…", "file: open folder…": the group is a prefix in the name | the key binding sits at the right of each row; a gear on the selected row | typing `?` lists the modes (seen): `...` go to file, `:` line, `@` symbol, `#` symbol in workspace, `%` search text, `>` commands, plus words like `debug` | one field, a first character picks the kind. the shortcut on every row teaches itself |
| notion | `/` in a page; a shortcut for search (memory) | slash menu grouped by block kind with a thumbnail and one line of help (an illustration of it seen: "media: image, web bookmark, video, audio, code", not kept); search shows recent pages, then best matches (memory) | enter inserts; search rows show the page path (memory) | recent pages (memory) | the menu appears where you type, filters as you type, and each row says what it does |
| linear | one shortcut (memory) | commands change with what is selected; fuzzy (memory) | each row shows its own shortcut, so the palette is also the manual (memory) | suggested actions for the current thing (memory) | every action has a one or two key shortcut (memory). the docs page i opened had none of this |
| superhuman | one shortcut (memory) | flat, fuzzy (memory) | shortcut shown on the row (memory) | common commands (memory) | page returned 403 |
| arc command bar | one shortcut (memory) | open tabs first, then history, then web search (memory) | the row's action is named at the right (memory) | recent and pinned (memory) | one field for "go to" and "do" |
| obsidian quick switcher | one shortcut (memory) | recent files, fuzzy; no match offers to create the note (memory) | enter opens (memory) | recent notes (memory) | not found = make it. the page did not load its text |
| slack quick switcher | one shortcut (memory) | unread first, then recent people and channels (memory) | enter jumps (memory) | unreads and recents (memory) | ranking by unread is the point |
| things 3 (`prod-things-quick-find.png`, `prod-things-today-iphone.png`, seen; support page) | on the phone: "pull down in any list to start a search" (page). a blue round + at bottom right (seen) | quick find with "to" typed (seen): the list "today" first with a red 1 and grey 8, then projects with pie icons, a line, then to-dos with checkboxes, then "continue search". suggestions cover to-dos, projects, areas, tags, default lists and headings (page) | none on the row; it is a jump tool | not seen | pull down makes the whole screen the target. today view (seen): a grey calendar block on top, tasks, then "this evening" under a moon |
| todoist quick add | a + key (memory) | one line parsed as you type (page) | marks in the line: natural dates like "tomorrow at 4 pm", `#` project, `@` label, `p1 p2 p3` priority, `!` reminder, `+` person, `/` section (page) | not seen | no form |
| sunsama, amie | a daily planning step; tasks dragged onto the day (memory) | by day, then by time (memory) | — | today (memory) | not looked at today. a full-day timeline was already rejected for this home |

### what an app drawer can borrow from productivity tools

the phone has one thumb, no shortcuts, a keyboard that covers a large part of the screen, and about 6 rows of room. so:

1. **empty field = favourites and recents, not a blank.** raycast shows pinned items first, then recent things, then today's events. here: pinned apps, the last 3 opened, and anything running (a timer, music). this is the screen most opens will end on, so it must be the best one.
2. **learn per query.** if "ma" opened maps last time, "ma" opens maps. raycast's order (exact alias, prefix, fuzzy, then frequency and recency) is a ready recipe. it also makes auto-open safer.
3. **results grouped by kind, in a fixed order.** apps, people, do, web. lynx and things both do it. small grey kind word at the right of the band, like before launcher's "recent / folders / az".
4. **an action row on each result instead of a second screen.** raycast hides actions behind a shortcut; a phone cannot. put up to two round keys at the right of the row: a contact gets call and message, an app with shortcuts gets its top shortcut, a sum gets copy. hold the row for the full card (the hold card already exists here).
5. **typed commands with a visible grammar.** `timer 5`, `alarm 7:30`, `note buy milk`, `task call bank tomorrow`, `call maya`. kvaesitso does the first two by spotting the pattern, with no verb to learn. todoist shows that one line with a few marks beats a form. show the parse as you type: the verb in grey, the value in ink.
6. **a help row instead of a manual.** vs code's `?` lists every mode. here: with an empty field, one quiet row "type: 5+5 · timer 5 · note … · call …". it teaches the verbs and costs one line.
7. **not found = make it.** if nothing matches, the rows are "note: <text>", "task: <text>", "search the web". the field becomes quick capture without a mode.
8. **pinned, with addresses.** raycast aliases and jukebox codes are the same idea: a short handle you choose. let a user give an app a one or two letter handle that always wins.
9. **show the fast path on the row.** vs code prints the shortcut on every row. the phone version: print the t9 digits or the handle in small grey at the right of each app row, so the fast path is learned by using the slow one.
10. **keep results at the bottom.** every desktop palette puts the field on top because the eyes are there. on a phone the thumb is at the bottom: field just above the keyboard, best result just above the field. this drawer already does that.

where the drawer becomes the entry point for the planned tasks, notes and planning features:
- `note …` and `task …` typed in the field are the capture path. no new screen is needed to start.
- the empty-field screen can carry a "kept" band: last note, next task, running timer. tap opens the future notes or tasks page.
- search can cover notes and tasks as two more kinds after apps and people.
- a date or time in the line ("tomorrow", "7:30") is the hook for planning. kvaesitso's rule (pattern → offered action) is the low-risk way in.

## 7. saved images, first pass

all in `refs/research/drawer/` (42 files, 7.3 MB). each was opened and looked at.

| file | what is on it |
|---|---|
| niagara-wave-alphabet.png | letters c to y bent in a wave on the right, a round "m" bubble, rows maps, meet, messages. store art around a real screen |
| ap15-word-wall.png | 33 app names in grey on black, sizes from tiny to huge, no icons |
| kvaesitso-drawer-tags-profiles.png | search bar, 10 favourites, chips favorites/games/music, tabs personal/private, 5-column grid |
| kvaesitso-search-app-wikipedia-file.png | "telegram" typed: chips google/google play/youtube, app, wikipedia card, an apk file |
| kvaesitso-calculator.png | "400 * 12" and "= 4.800" in a card |
| kvaesitso-unit-converter-timer.png | "30 min": chip "start timer", then 1800 seconds, ms, hour, days, years |
| lynx-drawer-letter-sections.png | grid with letter headers g, k, m, n and a letter rail. store art with a phone frame |
| lynx-search-apps-contacts-settings.png | "a" typed: two apps, "contacts" with call and message keys, "settings". store art with a phone frame |
| before-apps-recent-folders-az.png | text list with bands recent / folders / az, folder "travel" open |
| ratio-drawer-tiles-by-letter.png | grey tiles with line icons under letters c and d; a second phone with calendar, music, photos widgets. store art |
| olauncher-text-list-keyboard-up.png | 7 names (aard to clock) on a photo, keyboard up |
| smart-launcher-category-bar.png | "utilities" with 11 icons, bar of 6 category icons at the foot |
| yantra-terminal-launch.png | prompt, `launch discord`, "found com.discord", two triangles as keys |
| key-launcher-t9-search.jpg | clock 15:33, results photos and a contact, "7468", number pad with letters |
| pie-launcher-radial.png | 7 round icons in an arc on blue, bigger toward one side |
| sesame-search-deep-links.png | "sp" typed: spotify and a row list "spotify: damn. by kendrick lamar" and more |
| windows-phone-app-list-letter-headers.png | white names, teal icon squares, outlined letter squares a, c, e, g |
| windows-phone-jump-grid.png | 4 by 7 letter tiles, orange where apps exist, dark where none. small image (212 px) |
| windows-phone-app-search.png | "cal" typed: calculator, calendar with the match in teal, "search marketplace" |
| nothing-os3-smart-drawer-categories.png | search, 4 icons, tiles social, games, entertainment, utilities, lifestyle, travel |
| nothing-os3-category-open.png | "social" as a heading, 19 round icons in 4 columns |
| ios-app-library.png | "app library" field, tiles suggestions, recently added, utilities, creativity, social, entertainment |
| light-phone-2-text-menu.jpg | grey device in a hand: phone, alarm, calculator, calendar, hotspot |
| webos-launcher.png | "applications" header with an arrow, 3-column icons on grey |
| webos-card-stack.jpg | a phone photo: a "just type" field in french over a stack of dark cards |
| ipod-4g-mono-menu.jpg | ipod in a dock: music, extras, settings, shuffle songs, backlight |
| splitflap-frankfurt-closeup.jpg | flap rows: karlsruhe 13, dortmund 6, münchen 9, koblenz 24 and more |
| splitflap-gare-du-nord-board.jpg | big hall board, three columns, red led clock 14:26, crowd below |
| radio-dial-am-station-names.jpg | bakelite fan dial, city names on arcs, pointer from the centre |
| radio-dial-stationized.jpg | lit scale, call letters in columns over 55 to 170, needle, green eye, short wave band below |
| jukebox-tableside-selector.jpg | chrome table box, two columns of title strips, keys a to k and 1 to 10 |
| jukebox-wurlitzer-3500.jpg | floor jukebox, lit strip panel, key row, "zodiac" |
| rolodex-rotary.jpg | card wheel, blue tabs, typed top card |
| rotary-dial-letters-1940.jpg | dial with letter groups per digit, "lakewood 2697" in the centre |
| card-catalog-subject-drawers.jpg | wooden drawers with range labels, one open |
| elevator-floor-indicator-vintage.jpg | brass dial with one hand, floor names on a strip below |
| prod-raycast-root-search.png | dark panel, "suggestions" and "commands" rows, bottom bar "open command" and "actions" |
| prod-raycast-ios-favorites.png | phone: search field, four big keys, "favorites" list of five |
| prod-vscode-command-palette.png | `>` typed, "file: …" rows with key bindings at the right |
| prod-vscode-prefix-modes.png | `?` typed, the list of prefixes and what each does |
| prod-things-quick-find.png | "to" typed: today, six projects, three to-dos, "continue search" |
| prod-things-today-iphone.png | today list with a calendar block, tasks, "this evening", blue + |

looked at and thrown away: niagara's other store art, lawnchair (plain grid), store art for smart launcher and minimalist phone, a t9 pad photographed at an angle, playdate photos (a game on screen, not the launcher), rabbit r1 (clock only), sailfish (cover page, not the app grid), an op-1 layout diagram, a notion slash-menu illustration, alfred icons, a things collage, ipod 1g (blank screen), a second rolodex, a second card catalogue, a second rotary dial, a windows phone start screen.

## 8. eight concepts for a dot-matrix, device-like drawer

rules kept from this repo: everything reachable by tapping something visible; gestures are shortcuts; two tones and one orange mark for "now"; dots for big short things, normal type for names; small icon tile stays next to each name because people remember icons. concepts 2, 3, 5 and 8 use the productivity ideas.

### 1. the scale
- **from:** radio scale and needle, niagara's slide.
- **layout:** a horizontal dot scale across the lower third, a to z. above it, 5 to 6 app rows for the letter under the needle. the letter itself big in dots at the top left. a thin orange needle on the scale.
- **what the dots show:** each letter is a column of dots, one dot per app with that letter, so the scale is a small bar chart of the phone. empty letters are gaps.
- **gestures:** drag along the scale, one haptic tick per letter, rows change live. tap a letter column to jump. tap a row to open. shortcut: keep sliding up from the scale onto a row and release.
- **under 2 seconds:** thumb lands on the scale near "m", slides a few millimetres, taps "maps". two moves.
- **risk:** 26 columns on a 360dp screen are about 12dp each, a small target. busy letters (s, c) overflow 6 rows and need a scroll inside the band.

### 2. the board
- **from:** split-flap and led departure boards, slack's unread-first, raycast's empty state.
- **layout:** rows with fixed columns: a small icon tile, the name, and one short status at the right. top section "now" (4 rows), a hairline, then all apps a to z in the same rows.
- **what the dots show:** the status column is in dots: an unread count, "new" for an app installed this week, a running timer's time left, a play mark for the app that is playing. the orange mark sits on one row only: the one with something live.
- **gestures:** tap a row to open. tap the status to act on it (open the unread chat, stop the timer). a letter rail stays at the right. rows change with a short dot wipe, never blocking a tap.
- **under 2 seconds:** swipe up, the app with an unread message is row one, tap.
- **later:** "now" rows can be the next task or a note due today. this is the natural slot for the planned tasks feature.
- **risk:** the "now" rows reorder, which is the thing section 2 warns about. keep them to 4 and keep the a to z part fixed. unread counts need notification access.

### 3. the pad
- **from:** key launcher's t9, rotary dial letters, braun et66 keys, casio databank.
- **layout:** a 3 by 4 grid of round keys in the lower half (1 to 9 with letter groups, 0, back, a mode key). above it a dot display two lines high for the typed digits and the top match. between them 3 result rows.
- **what the dots show:** the digits as typed, and the best match's name spelled in dots with the matched letters in ink and the rest in grey.
- **gestures:** tap keys. the best match opens on the one orange key or after a pause when one is left. hold a digit key for the app pinned to it (9 slots). with the mode key down, the same pad is a calculator, and digits then the timer key start a timer.
- **under 2 seconds:** "6-2" → maps, tap go. keys are large, no aiming.
- **risk:** letter-to-digit mapping is unfamiliar to many people now. needs the letters printed clearly and a normal keyboard one tap away. names in other scripts fail.

### 4. the wall
- **from:** ap15, light phone.
- **layout:** every app name on one screen, no scroll, three sizes only: large (top 6 by use), medium (next 12), small (rest). a to z order, fixed. names wrap like text.
- **what the dots show:** the large names are in dots; medium and small in the normal face, so the dot type is only used where it is readable. a dot before a name marks unread.
- **gestures:** tap a name. tap a letter key on a slim row at the foot to dim everything but that letter. hold a name for the hold card.
- **under 2 seconds:** the six big names are thumb-sized. no travel, no scroll.
- **risk:** no icons, so it hits the "people remember the icon" complaint. breaks past about 60 apps: needs a rule (hide never-used, or allow scroll) and that rule is the whole design.

### 5. the line
- **from:** raycast, kvaesitso quick actions, todoist quick add, vs code `?`, "not found = create".
- **layout:** the field sits just above the keyboard. above it, results in bands by kind with a grey kind word at the right: apps, people, do, web. every row has up to two round keys at its right end. with an empty field: pinned, recent, running, and one grey help row "5+5 · timer 5 · note … · call …".
- **what the dots show:** answers. a sum's result, a timer's value, a converted unit appear big in dots in the top band, like a calculator display. the parsed verb is grey, the value is ink.
- **gestures:** type. enter or tap runs the first row. tap a round key for the second action (message instead of call, copy instead of open). hold a row for the card. if nothing matches: "note: text", "task: text", "search the web".
- **under 2 seconds:** "ma" + enter opens maps because it learned it. "timer 5" + enter starts a timer without opening the clock.
- **later:** this is the capture path for notes and tasks, and the search over them.
- **risk:** it is a keyboard-first design on a device where typing is the slow part. needs the learned ranking to be right or auto-open misfires. the verbs must work in the user's language.

### 6. the drawers
- **from:** card catalogue ranges, rolodex tabs, windows phone jump grid.
- **layout:** 8 to 10 wide labelled drawers filling the screen, each a range of equal size: "a - cam", "cap - dr", "e - gm". tap a drawer and it opens in place into 6 to 8 rows; the others shrink to thin labelled lines.
- **what the dots show:** on each closed drawer, a row of dots, one per app, with an orange dot if one has something unread. the range letters in dots.
- **gestures:** tap to open, tap a row to launch, tap another thin label to switch. swipe sideways on an open drawer to go to the next range.
- **under 2 seconds:** two taps, both on large targets, and the drawers do not move unless apps are installed.
- **risk:** range labels need reading and a sense of alphabet order. ranges shift when an app is installed, which breaks learned places a little. two taps always, even for the most used app, so it needs the pinned row too.

### 7. the strips
- **from:** jukebox title strips and letter + number keys, synth banks.
- **layout:** two columns of strips, 5 rows, so 10 apps per page, each strip: icon tile, name, and a code at the left like "b4". a row of bank keys a to f at the foot, each a round key. pages are fixed: the user files apps into banks or accepts the default a to z fill.
- **what the dots show:** the code on each strip and the current bank letter, in dots. a small page counter "2 / 6".
- **gestures:** tap a bank key, tap a strip. shortcut: hold a bank key and slide up to a strip, release.
- **under 2 seconds:** "b" then the fourth strip. the same two spots every day, so it becomes blind.
- **risk:** it is a paged grid with text, close to the generic thing. worth it only if banks mean something (work, money, travel) and the user sets them, which is filing work most people will not do.

### 8. the tray
- **from:** things today, raycast favourites, before launcher's bands, kvaesitso tags.
- **layout:** the drawer opens on a tray, not the list: three short bands. "pinned" (one row of 4 round keys), "running" (the timer, the music, as lines with one control each), "kept" (the last note or task captured, 2 lines). under the tray, a wide "+" key and the search pill. the full a to z list is one swipe further up or one tap on "all".
- **what the dots show:** "running" values (time left, track position) in dots. a dot counter beside "kept". one orange mark on whatever is live.
- **gestures:** tap a pinned key to open. tap "+" to write a note or a task in the same field. tap a running line's control to stop or pause. pull down on the tray to search, as things does.
- **under 2 seconds:** swipe up, tap one of four keys. for anything else the pill is under the thumb.
- **later:** this is the front door for tasks, notes and planning. "kept" grows into a today band.
- **risk:** it overlaps the home screen: pinned apps and live things are already there. needs a clear reason to be a second place. the list is one step further away than today.

what i would test first, as one opinion: the board (2) for the list itself with the scale (1) replacing the letter rail, and the line (5) for the field. they stack without fighting, and they keep what the drawer already does.

## 9. visual pass: look and feel (section f)

a second pass for looks, not features. 38 images kept in `refs/research/drawer/visual/` (2.3 MB). all 38 come from one site, layers.to, because it was the only design-image site that answered a plain request with real results. about 500 result titles read over 23 search terms, 106 images downloaded and looked at on contact sheets, 38 kept. every kept image is a designer's concept or illustration, not a shipped product: treat them as looks, not as proof that something works.

sites tried:
- **layers.to**: open. used.
- **designspiration**: open, but only 236 px thumbnails in the page. not used.
- **awwwards**: open, but it lists websites, not interface details. not used.
- **pinterest**: page loads, no pins without signing in. blocked.
- **dribbble**: empty reply to an automated request. blocked.
- **behance**: 403. blocked.
- **are.na**: 403, with a note asking scripts to identify themselves with a contact address. i did not send one. blocked.
- **savee**: page loads with no results in it. blocked.
- **mobbin**: 404 on search without an account. blocked.
- design blogs: not reached in this pass.

the five mock concepts the images are matched to: **board** (departure board), **scale** (alphabet tuning scale with a needle), **readout** (one big dot display that reads out the app under the finger), **pad** (number keypad with letters), **presets** (six keys that change with the time of day).

### the images

each line: what is good in it, then what to take for an app list whose rows can hold a small live widget (music, next event, timer, weather). the last column says which mock it helps. the name after the file is the designer's handle on layers.to.

| file | what is good | what to take for rows with live widgets | helps |
|---|---|---|---|
| arrivals-widget-rows.jpg (disarto) | a dark card "14 st" with four rows: a round line badge, the destination, a small grey second line, and minutes at the right in green; one row says "8m" and "1m delay" in orange | this is the row. left badge = icon tile, name, one grey sub-line, right column = the live number. only the row with a problem gets the accent | board |
| departure-card-mono.jpg (cjpux) | "man → her" in big mono capitals, times under them, a yellow tag "t2 · gate 204", small grey facts, then a second band with a thumbnail and "15:00" at the right | two type sizes do all the work. a big-row variant for the one live thing (now playing) and small rows for the rest | board |
| flight-cards-set.jpg (hypeople) | six small cards in one family: four tiny clocks, "b18 gate open, gate departure in 26min", "53min" with a progress bar, a ticket, and a dot-matrix panel | one family of small cards, each with one big value and one grey line. the "53min + bar" card is a timer row; "b18" is a next-event row | board, presets |
| dot-matrix-three-lines.jpg (hypeople) | a dot panel, three lines: "13:30" dark, "london" orange, "bk165" half orange half dark. unlit dots are still visible as pale dots | the unlit grid is what makes it read as a display. accent on one line only. three lines of 6 characters is the right amount of dot text | board, readout |
| flip-tiles-with-events.jpg (jeffinsam) | flip tiles "12", "25", "05" (the last in orange) and "january", with two event lines under it | flap tiles for short values, normal type for the event lines. the event lines are the widget inside the block | board, presets |
| led-grid-widgets.jpg (sereisoglu) | a phone with three widgets, each a grid of small led cells: green, red, blue, with figures at the side | a chart made of the same dot grid as the text. a row's right column can be an 8 by 3 dot chart (use this week) with no new graphic language | board |
| dot-matrix-batteries.jpg (kirill) | black tiles with dot-matrix bars and small dot numerals "10", "20", one bar red, one amber | level as a column of dots, colour only when low. fits a battery or timer cell in a row | board, readout |
| dot-count-groups.jpg (bedantarick) | "12 out of range / 71 in range" and three clusters of dots: white-to-yellow, orange, orange | a count shown as that many dots. unread = n dots, no number needed up to about 9 | board, scale |
| dot-level-blobs.jpg (nborschov) | four dark tiles, each a blob of lit dots growing from small green to full red: low, moderate, high, very high | size of a dot cluster as a level. good for a weather or volume cell that needs no digits | readout |
| focus-dot-columns.jpg (hypergrid) | "today's focus 2:44" with a small column chart made of dots; a second version with "+14.7% from yesterday" | one big time and a dot chart under it in a square cell. a timer or screen-time cell | readout, presets |
| number-badge-shapes.jpg (praveenjuge) | digits 0 to 9 in six rows, each row inside a different outline: none, circle, square, octagon, hexagon, diamond | the outline shape can carry the kind: circle = app, square = person, diamond = action. useful once results mix kinds | pad, board |
| index-big-type.jpg (zhenyary) | names in huge tight capitals, one in brackets with a small photo beside it, tiny index numbers at the sides | the selected item is marked by brackets and a small picture, not by a fill. an ink-only way to show "this one" | readout |
| fm-scale-needle-dark.jpg (seyi) | "95.8 fm", a station name with a yellow dot, then a scale of numbers 90 to 106 with fine ticks and one red needle; the scale band is lit warmer than the rest | value on top, name under it, scale at the foot. the lit band behind the scale says "this is the part you touch" | scale |
| radio-widget-neighbours.jpg (sachin) | "92.7 · 93.5 · 94.8": the tuned value big, its neighbours small and grey either side, ticks under them, one bright centre tick, an fm/am key and a play key | show the letters either side of the needle, smaller. you see where a small move will land | scale |
| radio-app-scale-list.jpg (raexdesign) | a phone: search on top, "93.1 radio one fm" with arrows left and right, a band of ticks of uneven height with a red knob on a rail, then a "now playing" row with art and a pause key, then "recent stations" as four tiles | the whole stack is the drawer: field, scale, one live row, then recents. uneven tick height can be the number of apps per letter. arrows give a tap path next to the drag | scale, presets |
| timer-arc-scale.jpg (doobrovin) | "7:59", an arc of ticks with the elapsed part filled blue, a pointer, one round pause key | a scale that also fills. a timer row can be a thin tick arc or line that fills, with one key | scale, readout |
| timer-dial-big-type.jpg (farguk) | "0 min" in tall condensed type, "setup time" tiny under it, a round dial of numbers with one red needle | big condensed value plus a tiny label reads from arm's length. a round variant of the scale if the edge strip is too thin | scale, readout |
| dials-four.jpg (seyi) | four dark dials: "23 mbps" in a tick ring, a clock, a rotary phone dial with an orange stop, "98 km/h" with an orange arc | a ring of ticks around one number. the rotary dial with an orange finger stop is a ready picture for a round letter selector | scale, pad |
| wheel-with-icons.jpg (sashareushkin) | a light device face: a round grille on top, a ring below with four small icons on it (flame, rain, cup, plane) and one small key | four choices on a ring around a centre key, icons only, no labels. the layout for preset keys if six in a row is too tight | presets |
| pocket-radio-three-keys.jpg (priyambudi) | a white pocket radio: a strip with "98.8", a track name, a small level graph and a clock, then three round keys, then a dot grille | a one-line status strip over three keys. a row's widget can be this strip: value, name, tiny graph, time | readout, presets |
| pager-two-line-lcd.jpg (kiaan) | a pager: a green lcd with a status line ("3:52 pm", icons) and two lines of segment text "new pr 4 review", two arrow keys at the side, three keys below with one lit | a two-line readout with its own status line and up/down keys. the readout mock should have a small top line (time, battery, count) so the big line can change freely | readout |
| car-stereo-ticker.jpg (metehan) | a car stereo: a knob with a tick ring, an amber display with a track name running off the edge, a clock, small level bars | long names scroll in a fixed window. one display that shows the name, the time and a level at once | readout |
| lcd-music-widgets.jpg (mannyuwak) | four small players with flat colour lcds (green, blue, red, yellow), each with a time "04:16", a line of text and two keys | one widget shape in four colours. the colour is the whole identity. for this project that is one accent only, but it shows a row cell can be a tiny lcd with its own back colour | readout, board |
| recorder-display-three-keys.jpg (yashachaarya) | a white recorder: a red tick strip, a dark window with a waveform and a red playhead, three square keys (play, pause in red, stop) | a live waveform in a dark window with a red line for "now". the music row can be this at 1/3 height: window left, keys right | readout, board |
| dot-display-over-sliders.jpg (kshr8) | a dark panel: a square dot grid showing "2024" in dot digits, and under it two long sliders with round knobs | display on top, controls under it, same width. the readout mock is this split | readout |
| calculator-history-lines.jpg (hugodz) | a light calculator: small grey past lines stacked above ("324 x 3 =", "99 + 1 = 100"), the result "972" big, one thick rule, then plain keys with a single black "=" | past lines small above the big current line. the pad's display can keep the last two things typed or opened | pad, readout |
| outline-keypad-labelled.jpg (nickcollins.co) | a dark keypad drawn only in thin white outline; each operator key has its word under the sign ("divide", "multiply", "subtract", "add", "equals"); a yellow dot and a yellow side tab are the only colour | thin-line keys with a tiny word under each. this is how letter groups (abc, def) should sit under digits. one colour mark in the corner | pad |
| numpad-knob-orange-key.jpg (aalayrasool) | a grey numpad: a knob and a vertical slider on the left, a grid of pale keys with small legends, one tall orange enter key, two tiny leds | one accent key, and it is the go key. a slider beside the pad can be the letter scale, so pad and scale live together | pad, scale |
| macro-pad-display-keys.jpg (nicolvsmvrx) | a small device: a dark display "p-01 · 100%", "15:00", "next pause", two knobs beside it, then a 3 by 4 grid of round keys, a red led at the corner | the pad mock almost one to one: 3 by 4 round keys under a display with a small top line, a big value and one grey line. "p-01" is a preset number | pad, presets |
| ko2-key-grid.jpg (5even) | a grey key grid: dark keys with a number and a small second legend each, pale function keys, two orange keys ("record", one more), a fader, two knobs | two legends per key (digit and function) without clutter, by size and colour. dark keys for digits, pale for functions | pad |
| led-handset-keypad.jpg (reijo) | a black textured handset: a red led dot display "11:54 pm", one red key, a number pad of black keys | red led dots on black with keys right under. a darker mood for the pad than the white machines | pad, readout |
| field-with-key-tiles.jpg (sst) | a dark card: back, forward and reload on top, an address line, then six square keys in two rows, each with one app mark, one key lit | a field with six keys under it. this is the presets mock in one picture: 2 rows of 3, the current one lit | presets |
| palette-with-widget-row.jpg (777vesz) | a search panel with three small widgets across the top (weather with a five-hour strip, three stocks with sparklines, "up next" with two rows and play keys), then the field, then "favorites · 3 items" and "suggestions" rows | widgets sit above the field, one row, same height, and the list starts under. the answer to "widgets in the app list": a band of three small cells, then rows | board, presets |
| command-menu-inline-widget.jpg (figrdesign) | stacked panels: a query "new york time to sydney" answered by two time cards with a scale and a knob each, then "suggested apps" rows with a grey description line and a shortcut at the right; another panel lists "recent files" | a typed question gets a small instrument as the first result, and the normal rows follow. the answer card uses the same tick scale as the rest | readout, scale |
| spotlight-row-actions.jpg (kedavra) | a glass search panel: the query with a grey completion, three rows, the picked row shows "copy link →" and a key at its right, a section "channels", a last row "create new channel" | the picked row shows its action in words at the right. last row creates the thing you typed | board, readout |
| terminal-widget-actions.jpg (saribgraphy) | a dark card: a title with a round menu key, a green mono log with times in brackets, two keys "run diagnostics" and "clear terminal", a label "new command" and a field | log on top, two action keys, field at the foot. a small "recent" log of what was opened, with times, in mono | readout |
| row-with-live-call-keys.jpg (4eug) | a row in light and dark: a name, "call in progress - 3:45", two round keys at the right (mute, a red end key), and a strip of seven small line icons under it | name, live status with a running time, two round keys. the exact shape of a row that has something live in it. the icon strip is a second line that only an active row shows | board |
| clock-dots-upcoming.jpg (thierrz) | a dark clock face with two hands (one red) and a few tiny coloured dots at the rim marking upcoming trains | events as dots on the rim of a dial. a next-event cell with no text | presets, scale |

### visual directions

five directions show up across the images. each is a way the whole app list could look and behave.

**1. board.** evidence: `arrivals-widget-rows.jpg`, `departure-card-mono.jpg`, `dot-matrix-three-lines.jpg`, `row-with-live-call-keys.jpg`, `flip-tiles-with-events.jpg`. the list is a timetable. every row has the same three columns: a small tile at the left, the name with one optional grey line under it, and a narrow right column for one live value (minutes, a count, a time). most rows have an empty right column, and that is correct: the eye goes to the few that do not. the row with something live grows a second line with one or two round keys (pause, end). type is two sizes only. dot type is kept for the right column and for one header line, never for the names. the accent marks one row.

**2. scale.** evidence: `fm-scale-needle-dark.jpg`, `radio-widget-neighbours.jpg`, `radio-app-scale-list.jpg`, `timer-arc-scale.jpg`, `dials-four.jpg`. the list is a tuned band. a strip of ticks with one needle sits where the thumb is, the current letter is big above it with its neighbours small either side, and the rows for that letter show in the space above. tick height can mean how many apps a letter has. the same strip, filled, is a timer; the same strip with dots on it is a day. so one drawn part covers the letter jump, the timer cell and the next-event cell, and the home's day widget already uses it.

**3. console.** evidence: `macro-pad-display-keys.jpg`, `numpad-knob-orange-key.jpg`, `outline-keypad-labelled.jpg`, `ko2-key-grid.jpg`, `calculator-history-lines.jpg`. the list is a machine face: a display in the top third, a grid of round keys under it, one orange key. keys carry two legends (a digit and its letters, or a digit and a function). the display has a thin status line, one big line and one grey line, and keeps the last two entries small above. this is the home of the pad mock and of the preset keys: a top row of six small keys labelled p1 to p6 reads as part of the same machine.

**4. readout.** evidence: `pager-two-line-lcd.jpg`, `car-stereo-ticker.jpg`, `dot-display-over-sliders.jpg`, `pocket-radio-three-keys.jpg`, `recorder-display-three-keys.jpg`. one display does the talking and the rest of the screen is quiet. whatever is under the finger is spelled out big in dots, long names scroll, and the lines under the big one change with the thing: an app shows its shortcuts, music shows a waveform and three keys, a timer shows the time left. the list below can be small and plain because the display is where you read. the risk is that the eye and the thumb are far apart, so the display should sit just above the thumb zone, not at the top edge.

**5. palette.** evidence: `palette-with-widget-row.jpg`, `command-menu-inline-widget.jpg`, `spotlight-row-actions.jpg`, `field-with-key-tiles.jpg`, `terminal-widget-actions.jpg`. the list is a field with things around it. a band of two or three small widget cells on top (weather, next event, music), then the field, then rows grouped by kind with a grey kind word at the right. a typed question gets an instrument as its first result. the picked row shows its action in words. with nothing typed, six key tiles show under the field: these are the presets.

how they combine: board is a row style, scale is a navigation part, console and readout are layouts, palette is the field's behaviour. board rows + the scale strip + palette behaviour can live on one screen. console and readout each want the whole screen and do not mix with each other.

### which images help which of the five mocks

- **board:** arrivals-widget-rows, departure-card-mono, flight-cards-set, dot-matrix-three-lines, flip-tiles-with-events, led-grid-widgets, dot-count-groups, row-with-live-call-keys, palette-with-widget-row, spotlight-row-actions. first-pass: splitflap-frankfurt-closeup, splitflap-gare-du-nord-board, before-apps-recent-folders-az.
- **scale:** fm-scale-needle-dark, radio-widget-neighbours, radio-app-scale-list, timer-arc-scale, timer-dial-big-type, dials-four, numpad-knob-orange-key (the slider), clock-dots-upcoming. first-pass: radio-dial-stationized, radio-dial-am-station-names, niagara-wave-alphabet, windows-phone-jump-grid, `refs/objects/braun-t-1000-radio-000.jpg`.
- **readout:** pager-two-line-lcd, car-stereo-ticker, dot-display-over-sliders, pocket-radio-three-keys, recorder-display-three-keys, dot-matrix-three-lines, index-big-type, calculator-history-lines, command-menu-inline-widget, terminal-widget-actions. first-pass: ipod-4g-mono-menu, kvaesitso-calculator, kvaesitso-unit-converter-timer, pie-launcher-radial (for the press-slide-release part).
- **pad:** macro-pad-display-keys, outline-keypad-labelled, numpad-knob-orange-key, ko2-key-grid, led-handset-keypad, calculator-history-lines, number-badge-shapes. first-pass: key-launcher-t9-search, rotary-dial-letters-1940, jukebox-tableside-selector.
- **presets:** field-with-key-tiles, wheel-with-icons, macro-pad-display-keys (the "p-01" line), radio-app-scale-list (recent stations tiles), flight-cards-set, palette-with-widget-row, focus-dot-columns, clock-dots-upcoming. first-pass: prod-raycast-ios-favorites, nothing-os3-smart-drawer-categories (the row of 4), jukebox-wurlitzer-3500.

two cautions for the presets mock, from the first pass: a set of apps that changes with the time of day is a list that moves, which is what windows phone's team rejected and what people dislike about predicted rows. six fixed key positions with changing content is the mild form; show which preset is on (p1 to p6 lit) and let a tap on a key hold it.

### how live widgets can sit in the list (from the images)

1. **a right column.** one short live value at the end of a normal row (arrivals-widget-rows). cheapest, works for unread counts, time left, temperature.
2. **a row that grows.** the live app's row gets a second line with a status and one or two round keys (row-with-live-call-keys, recorder-display-three-keys). only one or two rows are ever in this state.
3. **a band on top.** two or three small cells above the field, same height, then the list (palette-with-widget-row). keeps widgets out of the a to z order.
4. **an answer as the first result.** type "timer", "weather", "sydney time" and the first row is the instrument itself (command-menu-inline-widget, kvaesitso in the first pass).
5. **the big display.** nothing in the rows; the readout shows the live thing for whatever is under the finger (pager-two-line-lcd, car-stereo-ticker).

1 and 2 fit the board. 3 and 4 fit the palette. 5 is the readout. this repo's rule "breathing space is a requirement" argues for 1 and 2 first: most rows stay plain.

## 10. sources

pages opened or quoted:
- windows phone app list, quick jump, "at least 45 apps", ordering by use rejected: https://blogs.windows.com/windowsexperience/2011/07/08/navigation-improvements-coming-in-mango/
- "at most 10 apps at once": https://nitishkumar.net/2012/01/20/laymans-take-on-nokia-lumia-800-take-a-look-over-it-without-shadows-of-anything/7/ (read as a search highlight)
- windows phone 8 app screen: https://gavinsgadgets.com/2013/08/28/windows-phone-8-app-screen/
- nothing os 3 hands-on (screenshots): https://9to5google.com/2024/10/09/nothing-os-3-0-android-15-beta-hands-on/
- nothing smart drawer opinion: https://www.androidauthority.com/nothing-os-ai-app-drawer-3535681/
- key launcher t9 review (screenshots): https://www.androidauthority.com/key-launcher-android-launcher-3658970/
- store listings (text and screenshots): play.google.com/store/apps/details?id= `bitpit.launcher`, `com.aurhe.ap15`, `com.beforesoft.launcher`, `com.bllocosn`, `org.n277.lynxlauncher`, `app.olauncher`, `ginlemon.flowerfree`, `com.coderGtm.yantra`, `de.markusfisch.android.pielauncher`, `ninja.sesame.app.edge`
- kvaesitso docs and screenshots: local copy in `refs/launchers/Kvaesitso/docs` (filters, quick actions, unit converter, calculator)
- raycast: https://manual.raycast.com/search-bar and https://manual.raycast.com/action-panel
- things gestures: https://culturedcode.com/things/support/articles/2803582/ and images from https://culturedcode.com/things/features/
- todoist quick add: https://www.todoist.com/help/articles/use-task-quick-add-in-todoist-va4Lhpzz
- vs code: https://code.visualstudio.com/docs/getstarted/userinterface
- ios app library image: https://support.apple.com/en-us/108324
- playdate launcher quotes came through a search summary of https://podcast.play.date/episodes/s01e25/transcript and itch.io posts; i did not open them myself
- physical objects, ipod, webos, light phone: wikimedia commons files reached through the wikipedia pages split-flap display, jukebox, rolodex, rotary dial, library catalog, ipod classic, webos, light phone, and commons search

could not reach in the first pass:
- reddit: skipped on purpose.
- one search tool hit its free limit after the first query. the commons search api throttled, so many object searches came back empty (flip-dot boards, tv channel knobs, typewriter scales, telephone keypads, zune, casio databank menus).
- no real screenshot of: playdate launcher, apple watch honeycomb, blackberry 10 search, sailfish app grid, punkt, palm phone, rabbit r1 cards, op-1 / op-z / tx-6 / ep-133 screens, analogue pocket, game boy, synth patch browsers, smart launcher's search, pixel's predicted row.
- productivity tools with no image and no page today: notion search and sidebar, linear, superhuman (403), arc, obsidian, slack, spotlight, alfred's window, sunsama, amie. their rows in section 6 are from memory.

visual pass:
- all 38 images in `visual/` are from search pages of https://layers.to (terms: dot matrix, led matrix, split flap, retro futurism, braun, dieter rams, teenage engineering, nothing os, launcher, app drawer, radio tuner, dial, calculator, pager, e-ink, watch face, synthesizer, terminal, command palette, widget, skeuomorphic, cassette, monochrome). the designer's handle is in the table in section 9.
- blocked or empty: pinterest (sign-in), dribbble (empty reply), behance (403), are.na (403), savee (no results in page), mobbin (account needed). open but not used: designspiration (thumbnails only), awwwards (websites). design blogs were not reached.
- "e-ink", "app drawer", "launcher" and "nothing os" returned almost nothing useful on layers.to: mostly landing pages and icons.
