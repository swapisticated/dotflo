# the home gesture and a third-party launcher: what is possible

date: 22 dec 2026. nothing here was tested on the phone. every claim comes from source code or a doc, linked. "not verified" means i could not confirm it from a primary source.

source keys:
- [FSH] aosp launcher3, `quickstep/src/com/android/quickstep/FallbackSwipeHandler.java` https://android.googlesource.com/platform/packages/apps/Launcher3/+/refs/heads/main/quickstep/src/com/android/quickstep/FallbackSwipeHandler.java
- [L3] aosp launcher3, `src/com/android/launcher3/Launcher.java` https://android.googlesource.com/platform/packages/apps/Launcher3/+/refs/heads/main/src/com/android/launcher3/Launcher.java
- [GNC] aosp launcher3, `src/com/android/launcher3/GestureNavContract.java` https://android.googlesource.com/platform/packages/apps/Launcher3/+/refs/heads/main/src/com/android/launcher3/GestureNavContract.java
- [GNCc] the commit that added it (jul 2020) https://android.googlesource.com/platform/packages/apps/Launcher3/+/30ac97d9386736c3322a3277f74523497627b9f5
- [FB] frameworks/base at tag `android-15.0.0_r1`, base url https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-15.0.0_r1/ then the path given
- [ACT] Activity reference https://developer.android.com/reference/android/app/Activity
- [BLUR] https://source.android.com/docs/core/display/window-blurs
- [PB] https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture
- open-source launchers, read from a shallow clone of the default branch on 22 dec 2026: kvaesitso (MM2-0/Kvaesitso), lawnchair (LawnchairLauncher/lawnchair), olauncher (tanujnotes/Olauncher), neo launcher (NeoApplications/Neo-Launcher), lunar (iamrasel/lunar-launcher, last commit apr 2024)

## 0. the short version

the gesture is not run by the launcher. it is run by the system launcher's "quickstep" code, even when another app is the home. that code has a special path for a third-party home: `FallbackSwipeHandler` [FSH]. reading it explains all three symptoms.

- **A, the flash.** during the drag, the thing behind the shrinking app is the system's own fallback recents activity, not dotflo. that activity uses `@style/LauncherTheme` (launcher3 `quickstep/AndroidManifest.xml`), which has `windowShowWallpaper=true`, and its states `BACKGROUND_APP` and `HOME` carry no scrim flag (`quickstep/.../fallback/RecentsState.java`). so the raw wallpaper shows. dotflo's window is not on screen yet. on release the system starts the home intent and fades dotflo's whole task from alpha 0 to 1: `mHomeAlpha.value = 0` then `mHomeAlpha.animateToValue(mHomeAlpha.value, 1)` with an accelerate curve [FSH]. the dim is part of dotflo's window, so it fades in with it. that is the bright-then-dark hop.
- **B, the lift and the slam.** when the running task is the home itself, the handler sets `mRunningOverHome` and transforms the home task with the finger: `setHomeScaleAndAlpha(builder, app, mCurrentShift.value, boundToRange(1 - mCurrentShift.value, 0, 1))` [FSH]. scale down, fade out. behind it is the same fallback recents with the raw wallpaper. on release it sends the home intent (`startHomeIntent`) and springs scale and alpha back. dotflo gets `onNewIntent` only then, and animates the app list closed. that is the slam.
- **C.** correct, and by design. only the preinstalled launcher can be the recents provider. the permissions involved are `signature|privileged|recents` (section 3).

so: the lift and the raw wallpaper during the drag cannot be changed by a normal app. what can be changed is what dotflo's window looks like at the moment the system reveals it. that is where all the fixes are.

one caveat. the motorola launcher is assumed to be a launcher3/quickstep fork like most oem launchers. **not verified** for this phone. the symptoms match the aosp code exactly, which is some evidence.

## 1. wallpaper and dim at the window level

**`windowShowWallpaper` / `FLAG_SHOW_WALLPAPER`.** the theme attribute becomes the window flag (comment in `ActivityRecord`: "This style is propagated to the main window attributes with FLAG_SHOW_WALLPAPER from PhoneWindow#generateLayout"). the window manager picks a "wallpaper target": the top window on screen with that flag (`WallpaperController.mFindWallpaperTargetFunction`, `hasWallpaper && w.isOnScreen()`), and shows the wallpaper under it. [FB] `services/core/java/com/android/server/wm/WallpaperController.java`.

