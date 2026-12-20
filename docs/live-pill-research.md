# the live pill: what samsung's now bar and apple's dynamic island do (2026-12-20)

Read `CLAUDE.md` first. This is a study for the pill in dotflo's dock, which shows whatever is live (a message, a timer, charging, music).

**How it was done.** The owner asked to look, not only read. About 170 screenshots were collected from reviews, support pages and news (102 kept for the Now Bar, 70 for the Dynamic Island), looked at on contact sheets, and the useful ones enlarged. They are in `refs/islands/` on the owner's machine (not in the repo: other people's images), with one sheet that sets the two next to our pill: `refs/islands/compare.jpg`. Text sources are listed at the end. No video was watched, so what is said about motion comes from stills and from reviewers' words. Nothing here was tried on a Samsung or an iPhone.

**Second pass (2026-12-21).** After the screenshots, Apple's own guideline, developer documents and support pages were read, with the reviews. That is in `docs/dynamic-island.md`, with a source after every claim. What matters for the pill is under "what apple publishes" below. Two statements in this file were wrong before that pass and are corrected: Apple does let people switch Live Activities off per app, and the island does have a way to move between activities.

## what both do, the same way

1. **The smallest state has two things: what it is on the left, the live value on the right.** Now Bar: a round icon or cover, then a title and a state ("Torch / On", "Arriving in 24 mins / 24 mins"). Dynamic Island: a logo, cover or glyph on the left of the camera, a number or moving bars on the right ("KC 7 … SF 6", a cover and sound bars, a phone glyph and "0:08").
2. **The live value takes one of four forms:** a time (counting down or up), a short word, progress (a bar, a ring, a track), or sound bars that move.
3. **Opening it keeps the same things on the same sides and adds detail:** a big value, one sentence, one to three keys. A delivery or a flight is drawn as a line from A to B with a marker on it (Zomato in the Now Bar: a bag, a track, a house; Flighty in the island: SFO, a line with a plane, JFK).
4. **Several live things: one in front, the others small.** Island: the second becomes a small circle beside the pill. Apple's press release says the iPhone 18 Pro shows three at once; MacRumors reports that the third place is only ever a system activity, which Apple has not confirmed. Now Bar: the next one's edge peeks out under the front one and a swipe moves through them.
5. **Each thing brings its own colour; the surface stays dark or neutral.** The island is always black with one bright colour per activity. The Now Bar tints its pill from the app or the cover.
6. **It shows only when something is live.** The Now Bar is gone otherwise. The island shrinks back to the bare cutout.

## where they differ

| | now bar | dynamic island |
|---|---|---|
| place | bottom of the lock screen, between the two corner shortcuts. on the always-on display too. once unlocked it becomes a small chip beside the clock at the top, and a card at the top of the notification panel | top of the screen, around the camera, everywhere |
| reach | at the thumb on the lock screen. reviewers complain about the top chip once unlocked | at the top; reviewers call it a stretch on large phones |
| keys in the small state | yes for media: previous, pause, next inside the pill. a dismiss cross for an alarm | none. a tap opens the app, touch and hold opens the bigger view. since iOS 27 the bigger view closes with a swipe up |
| moving between several | swipe up or down on the pill. a design in testing (seen November 2026) changes this to sideways | up to iOS 26: a swipe from one side. iOS 27: tap the one you want; on the iPhone 18 Pro, swipe across the island |
| hold | remove this item, or its settings | opens the bigger view |
| per-app switch | yes, in settings, plus switches for Now brief, current mode, do not disturb, torch | Live Activities can be switched off per app in Settings. the island itself cannot be turned off |
| look | a frosted pill tinted by the content; flatter and more see-through in the newest beta | solid black |
| what it shows (system) | media, timer, stopwatch, alarm (snoozed or about to ring), voice recorder, interpreter, notes, exercise, calls, do not disturb, current mode, torch on, charging (the pill fills with the level), wallet tickets, Now brief, Google Maps and sports | seen in the screenshots: calls, music, Maps, screen and voice recording, AirDrop, Face ID and payment (it grows into a rounded square), torch. read, not seen: charging, AirPods, the silent switch, hotspot and more (the longer list is in `docs/dynamic-island.md`, section 2) |
| other apps | since One UI 8: any app that posts an Android 16 "live update" (Uber, Uber Eats, Zomato) | any app, through Live Activities, since 2022 |

Where Samsung is going (leaks of November 2026, not released): the unlocked chip moves to the top centre around the camera, black with a thin light edge, icon on the left and value on the right, and switching becomes a sideways swipe. That is the Dynamic Island's layout.

## what apple publishes

From `docs/dynamic-island.md`; the sources are there.

