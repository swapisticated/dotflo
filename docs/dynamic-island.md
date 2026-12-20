# dynamic island and live activities: what apple publishes and what reviewers say (2026-12-21)

Read `CLAUDE.md` first. This is the second pass for `docs/live-pill-research.md`. That file looked at screenshots; this one reads Apple's own guideline, developer documents and support pages, and the reviews. The owner asked for the Dynamic Island in full: what it shows, how it behaves, its design language.

**How it was done.** A research agent read the pages listed under "sources" on 20 and 21 December 2026 and wrote this file. A link after a claim is the source for that claim. "Not verified" means that no page that was read states it. Nineteen of the quotes and numbers below were then looked up again in the downloaded pages (the sizes, the limits, the iOS 27 gestures, the statements about the iPhone 18 Pro and the iPhone Duo, two reviewers' quotes); all nineteen were there. The rest was not checked a second time. Nothing here was tried on an iPhone. Section 10 is inference, not sourced fact.

**Versions.** iOS 27 shipped on 14 September 2026 ([Apple Newsroom](https://www.apple.com/newsroom/2026/09/siri-ai-a-profoundly-more-capable-and-personal-assistant-is-here/)) and iOS 27.3 on 14 December 2026 ([Apple security notes](https://support.apple.com/en-us/150141)). This file covers iOS 16 to iOS 27.3. iOS 27 changed the gestures and the two-activity limit, so most older articles are out of date on those two points.

---

## 1. what it is, which iphones have it, history

**What it is.** The Dynamic Island is a black, pill-shaped area at the top of the iPhone screen. It surrounds the front camera and Face ID sensors, which Apple calls the TrueDepth camera. The hardware is two separate cutouts, a pill and a circle, that software joins into one shape ([MacRumors](https://www.macrumors.com/2022/09/08/iphone-14-pro-dynamic-island/)). The screen draws black pixels around the cutouts, so the shape can grow, split and carry content. Apple's launch wording: "a design that blends the line between hardware and software, adapting in real time to show important alerts, notifications, and activities" ([Apple Newsroom 2022](https://www.apple.com/newsroom/2022/09/apple-debuts-iphone-14-pro-and-iphone-14-pro-max/)).

It carries two kinds of content: short system alerts, and ongoing activities ([Apple Support](https://support.apple.com/guide/iphone/view-live-activities-in-the-dynamic-island-iph28f50d10d/ios)). Ongoing activities from apps are called Live Activities. Apple defines one as something that "lets people track the progress of an activity, event, or task at a glance" ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). One Live Activity definition is drawn in several places: Lock Screen, Dynamic Island, StandBy, Apple Watch Smart Stack, CarPlay Dashboard and the Mac menu bar ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). For third-party apps, Live Activities are "the only way for your app to provide its own UI in the Dynamic Island". Calls (CallKit) and audio (Now Playing) also appear there, with UI drawn by the system ([Apple Q&A 2023](https://developer.apple.com/news/?id=qpqf1gru)).

**Which iPhones.** Apple's list has 17 models: iPhone 14 Pro, 14 Pro Max; 15, 15 Plus, 15 Pro, 15 Pro Max; 16, 16 Plus, 16 Pro, 16 Pro Max; 17, 17 Pro, 17 Pro Max, iPhone Air; 18 Pro, 18 Pro Max; iPhone Duo ([Apple Support, models list](https://support.apple.com/guide/iphone/aside/iphc36491887/27/ios/27)). A model not on the list shows Live Activities on the Lock Screen and, for alert updates, as a banner over the Home Screen or the open app ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). iPhone 17e, for example, keeps a notch ([MacRumors](https://www.macrumors.com/how-to/use-dynamic-island-iphone-14-pro/)).

Two 2026 models differ:

- iPhone 18 Pro and 18 Pro Max have "a smaller and even more useful Dynamic Island" that "can now show three Live Activities at once" ([Apple Newsroom](https://www.apple.com/newsroom/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/)). Its measurements: not verified. Apple has not published them.
- iPhone Duo, the foldable, has an island "redesigned to fit vertically on the side of the outer and inner displays" ([Apple Newsroom](https://www.apple.com/newsroom/2026/09/apple-unveils-iphone-duo/)). Apple Support says it is "on the outer right edge" ([Apple Support](https://support.apple.com/guide/iphone/view-live-activities-in-the-dynamic-island-iph28f50d10d/ios)).

**History by release.**

| Release | What changed |
|---|---|
| iOS 16.0, Sept 2022 | Launch on iPhone 14 Pro and Pro Max ([Apple Newsroom](https://www.apple.com/newsroom/2022/09/apple-debuts-iphone-14-pro-and-iphone-14-pro-max/)). System alerts and Apple activities only. Audio apps using the Now Playing API and call apps using CallKit appeared in it without extra work ([Daring Fireball](https://daringfireball.net/2022/09/the_iphones_14_pro)). |
| iOS 16.1, Oct 2022 | Third-party Live Activities in the island and on the Lock Screen. Fix: island content was "not available when using Reachability" ([Apple iOS 16 notes](https://support.apple.com/en-us/101566)). |
| iOS 16.2 | Live sports scores from the Apple TV app ([Apple iOS 16 notes](https://support.apple.com/en-us/101566)). Stale date and relevance score are available from this version ([Apple docs](https://developer.apple.com/documentation/activitykit/activitycontent/relevancescore)), as is the frequent-updates setting ([Apple docs](https://developer.apple.com/documentation/bundleresources/information-property-list/nssupportsliveactivitiesfrequentupdates)). |
| iOS 17, 2023 | Buttons and toggles in Live Activities, StandBy, and Live Activities on iPad ([WWDC23 "Meet ActivityKit"](https://developer.apple.com/videos/play/wwdc2023/10184/)). Full SwiftUI animations for updates ([Apple docs](https://developer.apple.com/documentation/widgetkit/animating-data-updates-in-widgets-and-live-activities)). The iPhone 15 and 15 Plus are on Apple's list of island models ([Apple Support](https://support.apple.com/guide/iphone/aside/iphc36491887/27/ios/27)). |
| iOS 17.1 | Flashlight-on indicator on every island iPhone ([9to5Mac](https://9to5mac.com/2023/09/27/ios-17-1-dynamic-island-flashlight-indicator/)). |
| iOS 17.2 | A server push can start a Live Activity; on 17.1 and earlier it could only update or end one ([Apple docs](https://developer.apple.com/documentation/activitykit/starting-and-updating-live-activities-with-activitykit-push-notifications)). |
| iOS 18, 2024 | iPhone Live Activities appear in the Apple Watch Smart Stack ([WWDC24](https://developer.apple.com/videos/play/wwdc2024/10068/)). Broadcast push channels ([Apple docs](https://developer.apple.com/documentation/updates/activitykit)). A "transient" style ([Apple docs](https://developer.apple.com/documentation/activitykit/activity/request%28attributes:content:pushtype:style:%29)). A flashlight control that opens from the island ([9to5Mac](https://9to5mac.com/iphone-flashlight-ios-18-how-it-works/)). |
| iOS 18.2 | Safari file downloads show progress in the island ([Apple iOS 18 notes](https://support.apple.com/en-us/121161)). |
| iOS 26, Sept 2025 | Liquid Glass redesign of the system. Live Activities on the CarPlay Dashboard ([Apple iOS 26 notes](https://support.apple.com/en-us/123075)) and in the Mac menu bar, plus scheduling a Live Activity for a set time ([Apple docs](https://developer.apple.com/documentation/updates/activitykit)). Fitness workouts and Wallet boarding passes become Live Activities ([9to5Mac](https://9to5mac.com/2025/12/04/ios-26-made-live-activities-even-better-on-iphone-heres-whats-new/)). The low-battery warning in the island gains a tap to turn on Low Power Mode ([MacRumors](https://www.macrumors.com/guide/ios-26-battery-improvements/)). |
| iOS 26.1 to 26.4 | 26.1: a tinted Liquid Glass option. 26.2: Reminders alarms with Live Activity support. 26.4: Reduce Motion "more reliably reduces the animations of Liquid Glass" ([Apple iOS 26 notes](https://support.apple.com/en-us/123075)). |
| iOS 27, 14 Sept 2026 | Compact and minimal views are visible in landscape as well as portrait ([WWDC26](https://developer.apple.com/videos/play/wwdc2026/223/)). New "limited width" layout and API ([Apple docs](https://developer.apple.com/documentation/swiftui/environmentvalues/isdynamicislandlimitedinwidth)). Gestures changed (section 4). Siri AI opens with a swipe down from the island ([Apple Newsroom](https://www.apple.com/newsroom/2026/09/siri-ai-a-profoundly-more-capable-and-personal-assistant-is-here/)). Three activities on iPhone 18 Pro ([Apple Newsroom](https://www.apple.com/newsroom/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/)); vertical island on iPhone Duo ([Apple Newsroom](https://www.apple.com/newsroom/2026/09/apple-unveils-iphone-duo/)). |
| iOS 27.2, 27.2.1 | Apple's notes list no island or Live Activity change ([Apple iOS 27 notes](https://support.apple.com/en-us/149076)). A developer reports a sizing bug through 27.2 (section 8). |
| iOS 27.3, 14 Dec 2026 | Reachability for iPhone Duo and new StandBy faces ([Apple iOS 27 notes](https://support.apple.com/en-us/149076)). macOS 27.3 adds Live Activities on the Mac for "Now Playing, FaceTime, AirDrop, and Timers" ([Apple macOS notes](https://support.apple.com/en-us/127257)). ActivityKit now lists macOS 27.3 as a platform ([Apple docs](https://developer.apple.com/documentation/activitykit)). |

Apple's guideline page was created on 23 September 2022 and last changed on 13 October 2026. That entry reads: "Added guidance for limited width layouts, and updated supported platforms and specifications." ([HIG change log](https://developer.apple.com/design/human-interface-guidelines/live-activities)).

---

## 2. what the system itself shows

Apple publishes no complete list, so this list is not verified as complete. MacRumors counted "around 30 things" at launch ([MacRumors 2022](https://www.macrumors.com/2022/09/14/iphone-14-pro-low-battery-alerts-dynamic-island/)).

**Short alerts (appear, then go away)**

- Face ID and Apple Pay confirmation. The island grows into a square ([MacRumors](https://www.macrumors.com/2022/09/08/iphone-14-pro-dynamic-island/)).
- Charging status and battery level; low-battery alert at 20% ([MacRumors](https://www.macrumors.com/2022/09/14/iphone-14-pro-low-battery-alerts-dynamic-island/)).
- AirPods and other accessories connecting, with battery level ([MacRumors](https://www.macrumors.com/how-to/use-dynamic-island-iphone-14-pro/)).
- Ring/Silent change, Focus change, AirPlay connection, AirDrop transfer, NFC interactions, car key lock and unlock, Apple Watch unlock, Shortcuts actions, Airplane Mode and no-data alerts, SIM alerts, Find My alerts ([MacRumors](https://www.macrumors.com/how-to/use-dynamic-island-iphone-14-pro/)).

**Ongoing system activities (stay while the thing runs)**

- Phone and VoIP calls: incoming call, then call duration ([MacRumors](https://www.macrumors.com/how-to/use-dynamic-island-iphone-14-pro/)).
- Now Playing audio. Compact shows a small artwork thumbnail on the left and a live waveform on the right; touch and hold shows playback controls ([Six Colors](https://sixcolors.com/post/2022/09/iphone-14-pro-review-no-phone-is-an-island/)).
- Timers. The Timer's smallest view shows the remaining time, not an icon ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).
- Maps directions, Voice Memos recording, AirDrop connection ([Apple Support](https://support.apple.com/guide/iphone/view-live-activities-in-the-dynamic-island-iph28f50d10d/ios)).
- Screen recording. A red circle; tap it, then tap stop ([Apple Support](https://support.apple.com/guide/iphone/take-a-screen-recording-iph52f6e1987/ios)).
- Personal Hotspot connection and SharePlay sessions ([MacRumors](https://www.macrumors.com/how-to/use-dynamic-island-iphone-14-pro/)).
- Flashlight. Tap the island to open a control for beam width and length ([Apple Support](https://support.apple.com/en-us/105001)).
- Microphone and camera privacy indicators ([MacRumors](https://www.macrumors.com/how-to/use-dynamic-island-iphone-14-pro/)). In Apple's own screenshot the orange microphone dot sits beside the island while a recording occupies it ([Apple Support image](https://ipcdn-web.apple.com/assets/v2/web/a4020aad-5dd1-4aeb-8c99-3c94fe8b823a)). Where the dot sits when the island is idle: not verified.
- Added later: Apple TV sports scores (16.2) ([Apple notes](https://support.apple.com/en-us/101566)); Safari downloads (18.2) ([Apple notes](https://support.apple.com/en-us/121161)); Fitness workouts and Wallet boarding passes (26) ([9to5Mac](https://9to5mac.com/2025/12/04/ios-26-made-live-activities-even-better-on-iphone-heres-whats-new/)); Reminders alarms (26.2) ([Apple notes](https://support.apple.com/en-us/123075)); Precision Finding with friends (27) ([MacRumors, from Apple's slide](https://www.macrumors.com/2026/06/10/apple-lists-250-changes-ios-27-and-more/)).
- Siri AI (iOS 27). "Swipe down from the top of the screen" on the island to start it ([Apple Support](https://support.apple.com/guide/iphone/turn-on-and-activate-siri-iph83aad8922/ios)). A beta hands-on says the answers appear in the same area ([MacRumors](https://www.macrumors.com/2026/06/10/ios-27-siri-ai-hands-on/)).

---

## 3. presentations and anatomy

An app must supply four presentations: compact, minimal, expanded and Lock Screen. The system builds every other appearance from these ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). The app does not set sizes; the system decides them ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)).

| Presentation | When it is used | Parts |
|---|---|---|
| Compact | One activity is running. | Two separate views: **leading** (left of the camera) and **trailing** (right). They must read as one piece of information ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). |
| Minimal | Several activities are running. | One is **attached** to the island. The other is **detached**, a separate circle or oval beside it, sized by its content ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). |
| Limited width (iOS 27) | Landscape, iPhone Duo, or iPhone 18 Pro with two or more activities ([Apple docs](https://developer.apple.com/documentation/swiftui/environmentvalues/isdynamicislandlimitedinwidth)). | Compact or minimal content cut down to fit "inside a 28pt-diameter circle". The trailing view may be left empty; the system then hides it ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). |
| Expanded | Touch and hold, or an alert update. | Four regions. **Center**: below the camera. **Leading** and **trailing**: beside the camera, wrapping below it. **Bottom**: below the other three. Leading and trailing get equal width by default; one region can be given priority and the full width ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)). |
| Lock Screen | Lock Screen on every iPhone and iPad. Also the banner on iPhones with no island. | A banner with a free layout, "similar to the expanded presentation" ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). |
| StandBy | iPhone charging on its side. | First the minimal view. A tap shows the Lock Screen presentation "scaled up by 2x to fill the screen". A custom background colour is extended to the whole screen. Night Mode tints it red ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). |
| Apple Watch | Top of the Smart Stack. | By default the compact leading and trailing views, combined. An app can supply a custom "small" layout ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). |
| CarPlay | CarPlay Dashboard. | Compact leading and trailing combined, or the custom small layout. Buttons and toggles are switched off ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). |
| Mac | Menu bar of a paired Mac. | Uses the "compact, minimal, and expanded presentations"; a click opens the app through iPhone Mirroring ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). A 2025 Apple session says selecting it shows the Lock Screen presentation ([WWDC25](https://developer.apple.com/videos/play/wwdc2025/278/)). The two statements differ. |

**Sizes Apple publishes, in points** ([HIG, Specifications](https://developer.apple.com/design/human-interface-guidelines/live-activities)):

| Screen (portrait) | Compact, each of leading and trailing | Minimal | Expanded | Lock Screen | Limited width |
|---|---|---|---|---|---|
| 430 × 932 | 62.33 × 36.67 | 36.67–45 wide × 36.67 | 408 × 84–160 | 408 × 84–160 | 28 × 28 |
| 393 × 852 | 52.33 × 36.67 | 36.67–45 wide × 36.67 | 371 × 84–160 | 371 × 84–160 | 28 × 28 |

- **Lock Screen height limit.** "The system may truncate a Live Activity if its height exceeds 160 points" ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)).
- **Whole island width per device.** The guideline version of December 2025 gave: compact or minimal, 250 pt on iPhone 14 Pro Max, 15 Plus, 15 Pro Max, 16 Plus, 16 Pro Max, 17 Pro Max and iPhone Air, and 230 pt on iPhone 14 Pro, 15, 15 Pro, 16, 16 Pro, 17 and 17 Pro. Expanded: 408 pt and 371 pt for the same two groups ([archived HIG, captured 4 Feb 2026](https://web.archive.org/web/20260204233053/https://developer.apple.com/tutorials/data/design/human-interface-guidelines/live-activities.json)). The October 2026 page dropped this table.
- **Corner radius.** The same archived version says: "The Dynamic Island uses a corner radius of 44 points, and its rounded corner shape matches the TrueDepth camera" ([archived HIG](https://web.archive.org/web/20260204233053/https://developer.apple.com/tutorials/data/design/human-interface-guidelines/live-activities.json)). The current page no longer states a number.
- **Idle island size.** Not published. By arithmetic from the archived numbers, 250 − 2 × 62.33 and 230 − 2 × 52.33 both give a camera region about 125.3 pt wide, and the compact height is 36.67 pt.
- **Concentric rule.** Rounded shapes inside must have "even, matching margins" to the edge. Use a shape that takes its radius from the container "instead of hard-coding a value" ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). An earlier version put it as: match the outer radius "by subtracting the margin" ([archived HIG 2024](https://web.archive.org/web/20241106173446/https://developer.apple.com/tutorials/data/design/human-interface-guidelines/live-activities.json)).
- **Margins.** Lock Screen: "The standard layout margin for Live Activities on the Lock Screen is 14 points" ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). Inside the island the system applies default content margins that an app can override per edge ([Apple docs](https://developer.apple.com/documentation/activitykit/creating-custom-views-for-live-activities)). The default value: not verified.
- **Other surfaces.** iPad Lock Screen: 500 × 84–160 on the 1366 × 1024 screen, 425 × 84–160 on the others. CarPlay: 240 × 78, 240 × 100, 170 × 78. Apple Watch Smart Stack: from 152 × 69.5 (40 mm) to 198 × 81.5 (49 mm Ultra 3 and 4). Mac: "Use the provided iOS dimensions" ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).
- **iPhone 18 Pro and iPhone Duo.** No separate figures published: not verified.

---

## 4. behaviour and gestures

**Gestures.** Tap opens the app at a matching screen; both halves of the compact view must lead to the same place ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). The rest changed in iOS 27:

| Action | iOS 16 to iOS 26 guide | iOS 27 guide |
|---|---|---|
| Expand | "Touch and hold the activity or swipe from the center to the right or left side" | "Touch and hold the activity" |
| Collapse | "Swipe from the right or left side toward the center" | "Swipe the expanded activity up" |
| Switch between two | "Swipe from one side or the other" | "Tap the activity you want to view" |
| More than two (iPhone 18 Pro) | not applicable | "Swipe across it to move between them" |

Sources: [iOS 26 guide](https://support.apple.com/guide/iphone/view-live-activities-in-the-dynamic-island-iph28f50d10d/26/ios/26), with the same wording back to the [iOS 16 guide](https://support.apple.com/guide/iphone/view-activities-in-the-dynamic-island-iph28f50d10d/16.0/ios/16.0), and the [iOS 27 guide](https://support.apple.com/guide/iphone/view-live-activities-in-the-dynamic-island-iph28f50d10d/ios).

- An Apple Support video from 2024 adds that swiping left or right until the activity disappears hides it, and swiping again brings it back ([Apple Support video](https://www.youtube.com/watch?v=srHDQ_lqLtE)). Whether this hide gesture still exists in iOS 27: not verified.
- Touch and hold gives "a bit of haptic feedback" ([Daring Fireball](https://daringfireball.net/2022/09/the_iphones_14_pro)). Apple's documents do not mention haptics.
- Some system items do not follow tap-opens-app. Tapping the screen-recording circle offers stop ([Apple Support](https://support.apple.com/guide/iphone/take-a-screen-recording-iph52f6e1987/ios)). Tapping the flashlight indicator opens its control ([Apple Support](https://support.apple.com/en-us/105001)).
- When you leave an app that has an activity, "the app swoops up into the Dynamic Island" ([WWDC23 design session](https://developer.apple.com/videos/play/wwdc2023/10194/)).

**Two activities at once.** In 2023: "The Dynamic Island displays up to two live activities at a time." One is attached, one detached, both minimal ([WWDC23](https://developer.apple.com/videos/play/wwdc2023/10184/)). On iPhone 18 Pro the two are drawn as compact views with reduced width instead: "iPhone 18 Pro displays two simultaneous Live Activities in the Dynamic Island" ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)).

**Three or more.**

- Apple's press and support pages say iPhone 18 Pro shows up to three ([Apple Newsroom](https://www.apple.com/newsroom/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/)). The guideline says a second "(and third, when supported)" minimal view appears "on one or both sides" ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). MacRumors, citing a code explorer, reports that the third slot "is only ever a system activity" ([MacRumors](https://www.macrumors.com/2026/10/05/iphone-18-pro-three-live-activities-dynamic-island/)). Apple has not confirmed that.
- Which apps win: "the system chooses which Live Activities are visible" ([WWDC23](https://developer.apple.com/videos/play/wwdc2023/10184/)). The Verge calls it "an internal priority list" ([The Verge](https://www.theverge.com/23351948/apple-iphone-14-pro-review)). The rule across apps: not verified, because Apple has not published it.
- Inside one app the rule is published. The activity with the highest relevance score takes the island. With equal or missing scores, the one started first takes it. The score also orders the app's activities on the Lock Screen ([Apple docs](https://developer.apple.com/documentation/activitykit/activitycontent/relevancescore)). The default score is zero ([WWDC23](https://developer.apple.com/videos/play/wwdc2023/10184/)).
- Apple's advice to apps: use one activity that "rotates through events" instead of several ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)); "consider ticking between the display of them" ([WWDC23 design session](https://developer.apple.com/videos/play/wwdc2023/10194/)).
- There is a device limit on running and scheduled activities, but "the exact number may depend on a variety of factors" ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)).

**How alerts interrupt.**

- An app can mark an update as an alert. It then lights the screen, plays the notification sound by default and shows the expanded presentation, or a banner on phones without an island ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). On Apple Watch the alert uses a title and body text instead ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)).
- The expanded presentation "appears briefly for Live Activity updates" ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)). The length of time: not verified.
- How system alerts such as Face ID or charging take over while a Live Activity is showing, and for how long: not verified. Apple does not document it.

**Time limits and ending.**

- An activity can run for up to eight hours. Then the system ends it and removes it from the island at once. It can stay on the Lock Screen for up to four more hours, so twelve hours at most ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)).
- An ended activity leaves the island and CarPlay immediately. On the Lock Screen, Mac menu bar and Watch it stays up to four hours unless the app sets a shorter time; Apple suggests "15 to 30 minutes" in most cases ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).
- A person can remove an activity from the Lock Screen at any time; that does not cancel the underlying task ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)). A person can also turn Live Activities off per app in Settings ([Apple Support](https://support.apple.com/guide/iphone/access-features-from-the-lock-screen-iphcd5c65ccf/ios)).
- Stale date: an optional time after which the content counts as out of date; the view can then say so ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)).

**Starting.** An app starts an activity while it is in the foreground, and "only ... after discrete user action" ([WWDC23](https://developer.apple.com/videos/play/wwdc2023/10184/)). It can also be started by a server push, which must include an alert so the person is not surprised ([Apple docs](https://developer.apple.com/documentation/activitykit/starting-and-updating-live-activities-with-activitykit-push-notifications)), or be scheduled for a date ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)). The "transient" style opens straight into the larger presentation and ends when the person locks the phone, collapses it or taps outside the island ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)).

**Update budgets.**

- "The system allows for a certain budget of ActivityKit push notifications per hour." Low-priority pushes do not count against it. High-priority pushes do, and can be throttled. An app can ask for a higher budget, and the person can switch that off ([Apple docs](https://developer.apple.com/documentation/activitykit/starting-and-updating-live-activities-with-activitykit-push-notifications)). The numbers: not verified.
- Low-priority updates "are delivered opportunistically" to save battery ([WWDC23 push session](https://developer.apple.com/videos/play/wwdc2023/10185/)).
- All data for one activity is capped at 4 KB. The activity cannot use the network or location itself; the app or a push must feed it ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)).
- Guideline: "Update a Live Activity only when new content is available" ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).

**Interactivity.**

- Since iOS 17: "Live Activities can include buttons or toggles in the expanded and the Lock Screen presentation" ([Apple docs](https://developer.apple.com/documentation/widgetkit/adding-interactivity-to-widgets-and-live-activities)). Each control runs an App Intent ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)). Compact and minimal views only link into the app ([Apple docs](https://developer.apple.com/documentation/activitykit/launching-your-app-from-a-live-activity)).
- Before iOS 17, Apple said Live Activities "don't support interactive buttons or other controls" ([Apple Q&A 2023](https://developer.apple.com/news/?id=qpqf1gru)).
- Limits: controls are inactive on a locked phone until it is unlocked. A control "should do more than open the app". A button does not stay pressed, so on/off needs a toggle ([Apple docs](https://developer.apple.com/documentation/widgetkit/adding-interactivity-to-widgets-and-live-activities)). Controls do nothing in CarPlay ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)).
- Guidance: only for "essential functionality", and "prefer limiting it to a single element" ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).
- Not allowed: ads or promotions ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)); a custom background in the island ([Apple docs](https://developer.apple.com/documentation/activitykit/creating-custom-views-for-live-activities)); animations longer than two seconds ([Apple docs](https://developer.apple.com/documentation/widgetkit/animating-data-updates-in-widgets-and-live-activities)).

---

## 5. motion

**What Apple says about the island's own motion.**

- "Inspired by biological form and motion, the Dynamic Island is designed to feel like a living organism, with a deliberate elasticity." It can "grow horizontally" to compact and "bloom into a larger Expanded view" ([WWDC23 design session](https://developer.apple.com/videos/play/wwdc2023/10194/)).
- It is "fluidly expanding into different shapes" ([Apple Newsroom 2022](https://www.apple.com/newsroom/2022/09/apple-debuts-iphone-14-pro-and-iphone-14-pro-max/)).
- Craig Federighi traces it to iPhone X: "an animation system that felt very physical and very direct". Alan Dye says the turning point was size, not only width: "we started to play with scale, and that unlocked a lot for us" ([Cool Hunting interview](https://coolhunting.com/tech/apples-alan-dye-and-craig-federighi-on-dynamic-island/)).
- Apple's stated goal: make people "forget that there is static physical hardware" ([MacRumors, Axis interview](https://www.macrumors.com/2022/10/02/iphone-14-pro-dynamic-island-interview/)).

**What observers describe.**

- It splits into "a small pill on the left and a circle on the right" for two activities ([MacRumors](https://www.macrumors.com/2022/09/08/iphone-14-pro-dynamic-island/)).
- It will "bump against other interface elements, like the time, and shake" ([Six Colors](https://sixcolors.com/post/2022/09/iphone-14-pro-review-no-phone-is-an-island/)).
- An app thrown toward it keeps "the momentum and angle at which it was thrown". On tap, the app slides out from under the island. If the island is already expanded, the app opens from its icon or from the right instead ([Rauno Freiberg](https://rauno.me/craft/interaction-design)).
- Apple built "a new dynamic subpixel antialiasing system" for its edges ([The Verge](https://www.theverge.com/23351948/apple-iphone-14-pro-review)).

**How the merge is drawn.** "Apple hasn't published how the Dynamic Island is drawn." The two standard ways to get a liquid join are blur plus an alpha threshold (metaballs), and distance fields with a smooth minimum ([Preet Suthar](https://preetsuthar.me/writing/how-shapes-melt-into-each-other)). An Android Compose rebuild used blur plus a threshold shader, which needs Android 13 ([sinasamaki](https://www.sinasamaki.com/dynamic-island/)). Apple's spring values and durations for the island: not verified. Apple's general position since iOS 17 is that springs are "the default animation in SwiftUI" ([WWDC23 "Animate with springs"](https://developer.apple.com/videos/play/wwdc2023/10158/)).

**Rules for motion inside a Live Activity.**

- "Animations in widgets and Live Activities have a maximum duration of two seconds" ([Apple docs](https://developer.apple.com/documentation/widgetkit/animating-data-updates-in-widgets-and-live-activities)).
- Defaults: text changes with a blurred transition, images and symbols with a content transition, and added or removed views fade. Timer text can use a numeric countdown transition ([Apple docs](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)). Apple's own example adds a spring of 0.2 seconds to a number change ([Apple docs](https://developer.apple.com/documentation/widgetkit/animating-data-updates-in-widgets-and-live-activities)).
- On iOS 16 the system ignored an app's animation settings and used its own timing ([Apple docs](https://developer.apple.com/documentation/widgetkit/animating-data-updates-in-widgets-and-live-activities)).
- No animation runs on an Always-On display with reduced brightness ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).
- Use motion to point at what changed. When the layout changes, move existing elements to their new places "rather than removing and animating them back in". Avoid overlaps: in a list, move the one row that changes place and fade the rest ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).
- If one update changes many views, switch animation off for the less important ones ([Apple docs](https://developer.apple.com/documentation/widgetkit/animating-data-updates-in-widgets-and-live-activities)).
- Alert animation: the island grows to the expanded view. "Make sure to emphasize the information that caused the alert" during that transition ([WWDC23 design session](https://developer.apple.com/videos/play/wwdc2023/10194/)).

**What iOS 26 Liquid Glass changed.**

- Liquid Glass is a translucent material that "behaves like glass in the real world" and applies to controls, the Lock Screen, notifications and Control Center ([Apple Newsroom 2025](https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/)).
- Apple's current pages still say the island is black: "You can't change the background color of Live Activities in the Dynamic Island" ([Apple docs](https://developer.apple.com/documentation/activitykit/creating-custom-views-for-live-activities)). Any glass treatment of the island itself: not verified.
- A reviewer reads Liquid Glass as building on the fluid animation "that started with the iPhone X and later, including the Dynamic Island". He also notes that glass elements blend into one shape when they come close to each other ([MacStories](https://www.macstories.net/stories/ios-and-ipados-26-the-macstories-review/6/)).
- Around it: the Lock Screen clock resizes "as notifications and Live Activities appear" ([Apple iOS 26 notes](https://support.apple.com/en-us/123075)). iOS 27 added a slider "from ultra-clear to fully tinted" ([Apple iOS 27 notes](https://support.apple.com/en-us/149076)).

---

## 6. visual language

**Colour.**

- "Live Activities in the Dynamic Island use a black opaque background." Apps cannot change it in compact, minimal or expanded ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).
- Text is white by default ([Apple docs](https://developer.apple.com/documentation/activitykit/creating-custom-views-for-live-activities)). Apple asks for "bold colors for text and objects" so each activity is recognisable and distinct from others ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).
- Key line: on a dark background "a key line appears around the Dynamic Island to distinguish it from other content". The app picks its tint to match its content ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). Apple's API text calls it "a subtle tint color" ([Apple docs](https://developer.apple.com/documentation/widgetkit/dynamicisland)).
- Only the Lock Screen presentation may have a custom background. It needs enough contrast in Dark Mode, on a dimmed Always-On display and in StandBy Night Mode ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).

**Type.** "Use large, heavier-weight text — a medium weight or higher. Use small text sparingly" ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). Apple's 2026 sample sets the timer in monospaced digits with a fixed maximum width ([WWDC26 sample code](https://developer.apple.com/videos/play/wwdc2026/223/)).

**Icons and shapes.**

- Apple recommends "extra rounded, thicker shapes" ([WWDC23 design session](https://developer.apple.com/videos/play/wwdc2023/10194/)).
- Everything is concentric with the island: even margins all round, nothing "poking into the rounded shape" ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).
- For a non-round object, blur it and check that the blurred blob sits concentric with the border ([WWDC23 design session](https://developer.apple.com/videos/play/wwdc2023/10194/)).
- To separate a block, use "an inset container shape or use a thick line". "Don't draw content all the way to the edge" ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).
- "If you include a logo mark, display it without a container. ... Don't use the entire app icon" ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).

**What goes in each state.**

- Compact: "dynamic, up-to-date information that's essential", for example two team logos and the score. "Keep content as narrow as possible and ensure it's snug against the TrueDepth camera." Keep the two sides balanced; use "shortened units or less precise data" ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).
- Minimal: "display updated information rather than just a logo", while staying recognisable ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). Apple's 2026 sample uses "a circular gauge showing the time remaining" ([WWDC26](https://developer.apple.com/videos/play/wwdc2026/223/)).
- Limited width: "a short abbreviation or graphic representation instead of a full text string" ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).
- Expanded: "an enlarged version of the compact or minimal presentation", with elements in the same relative places and content wrapped tightly around the camera ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). Avoid a "forehead" of empty space at the top ([WWDC23 design session](https://developer.apple.com/videos/play/wwdc2023/10194/)). An earlier guideline: make it either short and clearly a capsule, or tall and clearly a rounded rectangle. "Avoid an in-between height" ([archived HIG 2024](https://web.archive.org/web/20241106173446/https://developer.apple.com/tutorials/data/design/human-interface-guidelines/live-activities.json)).
- Lock Screen: "Don't replicate notification layouts." Change the height as the amount of information changes ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).
- Avoid everywhere: ads, sensitive information, and elements in the app that "draw attention to the Dynamic Island" ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).

**Accessibility.**

- Add an accessibility label to each view in each presentation. When an image carries status, update its label when the status changes ([Apple docs](https://developer.apple.com/documentation/activitykit/adding-accessible-descriptions-to-widgets-and-live-activities)).
- The guideline's legibility rules cover weight, size and contrast in Dark Mode, on a dimmed Always-On display and in StandBy Night Mode ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)).
- The system does not rely on colour alone for the microphone indicator: with Differentiate Without Color on, the orange dot becomes an orange square ([Apple Support](https://support.apple.com/en-us/108331)).
- What Reduce Motion does to the island's own animation: not verified.

---

## 7. principles apple states

From the designers ([WWDC23 "Design dynamic Live Activities"](https://developer.apple.com/videos/play/wwdc2023/10194/)):

- Purpose: "a unified home for the various alerts and indicators of activity".
- Each item has its own look and motion "while still feeling like a family together".
- Compact is information, not a shortcut: "Instead of just being a static link back to the app, It's meant to be informational".
- Economy: "as narrow as possible with no wasted space".
- Fit: "the way things fit inside it is absolutely critical".
- Expanded: "It should sort of feel like there's a tiny version of your app living in this space."
- Minimal: "Avoid reverting to purely just a logo here".
- It is a layer above apps: "Apps shouldn't draw UI that points to the island or interacts with it."

From the guideline ([HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)):

- "Offer Live Activities for tasks and events that have a defined beginning and end."
- "Focus on important information that people need to see at a glance."
- "Don't use a Live Activity to display ads or promotions."
- "Update a Live Activity only when new content is available."
- "Alert people only for essential updates that require their attention."
- "Always end a Live Activity immediately when the task or event ends".
- "Maintain the relative placement of elements to create a coherent layout between presentations."

From Apple engineers: treat the island "purely as a canvas of foreground view elements" ([Apple Q&A 2023](https://developer.apple.com/news/?id=qpqf1gru)). "Keep it simple and show additional details on your app" ([WWDC23](https://developer.apple.com/videos/play/wwdc2023/10184/)).

---

## 8. criticisms and known weak spots

- **Tap and hold are the wrong way round.** Tapping opens the app; holding opens the small view. "This feels exactly backwards to me" ([The Verge](https://www.theverge.com/23351948/apple-iphone-14-pro-review)). Six Colors agrees ([Six Colors](https://sixcolors.com/post/2022/09/iphone-14-pro-review-no-phone-is-an-island/)). Two years on: "I accidentally do this all the time" ([tempertemper](https://www.tempertemper.net/blog/apple-youre-doing-the-dynamic-island-wrong)).
- **Top of the screen.** At launch it did not work with Reachability; iOS 16.1 fixed that ([Apple iOS 16 notes](https://support.apple.com/en-us/101566)). A press aimed at it can land on the status bar above and scroll the page to the top ([Pixel Envy](https://pxlnv.com/blog/iphone-usability-regressions/)).
- **Fussy gestures and no way back.** Sideways swipes trigger by accident. After hiding an activity, "I do not know how I can restore it". Media controls disappear a few seconds after pausing ([Pixel Envy](https://pxlnv.com/blog/iphone-usability-regressions/)).
- **It draws the eye.** "Unlike the notch, which disappeared in use, the Dynamic Island begs you to look at it" ([The Verge](https://www.theverge.com/23351948/apple-iphone-14-pro-review)). It is "constantly shifting" and sits lower than the notch did ([iMore](https://www.imore.com/iphone/a-year-with-dynamic-island-on-iphone-14-pro-a-notch-by-any-other-name)). The moving audio waveform read as a distraction at first ([Six Colors](https://sixcolors.com/post/2022/09/iphone-14-pro-review-no-phone-is-an-island/)).
- **Often empty; usefulness depends on apps.** A year in, one reviewer used it "once or twice a week" and called it "a promising failure" ([Android Authority](https://www.androidauthority.com/apple-iphone-dynamic-island-failure-3355250/)). The Verge's later view: "never really meant to be a destination in itself", and often overshadowed by the always-on display ([The Verge 2023](https://www.theverge.com/23864716/iphone-15-dynamic-island-live-activities-wonderlust)).
- **It hides other things.** It can hide the mobile network type while audio plays; early on it vanished in landscape ([Michael Tsai roundup](https://mjtsai.com/blog/2022/10/11/the-dynamic-island/)). It could cover content in apps that were not updated; in bright light the sensors show and the illusion breaks ([The Verge](https://www.theverge.com/23351948/apple-iphone-14-pro-review)).
- **A small value can be misread.** Uber needed several attempts so the drop-off time "wasn't going to be mistaken with the system clock" ([Uber](https://www.uber.com/us/en/blog/live-activity-on-ios/)).
- **Limits.** At most two activities at once until the iPhone 18 Pro ([MacRumors](https://www.macrumors.com/how-to/use-dynamic-island-iphone-14-pro/)). On iPhone 18 Pro the third is reported to be system-only ([MacRumors](https://www.macrumors.com/2026/10/05/iphone-18-pro-three-live-activities-dynamic-island/)).
- **Current bug.** In iOS 27, 27.1 and 27.2 an app's empty trailing view is not hidden when width is limited, so the island comes out too tall, worst on iPhone Duo. Apple's own Maps avoids it by not using the public API ([Christian Selig](https://christianselig.com/2026/10/ios-27-dynamic-island-bug/)).

A positive view, for balance: it "reduces complexity while adding utility" ([Daring Fireball](https://daringfireball.net/2022/09/the_iphones_14_pro)).

---

## 9. third-party usage

**Common categories.** Apple names sports, ridesharing, delivery tracking and live workouts ([WWDC23 design session](https://developer.apple.com/videos/play/wwdc2023/10194/)). Roundups add flights, public transport, parking, cooking timers, weather and music ([MacRumors](https://www.macrumors.com/2022/11/22/iphone-apps-with-useful-live-activities/); [MacStories](https://www.macstories.net/reviews/ios-16-1-and-apps-with-live-activities-the-macstories-roundup-part-1/)). Later: food delivery and file uploads ([9to5Mac](https://9to5mac.com/2024/11/05/live-activities-are-one-of-apples-best-features-and-they-keep-getting-better/)).

**Examples.**

| App | Compact | Minimal | Expanded |
|---|---|---|---|
| Flighty (flights) | Before departure: countdown ("45m") on the left, gate ("A10") on the right. After pushback: progress bars and counters. | After pushback, "a simple circular chart that tracks your flight's duration". | Flight number, seat, both airports with times, terminal, status, "Departs Gate in 45m", gate. |
| Citymapper (transit) | Line or walking icon on the left, countdown ("2 min", "Now") on the right. | The line or walking icon alone. | One instruction: "1 stop to Montgomery · 2 min", "Get off now at Montgomery", or a turn with its distance. |
| SmartGym (workouts) | Dumbbell icon on the left, a timer ("00:27") on the right. | Not verified. | Exercise picture and name, set dots (1, 2, 3), a large timer ring ("27"). |
| Uber (rides) | Wordmark on the left. On the right, by phase: nothing, "8 min", "1 min", the driver's photo on arrival, then the drop-off time. | Not verified. | Not verified. Lock Screen: "Pickup in 2 min", plate and car, driver photo, progress bar. |
| CARROT Weather | Type of precipitation and when it arrives. | Not verified. | A graph of intensity and duration. |
| Crouton, Pestle (cooking) | Timer. Pestle shows up to two, one each side. Crouton shows the second when the first ends. | Not verified. | Recipe thumbnail, step controls. |

Sources: Flighty, Citymapper and SmartGym from Apple's developer article and its images ([Apple Developer](https://developer.apple.com/news/?id=mis6swzt)); Uber from its engineering post ([Uber](https://www.uber.com/us/en/blog/live-activity-on-ios/)); CARROT Weather, Crouton and Pestle from [MacStories](https://www.macstories.net/reviews/ios-16-1-and-apps-with-live-activities-the-macstories-roundup-part-1/).

**What the makers say.**

- Citymapper dropped turn-by-turn detail: "We didn't want it to get in your way." SmartGym dropped heart rate and calories: "I had to focus on staying out of the way." Flighty copied airport departure boards, "one line per flight" ([Apple Developer](https://developer.apple.com/news/?id=mis6swzt)).
- Uber ranked content before drawing anything: first the time to pickup or destination, then the car and driver, then overall progress. It reports 2.26% fewer driver cancellations and 2.13% fewer rider cancellations at pickup ([Uber](https://www.uber.com/us/en/blog/live-activity-on-ios/)).
- A decorative use: Pixel Pals keeps a pixel pet living in the island ([MacStories](https://www.macstories.net/reviews/ios-16-1-and-apps-with-live-activities-the-macstories-roundup-part-1/)).

---

## 10. lessons for a 136 × 54 dp pill with a 324 × 232 dp panel

**This whole section is the research agent's inference. It is not sourced fact.** It applies sections 1 to 9. It treats iOS points and Android dp as roughly the same size, which is an assumption. What dotflo's mock does about these points, and where the owner decided otherwise, is in `docs/live-pill-research.md`.

**How the pill compares.** The island's compact content is two slots of 52–62 × 37 pt split by the camera. The pill is one unbroken 136 × 54 area, a little wider than both slots together and about 1.5 times as tall. The panel is narrower than the expanded island (371–408 pt) and taller than its 160 pt cap.

**What to show in the smallest state.**

1. One glyph plus one live value, read as one thing. A logo alone fails Apple's rule.
2. Budget the characters. With a 5 × 7 dot font, one dot between characters and about 11 dp side margins, the pill holds about 9 characters at a 2 dp dot pitch and about 6 at 3 dp (the agent's arithmetic). With a glyph, that leaves 4 to 7 characters. Android's own status chip shows its text in full only under 7 characters, in a chip at most 96 dp wide ([Android docs](https://developer.android.com/develop/ui/views/notifications/live-update)). Write to that: "8 MIN", "12:34", "2-1", "45%".
3. Use less precision before smaller dots. Drop seconds until the last minute or two. Shorten units.
4. Design a fallback for values that do not fit: glyph plus a ring or bar and no text. This is Apple's 28 pt case.
5. Keep the pill's outer size fixed. The island may grow sideways because it floats over the status bar. A pill in a dock would push icons. A dot matrix is fixed-pitch, so numbers will not jitter.
6. Make a value hard to confuse with the clock. A bare time looks like the time of day. Add a unit, a glyph or a different form.
7. Decide the idle state on purpose. The island's most repeated complaint after the gestures is that it sits empty. Either show something true and quiet, or let the pill shrink. Do not animate to look busy.

**Several live things at once.**

1. One winner in the pill. Splitting 136 dp in two leaves each half about 3 or 4 characters with its glyph included (the agent's arithmetic). That is too little for a dot matrix.
2. Publish a simple order and let the user override it. Apple's hidden order is a source of confusion. A workable order: things that need the user soon (a call, a timer about to end, a ride arriving) before passive progress (music, a download). For ties, the one started first, as Apple does inside one app.
3. Show that more exist with one small mark, such as a count or a second dot. That is the job Apple's detached circle does.
4. Switch inside the panel, not by swiping the pill. Sideways swipes on the island misfire, and in a launcher a sideways swipe near the dock usually changes the home page (an assumption about launchers).
5. For several items of one kind, rotate slowly or show the nearest deadline. Apple recommends rotating; Crouton shows the next timer when the first ends.

**How to expand.**

1. Tap opens the panel. Hold, or a clear button in the panel, opens the app. This is the opposite of Apple and matches what reviewers asked for. Some of Apple's own system items already behave this way.
2. Grow the panel out of the pill. Keep the glyph and the value in the same relative places so the panel reads as the pill, enlarged.
3. Move the shape with a spring. Change values with a short numeric transition. Keep every content change far under Apple's two-second cap. Move existing elements; do not fade everything out and in.
4. Use two panel heights: a short one for a single value and the full 232 dp for controls. Avoid in-between heights. Size the panel to the content.
5. Put the essence in the panel plus one or two controls that matter: pause, cancel, skip, call. More is the app's job.
6. Always give a visible way back: tap outside, or swipe the panel toward the pill. If the panel opened by itself for an alert, close it by itself.
7. Open by itself only for changes the user must act on. Routine changes update the pill in place. Do not also send a notification for the same change.

**Visual rules worth borrowing.**

1. One container colour for every source. Colour belongs to the dots and glyph. One accent per kind of activity helps recognition.
2. A thin tinted border when the wallpaper behind the dock is dark.
3. Concentric geometry. A 54 dp tall pill has 27 dp ends. Inner radius equals outer radius minus margin. Keep the dot grid inside an even margin so no dot is clipped by the round ends.
4. Thicker strokes and at least 7 dot rows for digits.

**What not to do.**

- No ads, tips or promotions. No sensitive text such as codes or message content; a home screen is visible to people nearby.
- No constant motion. Animate on change only. Stop on battery saver and when the system asks for reduced motion.
- No stale value that still looks live. Mark it, then remove it. End an activity when its task ends and cap how long anything may stay.
- No hide gesture without a visible undo.
- No expand gesture that starts as an upward swipe from the bottom edge. With Android gesture navigation that swipe belongs to the system (an assumption, not sourced).
- No other part of the launcher pointing at the pill.
- No reliance on colour alone for state.

**One platform note.** Android's own equivalent is Live Updates. Google's rule for them is "ongoing, user-initiated, and time-sensitive", and it lists ads, chat messages and upcoming calendar events as wrong uses ([Android docs](https://developer.android.com/develop/ui/views/notifications/live-update)). That is a sound filter for what may enter the pill.

---

## images worth looking at

Each URL returned an image when checked on 20 December 2026.

**States, from Apple**

1. https://developer.apple.com/tutorials/images/com.apple.HIG/type-compact@2x.png — Diagram: compact, with leading side and trailing side marked.
2. https://developer.apple.com/tutorials/images/com.apple.HIG/type-minimal@2x.png — Diagram: two activities, "Minimal (attached)" and "Minimal (detached)".
3. https://developer.apple.com/tutorials/images/com.apple.HIG/type-expanded~dark@2x.png — Diagram: expanded presentation.
4. https://developer.apple.com/tutorials/images/com.apple.activitykit/live-activity-dynamic-island@2x.png — One delivery activity in three states: Lock Screen, compact (bag icon, "8min"), expanded (items, courier, ETA, contact button).
5. https://developer.apple.com/tutorials/images/com.apple.activitykit/minimal-view@2x.png — Two apps in the minimal presentation.
6. https://developer.apple.com/tutorials/images/com.apple.activitykit/expanded-layout@2x.png — Expanded regions: leading, center, trailing, bottom.
7. https://developer.apple.com/tutorials/images/com.apple.HIG/live-activity-lock-screen@2x.png — Lock Screen presentation.
8. https://developer.apple.com/tutorials/images/com.apple.HIG/live-activity-notch@2x.png — Banner on an iPhone without the island.
9. https://developer.apple.com/tutorials/images/com.apple.HIG/live-activity-standby-default-outline@2x.png — StandBy: Lock Screen presentation scaled 2x.
10. https://developer.apple.com/tutorials/images/com.apple.HIG/live-activity-watch-default-implementation~dark@2x.png — Apple Watch Smart Stack default, built from the compact views.

**Design rules, from Apple**

11. https://developer.apple.com/tutorials/images/com.apple.HIG/live-activities-text-correct-size@2x.png — Correct: heavier, legible text.
12. https://developer.apple.com/tutorials/images/com.apple.HIG/live-activities-rounded-shapes~dark@2x.png — A round element in the corner, concentric with the island's corner; a red band marks the even margin.
13. https://developer.apple.com/tutorials/images/com.apple.HIG/live-activities-margins~dark@2x.png — An expanded example with a red band marking even margins around the content.
14. https://developer.apple.com/tutorials/images/com.apple.HIG/live-activities-separating-content-pill@2x.png — Correct: a block grouped in an inset rounded shape.
15. https://developer.apple.com/tutorials/images/com.apple.HIG/live-activities-unbalanced-content@2x.png — Wrong: compact view too wide and unbalanced.
16. https://developer.apple.com/tutorials/images/com.apple.HIG/live-activities-balanced-content~dark@2x.png — Correct: compact content snug to the camera.
17. https://developer.apple.com/tutorials/images/com.apple.HIG/live-activities-layout-incorrect~dark@2x.png — Wrong: expanded view with empty space beside the camera.
18. https://developer.apple.com/tutorials/images/com.apple.HIG/live-activities-layout-correct@2x.png — Correct: expanded view using the space beside the camera.

**System alerts and system activities**

19. https://ipcdn-web.apple.com/assets/v2/web/a4020aad-5dd1-4aeb-8c99-3c94fe8b823a — Apple Support: a Voice Memos recording in the island (waveform, "0:10"), orange microphone dot beside it.
20. https://images.macrumors.com/t/wnh-9bhym2vQRWwtD8C-WCHP5q4=/400x0/article-new/2022/09/iPhone-14-Pro-Low-Battery.jpg?lossy — Low-battery system alert in the island (small photo).
21. https://9to5mac.com/wp-content/uploads/sites/6/2024/06/iphone-flashlight-ios-18-ui.jpg?quality=82&strip=all&w=1600 — iOS 18 flashlight control: the island grown into a tall rounded rectangle.
22. https://www.apple.com/newsroom/videos/iphone-14-pro-dynamic-island-face-id/posters/Apple-iPhone-14-Pro-iPhone-14-Pro-Max-Dynamic-Island-demo-02-220907.jpg.large_2x.jpg — First frame of Apple's Face ID and Apple Pay demo. The motion is in the video: https://www.apple.com/newsroom/videos/iphone-14-pro-dynamic-island-face-id/large_2x.mp4

**iPhone 18 Pro, iPhone Duo, CarPlay**

23. https://images.macrumors.com/t/htmWRPAnmi9Kwv7Ccrb7bPmOEi4=/400x0/article-new/2026/09/iphone-18-pro-dynamic-island-live-activity.jpg?lossy — Three Live Activities at once on iPhone 18 Pro (small image).
24. https://www.apple.com/newsroom/videos/2026/autoplay/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/apple-iphone-18-pro-dynamic-island/posters/Apple-iPhone-18-Pro-Dynamic-Island-260909.jpg.large_2x.jpg — The smaller idle island on iPhone 18 Pro. Video: https://www.apple.com/newsroom/videos/2026/autoplay/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/apple-iphone-18-pro-dynamic-island/large_2x.mp4
25. https://christianselig.com/2026/10/ios-27-dynamic-island-bug/apple-maps.png — iPhone Duo: vertical island on the right edge with a Maps glyph, status items stacked below.
26. https://9to5mac.com/wp-content/uploads/sites/6/2025/06/Apple-WWDC25-iOS-26-CarPlay-Live-Activities-250609_big.jpg.large_2x.jpg?quality=82&strip=all — CarPlay Dashboard with a flight Live Activity (Apple press image).

**Third-party examples**

27. https://devimages-cdn.apple.com/wwdc-services/articles/images/586703A0-AAF1-4A10-9463-9FF7B94A3022/2048.png — Flighty: compact, expanded and Lock Screen.
28. https://devimages-cdn.apple.com/wwdc-services/articles/images/15C18923-7669-471A-9423-BDCEDB351676/2048.png — Citymapper in three trip phases: Lock Screen, compact with minimal, expanded.
29. https://devimages-cdn.apple.com/wwdc-services/articles/images/C961BCFA-CC37-4014-B8C9-01D59DF9155A/2048.png — SmartGym: idle island, compact (icon and "00:27"), expanded.
30. https://tb-static.uber.com/prod/udam-assets/ec905a70-256e-4a25-a68b-dcf6c994e609.jpeg — Uber: the compact island in five trip phases.

---

## not verified

1. The size of the idle island on any model, and every island measurement for iPhone 18 Pro and iPhone Duo.
2. The current corner radius. The 44 pt figure and the 230 and 250 pt widths come from an archived guideline and were removed in October 2026.
3. Spring values, durations and the drawing method of the island's own morph, merge and split.
4. The rule that decides which app's activity gets the island when several apps compete.
5. How system alerts take over from a running Live Activity, and for how long.
6. How long the expanded view stays open after an alert.
7. The push update budget in numbers, and the maximum number of simultaneous activities.
8. The default content margins inside the island.
9. Whether Liquid Glass changed the island's own material, and whether Lock Screen Live Activities use glass by default.
10. Whether the sideways swipe that hides an activity still exists in iOS 27, and what "Tap the activity you want to view" does when a tap also opens the app.
11. Apple's "two" (developer page) versus "three" (press and support) for iPhone 18 Pro. Only a MacRumors report explains the gap.
12. Where the privacy dot sits when the island is idle. What Reduce Motion does to the island. Haptics, beyond one reviewer's remark.
13. The minimal and expanded states of Uber, and the minimal state of SmartGym, CARROT Weather, Crouton and Pestle.
14. The list in section 2 as a complete list.

---

## sources

**Apple: guidelines and developer documentation**

- Human Interface Guidelines, Live Activities (changed 13 Oct 2026): https://developer.apple.com/design/human-interface-guidelines/live-activities
- Same page, archived data, version of Dec 2025 (captured 4 Feb 2026): https://web.archive.org/web/20260204233053/https://developer.apple.com/tutorials/data/design/human-interface-guidelines/live-activities.json
- Same page, archived data, 2024 (captured 6 Nov 2024): https://web.archive.org/web/20241106173446/https://developer.apple.com/tutorials/data/design/human-interface-guidelines/live-activities.json
- ActivityKit overview: https://developer.apple.com/documentation/activitykit
- Displaying live data with Live Activities: https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities
- Starting and updating Live Activities with ActivityKit push notifications: https://developer.apple.com/documentation/activitykit/starting-and-updating-live-activities-with-activitykit-push-notifications
- Creating custom views for Live Activities: https://developer.apple.com/documentation/activitykit/creating-custom-views-for-live-activities
- DynamicIsland: https://developer.apple.com/documentation/widgetkit/dynamicisland
- DynamicIslandExpandedRegion: https://developer.apple.com/documentation/widgetkit/dynamicislandexpandedregion
- isDynamicIslandLimitedInWidth: https://developer.apple.com/documentation/swiftui/environmentvalues/isdynamicislandlimitedinwidth
- Animating data updates in widgets and Live Activities: https://developer.apple.com/documentation/widgetkit/animating-data-updates-in-widgets-and-live-activities
- Adding interactivity to widgets and Live Activities: https://developer.apple.com/documentation/widgetkit/adding-interactivity-to-widgets-and-live-activities
- Adding accessible descriptions: https://developer.apple.com/documentation/activitykit/adding-accessible-descriptions-to-widgets-and-live-activities
- Launching your app from a Live Activity: https://developer.apple.com/documentation/activitykit/launching-your-app-from-a-live-activity
- relevanceScore: https://developer.apple.com/documentation/activitykit/activitycontent/relevancescore
- request(attributes:content:pushType:style:): https://developer.apple.com/documentation/activitykit/activity/request%28attributes:content:pushtype:style:%29
- NSSupportsLiveActivitiesFrequentUpdates: https://developer.apple.com/documentation/bundleresources/information-property-list/nssupportsliveactivitiesfrequentupdates
- ActivityKit updates: https://developer.apple.com/documentation/updates/activitykit

**Apple: WWDC sessions and developer news**

- Design dynamic Live Activities (WWDC23): https://developer.apple.com/videos/play/wwdc2023/10194/
- Meet ActivityKit (WWDC23): https://developer.apple.com/videos/play/wwdc2023/10184/
- Update Live Activities with push notifications (WWDC23): https://developer.apple.com/videos/play/wwdc2023/10185/
- Animate with springs (WWDC23): https://developer.apple.com/videos/play/wwdc2023/10158/
- Bring your Live Activity to Apple Watch (WWDC24): https://developer.apple.com/videos/play/wwdc2024/10068/
- What's new in widgets (WWDC25): https://developer.apple.com/videos/play/wwdc2025/278/
- Live Activities essentials (WWDC26): https://developer.apple.com/videos/play/wwdc2026/223/
- Spotlight on: The Dynamic Island (28 Oct 2022): https://developer.apple.com/news/?id=mis6swzt
- 10 questions with the Live Activities team (20 Mar 2023): https://developer.apple.com/news/?id=qpqf1gru

**Apple: support and press**

- View Live Activities in the Dynamic Island (iOS 27): https://support.apple.com/guide/iphone/view-live-activities-in-the-dynamic-island-iph28f50d10d/ios
- Same page, iOS 26: https://support.apple.com/guide/iphone/view-live-activities-in-the-dynamic-island-iph28f50d10d/26/ios/26
- Same page, iOS 16: https://support.apple.com/guide/iphone/view-activities-in-the-dynamic-island-iph28f50d10d/16.0/ios/16.0
- Models with a Dynamic Island: https://support.apple.com/guide/iphone/aside/iphc36491887/27/ios/27
- Access features from the Lock Screen: https://support.apple.com/guide/iphone/access-features-from-the-lock-screen-iphcd5c65ccf/ios
- Take a screen recording: https://support.apple.com/guide/iphone/take-a-screen-recording-iph52f6e1987/ios
- Turn the flashlight on or off: https://support.apple.com/en-us/105001
- Turn on and activate Siri: https://support.apple.com/guide/iphone/turn-on-and-activate-siri-iph83aad8922/ios
- About the orange and green indicators: https://support.apple.com/en-us/108331
- About iOS 16 Updates: https://support.apple.com/en-us/101566
- About iOS 18 Updates: https://support.apple.com/en-us/121161
- About iOS 26 Updates: https://support.apple.com/en-us/123075
- About iOS 27 Updates: https://support.apple.com/en-us/149076
- What's new in the updates for macOS 27: https://support.apple.com/en-us/127257
- Security content of iOS 27.3: https://support.apple.com/en-us/150141
- Apple Support video, 2024: https://www.youtube.com/watch?v=srHDQ_lqLtE
- iPhone 14 Pro press release (7 Sept 2022): https://www.apple.com/newsroom/2022/09/apple-debuts-iphone-14-pro-and-iphone-14-pro-max/
- iPhone 18 Pro press release (9 Sept 2026): https://www.apple.com/newsroom/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/
- iPhone Duo press release (9 Sept 2026): https://www.apple.com/newsroom/2026/09/apple-unveils-iphone-duo/
- Siri AI release (14 Sept 2026): https://www.apple.com/newsroom/2026/09/siri-ai-a-profoundly-more-capable-and-personal-assistant-is-here/
- Liquid Glass press release (9 June 2025): https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/

**Reviews, criticism and analysis**

- The Verge, iPhone 14 Pro review (Nilay Patel): https://www.theverge.com/23351948/apple-iphone-14-pro-review
- The Verge, one year later (Allison Johnson): https://www.theverge.com/23864716/iphone-15-dynamic-island-live-activities-wonderlust
- Six Colors, iPhone 14 Pro review (Jason Snell): https://sixcolors.com/post/2022/09/iphone-14-pro-review-no-phone-is-an-island/
- Daring Fireball, The iPhones 14 Pro (John Gruber): https://daringfireball.net/2022/09/the_iphones_14_pro
- Cool Hunting, interview with Alan Dye and Craig Federighi: https://coolhunting.com/tech/apples-alan-dye-and-craig-federighi-on-dynamic-island/
- MacRumors, Axis interview summary: https://www.macrumors.com/2022/10/02/iphone-14-pro-dynamic-island-interview/
- Michael Tsai, roundup of commentary: https://mjtsai.com/blog/2022/10/11/the-dynamic-island/
- Pixel Envy (Nick Heer): https://pxlnv.com/blog/iphone-usability-regressions/
- tempertemper (Martin Underhill): https://www.tempertemper.net/blog/apple-youre-doing-the-dynamic-island-wrong
- Android Authority (Dhruv Bhutani): https://www.androidauthority.com/apple-iphone-dynamic-island-failure-3355250/
- iMore (Callum Booth): https://www.imore.com/iphone/a-year-with-dynamic-island-on-iphone-14-pro-a-notch-by-any-other-name
- Christian Selig, iOS 27 island bug: https://christianselig.com/2026/10/ios-27-dynamic-island-bug/
- Rauno Freiberg, Invisible Details of Interaction Design: https://rauno.me/craft/interaction-design
- Preet Suthar, How shapes melt into each other: https://preetsuthar.me/writing/how-shapes-melt-into-each-other
- sinasamaki, Dynamic Island in Compose: https://www.sinasamaki.com/dynamic-island/
- MacStories, iOS 26 review, page 6: https://www.macstories.net/stories/ios-and-ipados-26-the-macstories-review/6/

**News and app examples**

- MacRumors, What the Dynamic Island does (updated 18 Sept 2026): https://www.macrumors.com/how-to/use-dynamic-island-iphone-14-pro/
- MacRumors, How the Dynamic Island works (2022): https://www.macrumors.com/2022/09/08/iphone-14-pro-dynamic-island/
- MacRumors, low battery alerts and "around 30 things": https://www.macrumors.com/2022/09/14/iphone-14-pro-low-battery-alerts-dynamic-island/
- MacRumors, apps with useful Live Activities: https://www.macrumors.com/2022/11/22/iphone-apps-with-useful-live-activities/
- MacRumors, iOS 26 battery changes: https://www.macrumors.com/guide/ios-26-battery-improvements/
- MacRumors, Apple's list of iOS 27 changes: https://www.macrumors.com/2026/06/10/apple-lists-250-changes-ios-27-and-more/
- MacRumors, iOS 27 Siri AI hands-on: https://www.macrumors.com/2026/06/10/ios-27-siri-ai-hands-on/
- MacRumors, iPhone 18 Pro third activity is system-only: https://www.macrumors.com/2026/10/05/iphone-18-pro-three-live-activities-dynamic-island/
- 9to5Mac, iOS 26 Live Activities: https://9to5mac.com/2025/12/04/ios-26-made-live-activities-even-better-on-iphone-heres-whats-new/
- 9to5Mac, Live Activities keep getting better (2024): https://9to5mac.com/2024/11/05/live-activities-are-one-of-apples-best-features-and-they-keep-getting-better/
- 9to5Mac, iOS 18 flashlight: https://9to5mac.com/iphone-flashlight-ios-18-how-it-works/
- 9to5Mac, iOS 17.1 flashlight indicator: https://9to5mac.com/2023/09/27/ios-17-1-dynamic-island-flashlight-indicator/
- MacStories, apps with Live Activities, part 1: https://www.macstories.net/reviews/ios-16-1-and-apps-with-live-activities-the-macstories-roundup-part-1/
- Uber Engineering, Live Activity on iOS: https://www.uber.com/us/en/blog/live-activity-on-ios/
- Android Developers, Live Update notifications (updated 16 Dec 2026): https://developer.android.com/develop/ui/views/notifications/live-update
