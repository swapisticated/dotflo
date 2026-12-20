# research notes (2026-12-13)

raw working notes: other launchers, android limits, marketing. numbers are from public store pages and public posts on the stated date; revenue figures are estimates unless marked as a quote.

what good minimalist launchers ship, and what nothing os does. source: web search of play listings, readmes, reviews. thin spots: mlauncher/unlauncher details, nothing os 5 launcher specifics.

## what minimalist launchers ship

| group | feature | who has it |
|---|---|---|
| launch | a few favourite apps on home | olauncher, mlauncher, niagara |
| launch | full app list + type to filter | all of them |
| launch | auto-open when one match is left | olauncher |
| launch | results ranked by how much you use them | kiss, mlauncher |
| launch | letter strip to jump through the list | niagara |
| launch | swipe left/right opens a chosen app, double tap locks, swipe down = notifications | olauncher, mlauncher, lawnchair |
| search | contacts, calculator, unit + currency, files, calendar, web, wikipedia in one bar | kvaesitso (most), kiss, lawnchair |
| organise | hide apps | almost all |
| organise | rename apps | some; asked for often |
| organise | tags instead of folders | kvaesitso |
| organise | pop-up folders | niagara (full version paid) |
| organise | work profile / dual apps | olauncher |
| glance | clock, date, weather, next event, battery | most |
| glance | read and reply to notifications on home | niagara |
| glance | media controls on home | niagara, kvaesitso |
| glance | other apps' widgets | niagara (1 free, stack of 4 paid), kvaesitso (own panel). most-asked missing thing in olauncher |
| wellbeing | notification filter (only chosen apps get through) | before launcher, minimalist phone |
| wellbeing | app timers / blocks, usage shown on the app | minimalist phone, ratio, niagara (paid) |
| wellbeing | grayscale per app | ratio |
| look | light/dark, fonts, icon packs, icon shape | most |
| look | daily wallpaper | olauncher |
| plumbing | backup/restore, no internet permission, settings behind fingerprint | kiss, mlauncher, lawnchair (import) |

## nothing os

- monochrome icon pack, home only or home + drawer
- own widget family in dot-matrix: clocks, weather, quick look, photos, compass, pedometer, screen time, media player; widgets that act as controls
- oversized icons and folders ("max")
- hidden apps screen, app locker
- smart drawer: apps auto-sorted into categories, pin apps to top
- os 5: colours from your wallpaper, dot-matrix used sparingly, two lock clocks (minimal, and a dense terminal-like one)
- their own lesson: features that take long to set up go unused

## can android do it? (2026-12-13)

| feature | android api | needs from the user | status |
|---|---|---|---|
| hold an app → its shortcuts | `LauncherApps.getShortcuts` | being the default launcher | api confirmed in docs. "default launcher only" is from memory + iris launcher's readme, not re-verified |
| hold an app → app info, uninstall | plain intents | nothing | standard |
| settings (pick apps, light/dark, accent) | none, local state | nothing | hold empty home = settings is the launcher3/lawnchair convention |
| read notifications on home | `NotificationListenerService` | "notification access" in system settings, one time | confirmed |
| reply from home | fire the notification action's PendingIntent with RemoteInput | same access | standard android mechanism; that niagara does it this exact way is unverified |
| now playing + controls | `MediaSessionManager.getActiveSessions` | same notification access | confirmed in docs |
| play store | notification access is restricted, must be core to the app, reviewed | | confirmed in general; launcher-specific wording not found |
| otp / sensitive notifications hidden from listeners on android 15+ | | | from memory, unverified |

so: message face, music face and reply all hang on ONE permission. time, weather, day, month, tasks need none of it (weather needs internet + location, calendar events need calendar permission).
rn: the notification-listener npm package looks unmaintained (docs stop at rn 0.67), so this is our own kotlin module, same pattern as AppListModule.

## minimaa launcher (2026-12-13)

play id `com.minimaa.minimal.detox.launcher`, developer listed as bract studio, india. paid once, no ads, offline. says 12,000+ users; one aggregator shows ~4.67 from ~1.5k ratings. tagline "minimal but not ugly". seen: all 12 play listing images + 1 real home screenshot the dev posted on reddit.

