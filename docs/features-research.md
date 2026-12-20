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

correction (2026-12-20): the "12,000+" in the store text is stale. the developer's own roadmap post of 2026-08-08 says "13–14K downloads", three weeks after the 11,000 post. so growth did not flatten after july; the current number is unknown (play only shows the 10K+ bucket, which runs to 49,999).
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

numbers: reddit alone ≈ 500 sales in a month. one youtube feature took it to 5,000 in six weeks. 11,000 by mid-july, 13 to 14 thousand by early august.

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

## first run (2026-12-20)

what other launchers do on first open (from reviews and guides, not from running the apps ourselves):

| launcher | first open |
|---|---|
| olauncher | no wizard. home shows the clock and four slots that say "select"; tap one to pick an app. long-press for settings. asks for no permissions |
| discreet launcher | opens on the bare wallpaper; a reviewer waited, confused. swiping down reveals "set as default launcher" and instructions. the same review calls the first minute "slightly confusing" |
| pie launcher | bare screen, hold to see the menu. a reviewer wrote users may think it crashed and uninstall; it needs a tutorial |
| kiss | hn commenter: "pure shit when you first install it" until you configure it. another could not find how to add apps to home at all and gave up, several times |
| kvaesitso | has an initial setup; permissions are asked per feature (contacts, calendar, notification access). one user was "shocked" by the permission list until told they are optional |
| niagara | terms screen, pick favourites (up to eight in one guide), set as default, permission prompts. has an intro tutorial that one guide says new users often skip. one hn user uninstalled almost at once because of messages on top of the app list he could not dismiss |
| nothing launcher beta | shipped with no setup; added a "how to set up" page on first open after user feedback |
| minimaa | not found |

android mechanics:
- default launcher: on android 10+ `RoleManager.createRequestRoleIntent(ROLE_HOME)` shows a system dialog. check `isRoleAvailable` and `isRoleHeld` first, otherwise the dialog returns cancelled silently. fallback: open the system home-app settings. settings paths differ per phone maker.
- declaring the home intent filter only makes the app eligible; the user still has to choose it.

permissions, general app research:
- common guidance: ask for a permission when the user reaches the feature that needs it, not all at the start; critical ones can be asked up front. a custom explain-first screen before the system dialog raises acceptance (figures of 20 to 40% come from vendor blogs, not studies).
- a 2018 chi paper found users denied 24% of permission requests.

what this says for dotflo:
- a bare, unexplained first screen loses people; a long wizard gets skipped. the middle that works: the real home with empty slots that say what to do.
- people try a launcher before making it default; guides even advise it. so "make it home" should not block anything.
- notification access should be asked at the moment the user taps the message or music display, with one line on why.
- our current first-run (welcome → default → pick four apps → notification access) asks for the default and the permission before the user has seen the home. it should change.

### reddit posts worth reading (links)

how one indie launcher (minimaa) was introduced and grown:
- pre-launch screenshots, built what commenters asked for: https://www.reddit.com/r/HowToMen/comments/1ralfcw/app_minimal_launcher_guy_again/
- launch post with free codes: https://www.reddit.com/r/HowToMen/comments/1rehobe/minimal_launcher_guy_again_and_again_app_promo/
- "100 downloads" giveaway, 188 comments: https://www.reddit.com/r/HowToMen/comments/1rkdx72/minima_launcher_100_downloads_promo_app/
- asking users to post their setups elsewhere: https://www.reddit.com/r/minimaa/comments/1rt9zu5/help_needed/
- r/IndiaTech, 329 points: https://www.reddit.com/r/IndiaTech/comments/1rugi7c/developing_a_minimal_android_launcher_from_india/
- after the youtube feature: https://www.reddit.com/r/HowToMen/comments/1sb5eee/got_featured_in_howtomen_now_top_4_in_charts/
- why paid once and not a subscription: https://www.reddit.com/r/minimaa/comments/1s9cige/why_minimaa_is_a_paid_app_and_not_freemium/
- "what do you like and what is overrated" feedback thread (real complaints): https://www.reddit.com/r/minimaa/comments/1s53xvp/hey_you_yes_you_what_do_you_genuinely_like_and/
- 11,000 downloads recap: https://www.reddit.com/r/minimaa/comments/1uywvq9/11000_downloads_minimaa_minimal_launcher/