- **Four views.** An app supplies compact (a left part and a right part that must read as one piece of information), minimal (used when several things run: one attached to the island, one a separate circle), expanded (touch and hold, or an alert) and Lock Screen. The system builds everything else from these.
- **Sizes, in points.** Each compact part is 52.33 or 62.33 wide and 36.67 high. Minimal is 36.67 to 45 wide. Expanded is 371 or 408 wide and 84 to 160 high. Since iOS 27 there is a "limited width" view that must fit a 28 point circle (landscape, the iPhone Duo, the iPhone 18 Pro with two or more things). The island's own width (230 and 250) and its 44 point corner were in the guideline until October 2026 and are no longer on the page. Apple gives no size for the idle island.
- **Fixed rules.** A black background that an app cannot change. An animation lasts two seconds at most. An activity lives eight hours at most. Its data is capped at 4 KB. Buttons only in the expanded and Lock Screen views, and "prefer limiting it to a single element". No adverts.
- **What goes where.** Compact: "dynamic, up-to-date information that's essential", kept as narrow as possible. Minimal: "display updated information rather than just a logo". Expanded: "an enlarged version of the compact or minimal presentation", with things in the same relative places.
- **Type and shape.** "Large, heavier-weight text", small text sparingly. Everything concentric with the island: even margins, nothing poking into the round ends.
- **Which one is in front.** Inside one app: the highest relevance score, then the one started first. Between apps Apple does not publish the rule.
- **The designers' words.** It is "a unified home for the various alerts and indicators of activity". The small state is "meant to be informational", not "a static link back to the app".
- **The most repeated criticism:** a tap opens the app and a hold opens the small view. The Verge: "This feels exactly backwards to me". Six Colors says the same; two years later tempertemper: "I accidentally do this all the time".
- **Other weak spots:** it is at the top of the screen; sideways swipes fire by accident, and a hidden activity has no visible way back; it draws the eye; it is often empty; a small bare time can be mistaken for the clock (Uber needed several attempts at its drop-off time).

## what this means for a launcher

