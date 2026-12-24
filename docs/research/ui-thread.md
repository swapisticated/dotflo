# the launcher stopped answering: what it was (2026-12-24)

the day after alpha.2 the owner reported: the app list sometimes does not open on a swipe or a tap; the keyboard
comes up over the home; a tap on the search field brings the keyboard but the field stays under it.

two causes were guessed first from reading the code (a swipe with no speed, the stale-keyboard check). the owner
threw the guesses out and asked for the thing itself to be caught. neither guess showed in the traces. this is what did.

## what was seen

the phone (moto g34, android 15, dev build), left on the home for half an hour:

- the launcher's clock said 11:30, the status bar 11:32, then 11:33. the screen was not being updated.
- twenty swipes up by adb: the list never opened, and no touch reached javascript (no line of the trace printed).
- `top -H`: the app's **main thread running without a pause**, about half a core. the javascript thread idle.
- `simpleperf` on the main thread, five seconds: **77% inside reanimated's frame callback**
  (`AnimationFrameQueue.executeQueue` → `WorkletRuntime::runSync`), with `ShadowNode::clone` and fabric's differ under it.
- the phone was also short of memory (220 MB free, 2.9 GB in swap).

so: something animated on every frame, for ever, and each frame of it was a whole commit of the tree of views.

## why a frame costs so much

reanimated 4.7 puts every animated value into the app through a commit of fabric's shadow tree, also for opacity and
transform (`ANDROID_SYNCHRONOUSLY_UPDATE_UI_PROPS` is off as it comes). the cost of one commit grows with the number
of views, and the launcher keeps the whole app list (160 names) alive under the home.

## what was animating for ever

found by switching one thing off at a time and measuring (`top -H`, `dumpsys gfxinfo`), the app started fresh each time:

| state | main thread | drawing thread | frames |
|---|---|---|---|
| home, as shipped in alpha.2 | 36 to 61% | 36 to 43% | 60 a second |
| home, the clock's colon not fading | 18 to 28% | 0 | |
| home, colon in steps | 18 to 22% | 3.5% | 4 a second |
| home, colon in steps and the library's switch on | 7 to 14% | 3.5% | 4 a second |
| list open, as shipped | 46 to 57% | 33 to 41% | 60 a second |
| list open, the foot's pulse in steps, switch on | 11 to 18% | 3.5 to 7% | 4 to 7 a second |

- **the clock's colon**: a fade from 1 to 0.25 and back, two seconds, repeated for ever. it alone was a third of the
  main thread and all of the drawing thread's work on the home.
- **the pulse of today's dot in the list's foot**: the same kind of fade, for as long as the list stood open.
- the small picture over the rising list ran for ever too, unseen (its steps are cheap; it is now stopped anyway).

(the numbers are from a dev build, which runs java interpreted: a release build is lower everywhere. the shape is the same.)

## what was changed

1. the colon and the foot's pulse go in steps (eight and six levels), four changes a second: nothing is drawn between two.
2. `ANDROID_SYNCHRONOUSLY_UPDATE_UI_PROPS` is on (package.json): opacity and transform no longer go through a commit.
3. the picture over the rising list runs only while the list is open.

after: 12 of 12 times the list opened and the field stood above the keyboard (adb, at different speeds).

## what is not proven

- the freeze itself was seen once and not made to happen again on purpose. what is proven is the load that was there
  when it happened, and that the load is gone. half an hour on the home after the change has not been watched yet.
- carrying an app with a finger also moves by reanimated. it was not tried again with the switch on.

## the rule that comes out of it

no fade or movement that repeats for ever, anywhere. what has to keep changing while nobody touches the phone changes
in steps, a few times a second at most. check with `dumpsys gfxinfo com.dotflo reset`, wait five seconds, read
"Total frames rendered": a screen at rest draws a handful of frames, not three hundred.