other launcher launches, for format and reception:
- hyprtile on r/AndroidHomescreen: https://www.reddit.com/r/AndroidHomescreen/comments/1x85e7a/tiling_my_phone_like_hyprland_tokyo_night/
- phosphor on r/tui, 416 points (niche that matches the idea): https://www.reddit.com/r/tui/comments/1x85f3k/a_tui_as_my_android_home_screen_one_character/
- one4home on r/androidthemes: https://www.reddit.com/r/androidthemes/comments/1wpxx5v/promotion_one4home_launcher/
- terminal launcher with pro codes on r/HowToMen, 149 comments: https://www.reddit.com/r/HowToMen/comments/1x3ftjq/app_made_a_terminal_launcher_for_android_control/
- free minimal launcher on r/dumbphones: https://www.reddit.com/r/dumbphones/comments/1sics84/i_built_a_completely_free_and_open_source_minimal/

what users want from a launcher:
- "what features matter when switching": https://www.reddit.com/r/androidapps/comments/1v775s4/what_features_are_most_important_to_you_when/
- why nova users cannot find a replacement: https://www.reddit.com/r/NovaLauncher/comments/1qjcvg9/this_is_why_you_havent_found_a_good_replacement/
- "failed switching from nova to niagara": https://www.reddit.com/r/androidapps/comments/1b823ci/failed_switching_from_nova_to_niagara/
- former niagara users: https://www.reddit.com/r/androidapps/comments/1m3tnbo/former_niagara_users_your_thoughts/

not done yet: a list of communities for visual inspiration (braun, teenage engineering, dot-matrix, cassette futurism). the look so far came from the owner's own saved references, not from reddit.

## communities for inspiration (2026-12-20)

sizes from third-party trackers; they disagree by a few thousand.

| sub | size | what is there | use for |
|---|---|---|---|
| r/cassettefuturism | ~182k, +39% in a year | real 70s-80s tech, film stills (alien, silent running), concept builds, teenage engineering gear. avg ~360 upvotes a post. dislikes plain "old tech" and the cliché green-on-black terminal | the look. also the best identity match for showing dotflo later |
| r/teenageengineering | ~37k | op-1, tx-6, ep-133 photos and ui | the look. self-promotion not allowed |
| r/AndroidHomescreen | ~52k, +60 to 73% in a year, ~620 posts a month | setups, and since autumn 2026 a lot of indie launchers | what people build and ask for; reception of new launchers |
| r/androidthemes | ~200k | themes, kwgt widgets, wallpapers | widget ideas |
| r/NOTHINGHomescreens | small, ~6 posts a day | nothing os setups, dot-matrix widgets | dot-matrix done on a real phone |
| r/iOSsetups | ~289k | ios home and lock screens, widgets | widget and lock-screen ideas from the other platform |
| r/unixporn | ~517k | linux rices | the ricing side |
| r/kwgt, r/kustom, r/homescreens (~35k) | | custom widgets | widget ideas |
| r/ui_design (~200k), r/userexperience (~300k) | | craft and critique | feedback on the prototype |

### paper launcher: read this one

a launcher from a solo dev in hanoi, published 2026-11-10, free, no ads, optional tips. look: bone-white paper, black ink, one red accent, big bold numbers, a grid of resizable tiles with widgets in one style. source: https://stringers.io/en/apps/play_com.paperlauncher.html (a third-party write-up; its vote counts are marked unverified).

- origin: someone posted an ai mock of a "printed poster" home screen on r/AndroidHomescreen and commenters kept asking where to download it. he built it and posted "turned that print poster ai mock into an actual android launcher" (10-23).
- recruited the 12 closed-test users google requires for new developer accounts on r/AndroidClosedTesting; they became the first people posting screenshots.
- quiet for three weeks, then a user post ("longtime niagara user, kinda liking this new paper launcher") took off; installs went from dozens a day to about 1,000 a day (1,774 → 6,271 between 12-02 and 12-07).
- he ships fast and asks the sub what to build next; update posts get 126 to 150 points.
- r/AndroidHomescreen bans ads; a free app lets users speak for it.

how close is it to dotflo: not very, once you see its screenshots (the owner checked, 2026-12-20). paper is dense: condensed poster type, boxed tiles edge to edge, illustrations, bars and charts, many things per screen. dotflo is sparse: one dot field, circles, a two-line headline, empty space. what the two share is only the principle of two tones plus one accent. worth learning from paper: every screen (all apps, settings, weather detail) is drawn in the same style as the home, and its growth came from users posting their own setups.

### feature ideas seen while searching (not evaluated)