- **Our dock already has the Now Bar's lock-screen shape:** round shortcut, pill, round shortcut, at the bottom. Samsung has that only on the lock screen; on the home screen its live item is a chip at the top. A live pill in the dock of the home screen is the reachable version neither has.
- **Android 16 live updates are readable by a launcher that has notification access.** They are ordinary ongoing notifications with a flag. Checked in the installed SDK (`android-36/android.jar`): `Notification.FLAG_PROMOTED_ONGOING`, `Notification.getShortCriticalText()`, `EXTRA_PROGRESS` and `EXTRA_PROGRESS_MAX`, `EXTRA_SHOW_CHRONOMETER`, and `Notification.ProgressStyle` with its points, segments, start, end and tracker icons. Google's rules for these notifications: a title is required, the short text shows in full in a status chip only under 7 characters, and they are meant for things that are ongoing, started by the user and time-sensitive (navigation, a call, a ride, a delivery), not for messages or adverts. So an order, a cab or a route could show in our pill with no work from those apps. Not tried on a phone.
- A launcher cannot draw over the lock screen, so ours is a home-screen thing.
- **Codes from messages need dotflo to be the default launcher.** Since Android 15 a notification listener that the system does not trust gets one-time codes blanked out. The permission that lifts this, `RECEIVE_SENSITIVE_NOTIFICATIONS`, is given to a few roles, and the default home app is one of them (Android Authority; Google's reference page for the permission). Read, not tried on a phone.
- **Keys in the panel for another app's thing** would be that notification's own actions. A notification listener holds them and can fire them (`Notification.Action.actionIntent`, seen in the SDK). So "stop" on a recording or "reply" on a message needs no work from those apps. Not tried on a phone.
- **A call and a recording** reach a launcher the same way, as ongoing notifications (`Notification.CATEGORY_CALL` and a chronometer are in the SDK). Low battery and charging are system broadcasts that need no permission.
- **A home screen is seen by people nearby.** A code or a message in the pill can be read over a shoulder. Each kind has its own switch in the pill's options.

## what we took (in `design/instruments.html`)

| from | what | in the mock |
|---|---|---|
| both | what it is on the left, the value on the right | the timer shows a small hourglass in the accent, then the time. an order shows a bag, then the minutes. the sender's name comes first, in the accent, before a message |
| island | the second live thing as a small circle | with two live things the pill moves over and the second sits beside it in a small round display of 7 by 7 dots (music as three moving bars, a timer as its minutes, an order as a bag). a tap brings it forward. the owner allowed this: "we can also split the pill if required" |
| now bar (in testing) | sideways swipe between live things | already there; kept |
| both | opened: the value big, one sentence, keys | already there: dots, one line, keys |
| both | a line from A to B for a delivery | the opened order: a bag, a row of dots with two stops and a marker, a house |
| android 16 | live updates from other apps | a fake food order in the mock: minutes left in the pill, the track when opened |
| now bar ("moment effects") | a small celebration when something completes | one ring of accent dots runs outwards when the timer ends or the order arrives |
| reviews of both | a marquee with four letters showing is hard to read | a message now comes one word at a time, still and centred. a running line and a wide pill are the other two ways; the owner wants all three kept as a choice for the user |
| apple's rule for its smallest view | "display updated information rather than just a logo" | the small round display shows a value where one fits: a count, the minutes once they are under ten, a ring that fills for a download. otherwise a picture |
| now bar | hold: remove this item, or its settings. per-app switches | a hold on the pill opens its options: one switch for each kind of thing, how a message shows, whether the pill splits, whether the ring runs |
| reviews of the island | a tap should open the small view, not the app | ours always did: a tap opens the panel. a hold is for the options |
| both | the system's own live things | added to the pill: a call, a recording (the dot blinks), the torch left on, an alarm about to ring, a download, the battery running low (said once, for a few seconds, as both do it) |
| both | sports scores | a match score from another app: a short value that keeps changing and has no end. drawn in small digits so "142/3" fits beside its picture |

## not taken

- The top of the screen. Ours stays at the thumb.
- A tinted or glass pill. Ours stays a dot display on the dock's surface.
- Keys inside the small pill. At 136 by 54 with a dot display there is no room that would not be a hidden zone; the keys are one tap away in the panel.
- The peeking stack.
- Apple's gestures. A tap opening the app and a hold opening the small view is the thing reviewers complain about most.
- One point from the second pass: its writer concluded that a pill this size should show one thing only and never split, because each half would hold three or four characters. The owner had already allowed the split, and ours does not halve the pill: it keeps its full width, moves over, and the second thing gets a small display of its own.

## open

- The defaults: which kinds are on at first, which way a message shows, whether the pill splits.
- The order of live things is fixed in the mock (a code, a call, a message, low battery, navigation, an order, a timer, an alarm, a recording, a download, a score, the torch, charging, music). Samsung and Apple both keep theirs unpublished. Whether the user may change ours.
- A sideways swipe on the pill moves between live things. In many launchers a sideways swipe near the dock changes the home page. dotflo has no second page now; if pages come back, the two clash.
- Whether the open panel should have two heights, a short one when there are no keys. All kinds use 232 now.
- Whether the small round display should also appear on the left when three things are live. Now, from three on, small dots inside the pill count them.
- None of the kinds that come from notifications (a message, a code, a call, an order, navigation, a recording, a download, a score, music) was tried on a phone. Whether any real app posts a match score as a live update is not known.

## sources

- Samsung support, "How to use the Now bar": https://www.samsung.com/in/support/mobile-devices/how-to-use-the-now-bar-on-the-lock-screen-of-your-samsung-galaxy-device/
- Android Authority hands-on (2025-01): https://www.androidauthority.com/samsung-now-bar-hands-on-3520876
- Beebom hands-on (2024-12): https://beebom.com/samsung-one-ui-7-now-bar-hands-on/amp/
- Tom's Guide, Now Bar and Dynamic Island compared (2025-02): https://www.tomsguide.com/phones/i-just-tried-samsung-galaxy-s25-now-bar-vs-iphone-16-pro-dynamic-island-heres-the-winner
- 9to5Google comment (2025-05): https://9to5google.com/2025/05/16/samsungs-now-bar-does-not-live-up-to-the-hype/
- Android Authority, list of supported services (2025-07): https://www.androidauthority.com/samsung-now-bar-double-apps-3580334
- Android Authority, live updates in One UI 8 (2025-07): https://www.androidauthority.com/one-ui-8-live-updates-support-3573794
- Android developers, "Create live update notifications": https://developer.android.com/develop/ui/views/notifications/live-update
- SamMobile, alarms in One UI 8.5 (2025-12): https://www.sammobile.com/news/one-ui-8-5-now-bar-clock-app-alarms/
- Android Authority, torch in the Now Bar (2025-12): https://www.androidauthority.com/samsung-now-bar-widget-updates-3624287
- SamMobile, metric style in One UI 9 (2026-05): https://www.sammobile.com/?p=16659637
- SamMobile, Dynamic Island-style redesign in testing (2026-11): https://www.sammobile.com/?p=16689828
- 91mobiles, One UI 9.5 (2026-11): https://www.91mobiles.com/hub/one-ui-9-5-live-notifications-dynamic-island-style-redesign/
- SammyFans, the flatter look in One UI 9.5 (2026-11): https://www.sammyfans.com/2026/11/20/samsung-now-bar-flat-and-glassier-design-one-ui-9-5/
- MacRumors, Dynamic Island guide: https://www.macrumors.com/guide/dynamic-island/
- Apple's guideline, developer documents, support pages, and the reviews: listed in `docs/dynamic-island.md`
- Android Authority, how Android 15 protects one-time codes, and which roles may still read them: https://www.androidauthority.com/android-15-two-factor-authentication-codes-3492585/
- Android developers, `Manifest.permission` (`RECEIVE_SENSITIVE_NOTIFICATIONS`): https://developer.android.com/reference/android/Manifest.permission