- 5 home styles, switch from an options sheet: classic (text list, roman-numeral clock), zen (orbit dots, mindful/focus buttons), essential (2-col text tiles), hud (thin grid lines, radar clock), something (dot-matrix clock, week strip, music tile with dot equaliser, app circles with 2-letter codes or a single dot, mono caps labels, one red dot).
- "40+ widget styles", one widget slot you choose from a list: snake game, rock paper scissors, battery, step counter…
- built-in: notes, tasks, journal, pomodoro, calendar, calculator, body (steps, sleep, mindfulness), breathing timer.
- detox: app blocker with "solve math problems / take a breath" gate, web blocker, notification shield, hide inactive apps, usage stats. uses accessibility service for blocking and double-tap lock.
- look: oled black, mono caps, icon packs/shapes/themed or no icons, material you colours, wallpaper allowed.
- complaints seen earlier: lag and hangs for some, recents stops opening after days, media widget dies, 6-app limit on some styles, no folders, no light mode, wallpaper only on home.

overlap with our braun draft: their "something" style already has dot-matrix clock + music tile with dot eq + round app buttons + one accent dot. ours differs in: one dot field with many faces that switches itself, two-tone headline, read/reply sheet, search across apps/people/maths, light + dark, no detox suite.

### minimaa: marketing and money (2026-12-13)

price on play: ₹110 in india, about $0.99 elsewhere, plus optional in-app tips (₹20 to ₹1,100). installs bucket 10K+, listing says 12,000+ users, 4.5 to 4.7 stars, ~1.8k reviews. solo dev, says he does dev and marketing alone.

timeline (all from his own reddit posts, u/RecognitionSad4991):
- before launch: posted screenshots on r/HowToMen, used the feedback
- 2026-02-25 launch post on r/HowToMen with 20 free codes (58 points, 92 comments)
- 03-04 "100 downloads" + 25 codes (73 points, 188 comments)
- 03-14 asked users to post their setups in other subs
- 03-15 r/IndiaTech post: 329 points, 85 comments
- 03-30 500 downloads + codes
- 04-02 featured in a HowToMen youtube video → "top 7 paid" in its category, fast growth
- 05-15 5,000 downloads. 07-17 11,000, own subreddit 1,000+ members, beta team
- giveaways again in sep and oct. product hunt page exists. december: 12,000+

shape: almost all growth came feb to july; 11k → 12k took the next five months.
money (estimate, not his numbers): ~12,000 × ₹70 to ₹80 after google's 15% and gst ≈ ₹8 to 10 lakh in ~10 months, before refunds, free codes and income tax.

### minimaa marketing, detailed (2026-12-13)

who: solo dev, reddit u/RecognitionSad4991. app is built in flutter (his words: "limitations with flutter + native android widgets").

the core move: he grew inside r/HowToMen, the subreddit of the youtuber HowToMen (monthly "best android apps" videos). posting there put the app in front of that youtuber.

- pre-launch (feb): posted screenshots as "the minimal launcher guy". commenters asked for a nothing-style home, he built it and posted again on 02-21 (119 points). that became the "something" style.
- 02-25 launch + 20 codes. 03-04 100 downloads + 25 codes (188 comments). 03-05 r/droidappshowcase. 03-12 setup post. 03-14 asked users to post in other subs; users did (02-26 "best launcher so far" 34 pts, 03-14 "nothing inspired launcher" 43 pts, 53 comments).
- 03-15 thank-you post on r/HowToMen + r/IndiaTech post (329 pts).
- first month: "nearly 500 downloads ... for a paid app, without any ads" (his words).
- 04-01 post explaining why paid-once and not subscription (compares to $13.99/yr and $42.99 lifetime launchers).
- 04-01 HowToMen "top 15 best android apps, april 2026" video features it → top 7, then top 4 in paid charts. he wrote "i was expecting something like this ... i was waiting for it".
- 04-25 second HowToMen video (launchers); he asks the sub to comment on the video. 08: matt robb "10 best android apps" video, #3. 12-07 third HowToMen video, ~2 minutes on minimaa.
- 05-15 5,000. 07-17 11,000, 4.7 stars, sub 1,000+ members, beta team. 12: 12,000+.
- ongoing: code giveaways every few weeks with "tell me why" rules, "what should i build next" threads, roadmap posts (aims for 2 updates a month), 10-07 "revenue paid for lunch for 250+ kids at my hometown school" (83 pts, top post in his sub), 10-27 sale at $0.29 (15 pts).
- other: own youtube channel "minimaa apps" with how-to videos, a website, a product hunt page, listing translated into 20+ languages, play description full of search words (detox, dumbphone, adhd).

numbers: reddit alone ≈ 500 sales in a month. one youtube feature took it to 5,000 in six weeks. after july it flattened.

### other indie launchers, play store numbers (checked 2026-12-13, us listing)

play shows install buckets, not exact counts ("10K+" = 10,000 to 49,999). free installs are not sales.