the same theme attribute has a second job. `ActivityRecord` computes `mOccludesParent = !isTranslucentOrFloating(...) || windowShowWallpaper`. so a wallpaper-showing activity counts as opaque for the task stack, even with a transparent background. keep the attribute in the theme. [FB] `services/core/java/com/android/server/wm/ActivityRecord.java`.

**can the flag be cleared at runtime? yes.** `WindowManagerService.relayoutWindow` has `wallpaperMayMove |= (flagChanges & FLAG_SHOW_WALLPAPER) != 0` and then re-picks the wallpaper target. a comment there talks about the flag being "removed from a window" at runtime. so `window.clearFlags(FLAG_SHOW_WALLPAPER)` / `addFlags` work on a live window. [FB] `services/core/java/com/android/server/wm/WindowManagerService.java`. sure of the mechanism, not tested.

**does clearing it hide the wallpaper during the gesture? no.** during the gesture the wallpaper is shown because of the system's fallback recents activity, which has its own `windowShowWallpaper`. dotflo's flag is not what puts it on screen. clearing the flag only removes the wallpaper in the steady state (when dotflo is the only thing on screen), and saves the compositor some work.

**`android:windowBackground`.** it is the decor view's background, drawn by the app in every frame of the window, including the first one. it is the only layer of dotflo that exists before react native has rendered. it is inside the window, so it scales and fades with the window during system animations, the same as any view.

**`Theme.Wallpaper` variants.** they are just themes that set `windowShowWallpaper=true` and a transparent background. nothing more. every launcher read here sets the two attributes by hand instead (section 4).