- ratio: all chats from every messaging app in one place, merged per person. reviewers love the idea; replies break after one or two messages in its beta.
- fewer: home shows today's task and how many times you picked up the phone today.
- octopi: drag one widget onto another to make a stack; different layouts per screen and per rotation.
- a launcher where swiping up on an icon opens that app's widget.
- paper: e-ink style transitions, photo tile turned into newspaper halftone.

## feature and interaction list from what people post and ask for (2026-12-20)

coverage, honestly: reddit blocked direct reading and the search tool hit its limit. this is built from one week's top list of r/AndroidHomescreen, the feature list of the launcher that sub currently loves (paper launcher on play, most of it shipped after its dev read "hundreds of comments"), earlier threads from nova and niagara users, and write-ups on cassette-futurism interfaces. it is not a full read of a year of top posts.

### asked for and shipped by paper (demand shown)
gestures you can assign (tap, swipe, pinch → drawer, notifications, quick settings, an app, a page) · animated weather · lock-screen options · news and search pages · grid app drawer as well as a list · folders and categories in the drawer · foldable layouts · quick settings · agenda and notes · to-do and notes written right on the home · music with lyrics, swipe to change song · battery with temperature, signal, storage and ram · screen time today and most-used apps · brightness and volume sliders · multi-city clock · quotes · photo turned into newspaper halftone · up to five pages · saved layouts with previews, export to a file · work-profile and private-space apps · icon packs, rename, change icon, hide · landscape · search inside settings · six languages · e-ink style transitions

note: google rejected paper twice because double-tap-to-lock uses the accessibility service; it passed after a long explanation in the store listing.

### seen in other posts
- a home theme that also changes the watch face
- a clock + compass widget that turns as the phone moves
- a music visualiser as the home screen
- a "dynamic island" pill: otp code with one tap, charging watts, timers
- from nova users, the most missed things: swipe up or down on an icon for a second action; tap a folder to open its first app, swipe to open the folder; backup to a file

### cassette-futurism interface traits
uppercase status headers, segmented readouts, indicator lamps with short labels, a boot sequence, a strict grid, one phosphor colour, key clicks.

### how these could look in dotflo (proposals, nothing decided)

new faces for the dot field:
| face | dots | tap |
|---|---|---|
| battery | a level that fills; accent while charging; headline "78% / 2 h left" or watts while charging | battery settings |
| timer | digits counting down, a ring of dots emptying | pause; hold to reset |
| otp | the code in dot digits when a code arrives | copies it |
| agenda | rows like tasks, one per event, length = duration, next one accent | opens the event |
| screen time | one bar per app for today | opens usage |
| compass | a needle drawn in dots that turns with the phone | |
| photo | the sender's picture in halftone dots when a message arrives | opens the message |
| world clock | a second time under the first | |

interactions:
- swipe sideways on the music disc: next or previous song
- swipe up or down on an app circle: a second app or action (the thing nova users miss most)
- every face opens a full page in the same style when held or tapped twice: weather for the week, the whole month, all tasks, all messages
- lyrics: the current line as the second headline line
- a short boot ripple of the dots when the phone is unlocked; optional key click sound
- saved setups: tray apps, accent, faces on or off, exported to a file
- the edge panel (already decided): volume, sound mode, torch, more apps

leave out, by our own rules: quotes, news page, five pages of widgets, a dense tile grid, anything needing the accessibility service in version 1 (double-tap lock included).

### minimaa roadmap (developer's post, 2026-08-08)

- pace: about two updates a month, mostly bugs, speed and polish. still one developer with a day job.
- planned: detox that is harder to bypass (reels and shorts blocking, harder challenges); homes that switch by time of day (time → home style → apps → widgets); full app blocking for a period; more for the "something" home including its own icon pack; icon packs "minimaa style"; a better app drawer with recently installed and recently used apps on top.
- a complaint he names: new apps are hard to find in a text drawer because people remember the icon, not the name.
- his stance: the core is "around 95% complete"; he refuses to become "a launcher with 500 settings".

for dotflo: his main direction is detox and blocking, which we have ruled out, so the two products are moving apart. the drawer complaint applies to us too: show real icons, and put recently installed apps near the top.

## what a real user needs that we do not have yet (2026-12-20)

"complete" means: someone can make dotflo their home app and live with it every day. the prototype covers most of what is on screen. what it does not cover is below, checked against android docs, play policy, reviews of other launchers, and our own prototype. "unverified" means no source confirmed it.