| launcher | installs | price | rating | reviews |
|---|---|---|---|---|
| minimaa | 10K+ | $0.99 paid | 4.7 | 1.8K |
| hyprtile | 100+ | $2.49 paid + iap | 4.6 | ? |
| phosphor (same dev) | 100+ | $2.49 paid + iap | 4.9 | 29 |
| one4home | 100K+ | free + iap | 4.3 | 2.4K |
| yasan | 100K+ | free | 4.0 | ? |
| pie launcher | 100K+ | free, open source | 4.0 | 799 |
| mur | 100K+ | free + iap | 4.0 | 158 |
| mango | 50K+ | free + iap | 4.6 | 616 |
| phi | 50K+ | free + iap | 4.0 | 520 |
| modesmith | 10K+ | free + iap | 4.6 | 118 |
| key (t9) | 10K+ | free + iap | 4.8 | 301 |
| slate | 5K+ | free + iap | 4.6 | ? |
| swyp | 5K+ | free | 4.8 | 37 |
| tree | 1K+ | free + iap | 4.6 | 34 |
| aethyss | 1K+ | free + iap | 4.3 | 28 |
| orion (gxdevs) | 500+ | free + iap | 5.0 | 68 |
| tidy | 500+ | free | ? | ? |
| tenkai | 500+ | free + iap | 4.5 | ? |
| comfer | 1M+ | free | 4.4 | 9.45K |
| detent | not on play (github only) | | | |

for scale: niagara 10M+, 279K reviews.

## parked ideas

- tiling home style (hyprland-like, his taste instead of hyprtile's). parked 2026-12-13 as a possible second home style for dotflo after v1 ships, not a separate app. hyprtile sits at 100+ sales after ~2 months, so the niche looks small.

### where to show the launcher on reddit (2026-12-13)

member counts and rules are from third-party trackers read today; check each sub's live rules before posting.

| sub | size | own-app rule | evidence |
|---|---|---|---|
| r/HowToMen | ~37k to 49k | title tags [App] / [Promo]; own app once a month | minimaa's whole run; the youtuber picks apps for videos from here; terminal launcher post 58 pts, 149 comments (oct) |
| r/droidappshowcase | ~18k to 22k, growing fast | made for dev showcases; 1 app post a week; account 24h+ and 2+ karma | modesmith 57 comments, glide 46 comments |
| r/androidthemes | ~204k | [Promotion] tag, one post, fridays only, needs a real description | one4home 94 pts, 79 comments |
| r/AndroidHomescreen | not checked | not checked | hyprtile 67 pts, 86 comments; slate 31 pts |
| r/IndiaTech | not checked | not checked | minimaa 329 pts ("from india, feedback welcome") |
| r/dumbphones, r/digitalminimalism | not checked | not checked | free open-source minimal launcher 77 pts |
| niche that matches the look | | | phosphor (terminal launcher) on r/tui: 416 pts, 74 comments. termux launcher on r/termux: 300 pts |
| r/NothingTech, r/NOTHINGHomescreens | not checked | not checked | weak: two launcher posts got 0 and 5 pts |
| r/developersIndia | not checked | not checked | weak: a launcher post got 8 pts |
| r/androidapps | ~583k | self-promotion not allowed at all, sends devs to r/droidappshowcase | |
| r/Android | | strict | mango's launch post got 1 pt |

pattern: the biggest posts were in a community whose identity matched the app's idea (r/tui, r/termux, r/IndiaTech), not in general promo subs.

also found: r/Indian_flex post (sept 2025, 5,320 pts) by the solo dev of oasis minimal launcher claiming ₹1 crore revenue in under two years, built alongside a full-time job, after ten years of making apps. his claim, not verified.

## nudge-edge (chosen 2026-12-13): keep this idea in dotflo

repo github.com/DarkAspect1/Nudge-Edge. kotlin + compose, gpl-3.0, 259 stars, created 2026-11-12, not on play (github/obtainium apk).
what it is: black shapes that bulge out of the screen edge next to the physical buttons. volume slider attached to the bezel, pops when volume/power is pressed, sound/vibrate/silent and dnd panels, a modes panel, swipe-in edge handles with actions (camera, torch, screenshot) and an "open apps" list you cycle through.
how it works: an accessibility service draws overlays above every app and reads hardware keys; shizuku for per-app volume. its own readme lists the costs: play protect flags the apk, android 13+ blocks the accessibility toggle for sideloaded apps, banking apps warn.

for dotflo:
- gpl-3.0: copying its code would force dotflo to be gpl too. take the idea, write our own.
- inside the launcher only, we need no accessibility service: the home activity can catch volume keys itself and draw the edge shape in its own window. working over other apps is the part that needs accessibility, and play reviews that strictly.
- this is the "side notch" from an earlier reference the owner liked. fits the hardware-hinted look: the ui grows out of the real buttons.