**`FLAG_DIM_BEHIND` + `setDimAmount`.** the system draws a dim surface behind the window (`WindowState.applyDims` → `getDimmer().adjustAppearance(this, dimAmount, blurRadius)`). for a home window it would darken the wallpaper, in the steady state. it does not help during the gesture:
- the dim only exists while the window is shown (`applyDims` checks `isVisibleNow()` / `mWinAnimator.getShown()`). when coming from another app, dotflo's window is not shown during the drag. no window, no dim.
- for an opaque root task the dimmer lives on the task (`Task.getDimmer()` returns the task's own dimmer unless the task is translucent). the system fades and scales the task surface, so the dim fades with it. same result as a view.
- for a translucent task the dimmer moves up to the display area, and then `Transition.canApplyDim` turns it off while a recents transition is running ("the recents animation has moved the transient-hide task an noticeable distance, then the display level dimmer should not show").
[FB] `services/core/java/com/android/server/wm/WindowState.java`, `Task.java`, `Transition.java`. read from code, not tested. kvaesitso has this exact code commented out and draws the dim as a view instead (section 4).

**`WallpaperManager.setWallpaperDimAmount`.** this is the real system-side wallpaper dim. it is `@hide @SystemApi` and needs `SET_WALLPAPER_DIM_AMOUNT`, protection level `signature|privileged`. a normal app cannot hold it. [FB] `core/java/android/app/WallpaperManager.java`, `core/res/AndroidManifest.xml`.

**blur.** android 12+ public api: `Window.setBackgroundBlurRadius`, `LayoutParams.setBlurBehindRadius` + `FLAG_BLUR_BEHIND`, `WindowManager.isCrossWindowBlurEnabled()` and a listener. blur can be off: no device support (`ro.surface_flinger.supports_background_blur`), battery saver, a developer option. the doc says to fall back to a stronger dim. [BLUR]. blur behind is drawn by the same dimmer as the dim (`shouldDrawBlurBehind()` in `applyDims`), so it has the same limits during the gesture. whether the test phone supports cross-window blur: **not verified**.

**the only thing that changes what shows during the drag** is the wallpaper image itself. an app with the normal `SET_WALLPAPER` permission can set a plain or pre-darkened bitmap. olauncher does this for its plain look (section 4). it overwrites the user's wallpaper, so it can only ever be an explicit choice.

## 2. what the launcher is told, and when

from the gesture code [FSH] and the docs [ACT]. the order of the app-side callbacks was not logged on the phone; items marked (log it) should be confirmed with five `Log.d` lines.

**case A, from another app (dotflo is stopped):**
- during the drag: nothing. dotflo is not part of the animation yet.
- on release: quickstep calls `startHomeIntent` with `ActivityOptions.makeCustomAnimation(mContext, 0, 0)` [FSH]. dotflo gets `onNewIntent` (category HOME), `onRestart`, `onStart`, `onResume`. the doc only promises that `onResume` comes after `onNewIntent`: "You can count on onResume being called after this method" [ACT]. the exact place of `onNewIntent` among restart/start: (log it).
- the home intent carries a bundle extra `gesture_nav_contract_v1` with the closing app's component, user and a callback [GNC]. this is skipped when home is the running task (`if (mRunningOverHome || runningTaskInfo == null) return;`).
- so in case A everything arrives at the END, while the system is already fading the window in.

**case B, dotflo on top with the app list open:**
- at gesture start: quickstep starts the fallback recents activity as a "transient launch". dotflo stays visible but is no longer on top. expected: `onWindowFocusChanged(false)`, `onTopResumedActivityChanged(false)`, `onPause`. no `onStop`. (log it.) support: a stack overflow report for android 12 lists focus lost first, then `onPause`, on swipe up https://stackoverflow.com/questions/70800810 ; and a framework commit describes the order "pause current -> resume next -> pause recents" https://android.googlesource.com/platform/frameworks/base/+/ae941d4ec0e5 .
- on release to home: `onUserLeaveHint` may fire (the handler finishes with `sendUserLeaveHint = true`), then `onNewIntent` (HOME), then `onResume`, focus back.
- so in case B there IS a signal at the start (pause / focus lost) and one at the end (new intent).

**callback by callback:**
- `onNewIntent`: end of gesture, both cases. with the home button in 3-button mode it arrives right at the press. "An activity can never receive a new intent in the resumed state... it will be paused and new intent will be delivered" [ACT].
- `onPause` / `onTopResumedActivityChanged(false)` / `onWindowFocusChanged(false)`: start of gesture, case B only. focus is also lost for the notification shade and dialogs, with no pause [ACT].
- `onStop`: only when dotflo is fully hidden (an app opened). never during the gesture over home.
- `onUserLeaveHint`: "called right before the activity's onPause" when the user chose to leave [ACT]. fires when an app is launched from dotflo. not a gesture-start signal.
- `onEnterAnimationComplete`: "called when the entering animation has completed" [ACT]. end. launcher3 uses it to clean up the contract surface [GNCc].
- `onMultiWindowModeChanged`: not involved.

## 3. what animation a normal launcher may control

- **cross-task animations: nothing.** the doc for `overridePendingTransition`: "As of S application can only specify a transition animation when the transition happens within the same task. System default animation is used for cross-task transition animations." [ACT]. the code agrees: `DefaultTransitionHandler` uses a custom animation only when `!isTask || options.getOverrideTaskTransition()`, and `overrideTaskTransition` needs `START_TASKS_FROM_RECENTS` (`signature|privileged|recents`), checked in `SafeActivityOptions`. home ↔ app is always cross-task. [FB] `libs/WindowManager/Shell/src/com/android/wm/shell/transition/DefaultTransitionHandler.java`, `services/core/java/com/android/server/wm/SafeActivityOptions.java`.
- **`overrideActivityTransition` (api 34):** same rule. it is for activities inside one task.
- **`windowAnimationStyle`** (`wallpaperCloseEnterAnimation` etc.): for a task-level change the shell loads the system default (`loadDefaultAnimationAttr`), the app's style is read only when `!isTask`. [FB] `libs/WindowManager/Shell/src/com/android/wm/shell/transition/TransitionAnimationHelper.java`. olauncher sets a fade style anyway (section 4); on android 13+ it should have no effect on the home transition. medium sure.
- **`ActivityOptions` from the launcher** (scale-up, clip-reveal, custom): these shape app LAUNCH from the home. they do nothing for going home, because the launcher is not the caller. in the gesture, the caller is quickstep and it passes `makeCustomAnimation(0, 0)` = no animation, then drives the surfaces itself.
- **remote animation / shell transitions:** this is how the system launcher draws its own home animation. it needs `CONTROL_REMOTE_APP_TRANSITION_ANIMATIONS`, protection `signature|privileged|recents`, marked "Not for use by third-party applications" [FB] `core/res/AndroidManifest.xml`. registering a shell transition handler needs `MANAGE_ACTIVITY_TASKS` (`signature|recents`). impossible without root (lawnchair's docs name the root route: a magisk module that makes it the recents provider https://docs.lawnchair.app/troubleshooting/gesture-navigation-issues ).
- **the one door that is open: GestureNavContract.** android 11 qpr1 and later [GNCc]: "When user swipes up to home, Launcher will receive a onNewIntent call with a bundle-extra gesture_nav_contract_v1... Launcher can use the callback to return the final position where the app should animate to and an optional surface to be used for crossFade animation." the launcher answers with a `RectF` (`gesture_nav_contract_icon_position`) and optionally a `SurfaceControl`. the system then shrinks the closing app into that rect instead of the screen centre. it changes where the app window flies. it does not change the wallpaper, the dim, or the lift of the home itself. not sent in case B.

simply impossible for a normal app: removing the "home lifts like a card" look, dimming the wallpaper while the system shows it, running any code at the start of the drag in case A, choosing the fade curve of the home window.

## 4. how the open-source launchers do it

### olauncher
- theme `app/src/main/res/values/styles.xml`: `windowShowWallpaper=true`, `windowBackground=@android:color/transparent`, `windowAnimationStyle=@style/WindowAnimationTransition` (fade_in / fade_out).
- reset: `app/src/main/java/app/olauncher/MainActivity.kt`. `backToHomeScreen()` is called from **`onStop`, `onUserLeaveHint` and `onNewIntent`**. it does `navController.popBackStack(R.id.mainFragment, false)`. so the app list is already gone before the user comes back. it resets when leaving, not when returning.
- wallpaper: its plain look is a real wallpaper change. `helper/Utils.kt` `setPlainWallpaper`: `bitmap.eraseColor(...)` then `manager.setBitmap(bitmap, null, false, WallpaperManager.FLAG_SYSTEM)` (and again for the lock screen). so there is nothing to flash.
- `setDimAmount` is used only for dialogs (`helper/WindowBlur.kt`), with `FLAG_BLUR_BEHIND` and `addCrossWindowBlurEnabledListener` as the fallback switch.

### kvaesitso
- theme `core/base/src/main/res/values/themes.xml`, `LauncherTheme`: transparent `windowBackground`, `windowShowWallpaper=true`, `windowIsTranslucent=true`.
- dim: drawn in compose, not by the window. `app/ui/src/main/java/de/mm20/launcher2/ui/launcher/SharedLauncherActivity.kt`: `.background(if (dimBackground && darkTheme) Color(0f, 0f, 0f, 0.3f) else Color.Transparent)`. the `FLAG_DIM_BEHIND` + `window.setDimAmount(0.3f)` version sits right above it, commented out. why it was dropped: **not verified** (shallow clone, no history read).
- blur: `launcher/helper/WallpaperBlur.kt`, `FLAG_BLUR_BEHIND` + `window.setBackgroundBlurRadius(radius)`, api 31+.
- home pressed: `launcher/scaffold/LauncherScaffold.kt` around line 1145, on resume: `if (pauseTime > 0L && now - pauseTime < 50L && activity.isNewIntent)` → `state.onHomeButtonPress()` or `navigateBack()`, animated. that is the "home pressed while i was on top" case (pause, new intent, resume within 50 ms). otherwise `if (now - pauseTime > 5000L) state.reset()`, and `reset()` says "No extra animation required on reset." so: animate only when it was truly on top a moment ago; reset silently after 5 s away.
- contract: `core/base/src/main/java/com/android/launcher3/GestureNavContract.kt` (a kotlin copy of [GNC]) and `launcher/LauncherActivity.kt` `onNewIntent`: `GestureNavContract.fromIntent(it)` → `enterHomeTransitionManager.resolve(navContract, window, page)` → `gestureNavContract.sendEndPosition(targetBounds...)`.

### lawnchair (and neo launcher, same launcher3 code)
- theme `res/values/styles.xml`, `BaseLauncherTheme`: transparent `windowBackground`, `windowShowWallpaper=true`. neo has the same lines.
- home pressed: `src/com/android/launcher3/Launcher.java` `onNewIntent`. `boolean alreadyOnHome = hasWindowFocus() && ((intent.getFlags() & FLAG_ACTIVITY_BROUGHT_TO_FRONT) != FLAG_ACTIVITY_BROUGHT_TO_FRONT);` then `AbstractFloatingView.closeAllOpenViewsExcept(this, isStarted(), ...)`, then the state change to NORMAL. aosp passes `mStateManager.shouldAnimateStateChange()` [L3]. lawnchair adds, for the case where it is not the recents provider: `if (!LawnchairApp.isRecentsEnabled()) { animate &= alreadyOnHome; }`. so as a plain third-party launcher it closes all apps **without animation unless it still has window focus**. then `if (!alreadyOnHome) mAppsView.reset(isStarted())`.
- contract: `lawnchair/src/app/lawnchair/LawnchairLauncher.kt` `handleGestureContract`, behind a setting (`prefs.enableGnc`). their pr says it is on by default only on pixels because of "lots of incompatibility with the animations on One UI, Xiaomi, OnePlus" https://github.com/LawnchairLauncher/lawnchair/pull/6171 .
- manifest: `android:resumeWhilePausing="true"`, `clearTaskOnLaunch`, `stateNotNeeded`, `launchMode="singleTask"`, `taskAffinity=""`.

### lunar
- theme `app/src/main/res/values/themes.xml`: `windowShowWallpaper=true`, transparent `windowBackground`.
- background: a view colour from a setting, `LauncherActivity.kt`: `binding.root.setBackgroundColor(Color.parseColor(...KEY_WINDOW_BACKGROUND...))`.
- reset: in `onResume`, `if (settingsPrefs.getBoolean(KEY_BACK_HOME, false)) viewPager.currentItem = 1`. no `onNewIntent` override.

### niagara (closed source, public statements only)
- implements the contract; says gesture animations work "only if you have a recent Pixel or Samsung phone" and that app-open animations cannot be supported https://help.niagaralauncher.app/article/7-gesture-navigation .

### what none of them has
no launcher read here has a trick that keeps the wallpaper dimmed or hidden during the drag. they all use the same transparent window over the wallpaper and accept it. the only one with no flash is the one that changes the wallpaper itself.

## 5. known platform behaviour and bugs

- **android 10:** gesture nav was disabled for third-party launchers at launch, enabled by a patch in dec 2019 (niagara help page above, quoting google). early report of the recents list flashing on a quick swipe home: https://issuetracker.google.com/issues/134918744 (obsolete).
- **android 11:** stutter / ~2 s of dead input after swipe home with any third-party launcher: https://issuetracker.google.com/issues/179925898 (won't fix, obsolete; users still reporting on 14). the contract arrived in 11 qpr1 [GNCc]; background: https://www.xda-developers.com/third-party-launchers-animation-pixel-phones/ .
- **android 11–12l:** contract icon can get stuck on screen, issue 194427611, fixed in 13 (niagara help page; demo repo https://github.com/kevinslashslash/StuckIconGestureNavContractDemo ).
- **android 12:** recents flashes on a short swipe home: https://issuetracker.google.com/issues/231355553 .
- **android 14 beta:** home content not drawn after swipe home, contract animation broken: https://issuetracker.google.com/issues/277958980 (fixed, dec 2023).
- **android 14/15:** the launcher shows up as a see-through card in recents: https://issuetracker.google.com/issues/350745502 (closed as intended behaviour, disputed), https://issuetracker.google.com/issues/370917920 (duplicate).
- **android 15, dec 2024 pixel update:** return-home animation broken for third-party launchers; filed by a niagara developer, confirmed by smart launcher's: https://issuetracker.google.com/issues/388188832 (closed not reproducible, oct 2025).
- **android 16:** aosp has a second fallback path, `quickstep/.../fallback/window/RecentsWindowSwipeHandler.java`, with the same `mRunningOverHome` logic and the same contract. whether a given phone uses it: **not verified**.
- **oems:** xiaomi blocks gesture nav for third-party launchers; oppo/oneplus/realme add a delay before home content appears on 14; samsung and others modify the contract (lawnchair docs https://docs.lawnchair.app/troubleshooting/gesture-navigation-issues , pr 6171). **motorola: nothing found either way. not verified.**
- **nova:** no direct developer statement fetched. the xda article quotes its developer on the contract. reddit was skipped on purpose.

## 6. predictive back

- when the home is the focused activity, the system does no back animation at all. `BackNavigationController`: back type is `TYPE_CALLBACK` when `currentActivity.isActivityTypeHome() && window.mAttrs.type == TYPE_BASE_APPLICATION`. the launcher just gets the back callback. so back inside dotflo (close the app list, a sheet) is fully dotflo's to animate. [FB] `services/core/java/com/android/server/wm/BackNavigationController.java`.
- back from an app to home is `TYPE_RETURN_TO_HOME`, and the system notes whether the home shows the wallpaper (`mShowWallpaper = ar != null && ar.hasWallpaper()`). the animation itself is run by a callback that the quickstep launcher registers (`setBackToLauncherCallback` in `quickstep/.../LauncherBackAnimationController.java`). what plays when the home is a third-party app: **not verified**.
- back-to-home animations are on by default from android 15 for apps that opted in [PB]. this is about the app being closed, not the launcher.
- for dotflo: keep handling back in js as now. nothing to do for the gesture problem.

## what to do, in order

for a react native launcher with a kotlin `MainActivity`. current state read from the repo: theme has transparent `windowBackground` + `windowShowWallpaper=true`; `onNewIntent` emits `homePressed` to js; the dim and the plain background are js views.

1. **log first (10 minutes).** add `Log.d` to `onNewIntent`, `onPause`, `onResume`, `onStop`, `onWindowFocusChanged`, `onTopResumedActivityChanged`, `onUserLeaveHint`. do case A and case B once each. this confirms section 2 on this phone. everything below leans on it. sure it is worth doing: high.

2. **draw the dim and the plain background natively, as the window background.** one native method, say `setBackdrop(color)`: on the ui thread `window.setBackgroundDrawable(ColorDrawable(color))`, and save the colour in `SharedPreferences`. in `onCreate`, read the saved colour and set it before the first frame. js stops drawing its own dim/background view. translucent black = dim over the wallpaper. opaque colour = plain background.
   - why: the window background is in every frame of the window, from the first one. the js view is not there after a process restart, an activity recreate, or a slow js frame, and that shows the bare wallpaper for much longer than the system fade does.
   - what it fixes: the long flash on cold/recreated starts, and any frame where js is late. what it does not fix: the system's own alpha fade over the raw wallpaper. sure: high for the first part.

3. **plain-background setting: also clear the flag.** when the user picks "no wallpaper": `window.clearFlags(FLAG_SHOW_WALLPAPER)` and an opaque backdrop. when they turn it back: `addFlags`. keep `windowShowWallpaper=true` in the theme and do not add `windowIsTranslucent`. this makes the steady state truly wallpaper-free. it does not remove the wallpaper during the drag. sure: high on the mechanism (code), untested.

4. **reset the ui when leaving, not when coming back.** in `onStop`, tell js to snap to home: app list closed, sheets closed, search cleared, no animation. the window is hidden at that moment, so nobody sees it. then in case A the first frame the system fades in is already the home. this is olauncher's approach. sure: high. check that the js state really applies while stopped (step 1 logs help).

5. **in `onNewIntent`, animate only when dotflo still has focus.** pass a flag: `emit("homePressed", hasWindowFocus())`. js: `true` → the nice close animation (home button in 3-button mode, dotflo on top). `false` → snap closed instantly. in case B the window is faded and shrunk at that moment (alpha = 1 − drag), so the snap is hidden and the system springs back to a clean home. this is launcher3's `alreadyOnHome` and lawnchair's `animate &= alreadyOnHome`. the snap must set the animated values directly, not start a 0 ms animation through a state change that takes two renders. sure: medium-high; depends on focus really being lost at gesture start (step 1).

6. **optional, later: answer the gesture contract.** in `onNewIntent`, read the `gesture_nav_contract_v1` bundle and send back a rect (the app's row or icon, or a small rect at the bottom centre). the closing app then flies there instead of the screen centre. about 60 lines of kotlin copied from [GNC]. android 11 qpr1+. works well on pixels, uneven on other oems, never tested on motorola here. it does nothing for A or B. sure it works on aosp-like builds: medium. do it only after 2–5.

7. **optional, user's explicit choice only: a real plain wallpaper.** a setting like "also set the system wallpaper to black". `WallpaperManager.setBitmap` with the `SET_WALLPAPER` permission dotflo already has. this is the only way to have no wallpaper at all during the drag. it overwrites the user's wallpaper, so never do it silently. sure it works: high.

8. **small manifest item:** `android:resumeWhilePausing="true"` on `MainActivity`, as launcher3 has. lets the home resume without waiting for the other app's pause. sure it helps visibly: low.

**leave alone, cannot be fixed without root or system signature:**
- the home lifting and shrinking like an app card when swiping up over dotflo.
- the raw, undimmed wallpaper behind the card during the drag (it belongs to the system's fallback recents).
- the alpha fade of dotflo's window after release, and its curve.
- any system-side wallpaper dim (`setWallpaperDimAmount` is signature|privileged).
- custom enter/exit animations for the home task (`overridePendingTransition`, `windowAnimationStyle`, remote animations).
- `FLAG_DIM_BEHIND` as a replacement for the dim: no gain over the window background, and it is switched off in exactly the cases that matter.