### the app itself
| need | why | state | how on android |
|---|---|---|---|
| a real android app, fast | nothing in the prototype runs on a phone; the 2025 rn app lagged | rn skeleton without the design | open decision rn or kotlin. most items below are native apis either way |
| every installed app, live | a launcher that misses an app or a new install is broken | 25 fake apps | `LauncherApps` callbacks for install, remove, update |
| icons in our style for every app | the look depends on it; real phones have 100+ apps | material placeholder glyphs | android 13+: an app's monochrome layer (`AdaptiveIconDrawable.getMonochrome`, api 33). fallback for apps without one: not designed |
| home button and back | home must always land on the home and close whatever is open; back closes one layer | escape key only, partly | `onNewIntent` on home press; predictive back for the app list, pages, sheets, panel |
| status bar and gesture bar | android 15 draws apps edge to edge; our layout ignores both bars | not drawn | insets; light or dark bar icons per theme |
| other screen sizes | phones are 360 to 430dp wide and of many heights; large font and display size shrink the space; android 16 ignores orientation locks on screens 600dp and wider for apps targeting api 36 (required from aug 2026) | fixed 360 by 800 | a scaling rule for the grid, landscape and tablets |

### things people expect from any launcher
| need | evidence | state | how on android |
|---|---|---|---|
| swipe down opens the system notification shade | olauncher reviews treat swipe down for notifications as the way to see them | opens our own messages page | no public api. hidden `StatusBarManager.expandNotificationsPanel` with `EXPAND_STATUS_BAR` via reflection; works on many phones, unverified on 14 and 15 and per oem |
| other apps' widgets (calendar, notes, google) | the most-asked missing thing in olauncher; reviewers: people who rely on widgets "will feel empty" | parked for after v1 | `AppWidgetHost`, `bindAppWidgetIdIfAllowed`, a one-time system consent dialog, config activities. design question: they will not look like ours |
| work apps and private space | work phones; android 15 private space | not considered | `LauncherApps` per profile. private space needs `ACCESS_HIDDEN_PROFILES` and being the default home app |
| backup and restore of the layout | reviewers still ask pixel launcher for it | none | android auto backup covers app settings for free; a file export for sharing setups |
| more than ten apps close at hand | real users have 15 to 30 daily apps | 8 + 2 slots, then the list | open: folders, a second page, or a bigger list |

### our own widgets need real data
| widget | source | permission |
|---|---|---|
| weather | a weather api and a location or a typed city | location (or none with a typed city); a network cost and a privacy note |
| month and events | the calendar provider | read calendar |
| music, messages, codes | notifications, media sessions | notification access (one switch for all three) |
| battery, charging | the battery broadcast | none |
| torch | `CameraManager.setTorchMode` | none |
| timer | our own alarm and notification, or the clock app's `ACTION_SET_TIMER` | set alarm (normal) |
| tasks | stored by dotflo | none, but they must be backed up |

### edge cases the design has not answered
- names the dot font cannot draw: it has a to z, digits and a few signs. hindi names, other scripts and emoji in a message ticker need a fallback.
- screen readers: a dot display says nothing to talkback. every widget and the pill need a text description.
- large text: the readouts are dots, so they do not grow with the system font size; labels must.
- a widget without its permission, without data, or offline: each needs its own empty state.
- first run on a real phone: the dock assumes phone and camera; it should use the phone's default dialer and camera apps.
- wallpaper: our home is a solid colour. people who rice their phones care about wallpapers. decide: support the wallpaper with a dim layer, or not.
- the pill animates every 60 ms; the real app must stop every animation when the home is not visible.
- double tap to lock: needs the accessibility service (play is strict, google rejected paper launcher twice) or device admin (users report the phone then asks for the pin instead of the fingerprint). leaving it out of v1.

### play store
- a launcher can see launchable apps with a `<queries>` entry for `MAIN` / `LAUNCHER`; `QUERY_ALL_PACKAGES` needs a declaration form and is granted only when "core"; launchers are not named in the permitted list. prefer the narrow way.
- reading notifications needs a privacy policy and an honest data safety form.
- new personal developer accounts: 12 testers for 14 days of closed testing (noted earlier).

sources: android developers (widget host, adaptive icons, android 15 and 16 behaviour changes), aosp private space, play console help (query_all_packages), an issue tracker report on private space for third-party launchers, olauncher reviews (neowin, maketecheasier, the developer's substack), android authority on pixel launcher gaps and backups, android central forum on nova's lock methods.
