# Wallpaper in a third-party launcher: what is possible, what others do, what to build

Date: 22 Dec 2026. "Not verified" = I could not confirm it from a primary source or the device.
"Device check" = read-only `adb shell cmd package query-activities` / `dumpsys` on the connected test phone (moto g34 5G, Android 15, API 35).

Source keys used below:
- [WM] https://developer.android.com/reference/android/app/WallpaperManager
- [WMsrc] https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/java/android/app/WallpaperManager.java
- [FWM] https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/res/AndroidManifest.xml
- [L3] https://android.googlesource.com/platform/packages/apps/Launcher3/+/refs/heads/main/src/com/android/launcher3/views/OptionsPopupView.java
- [WP2] https://android.googlesource.com/platform/packages/apps/WallpaperPicker2/+/refs/heads/main/AndroidManifest.xml
- [TP] https://android.googlesource.com/platform/packages/apps/ThemePicker/+/refs/heads/main/AndroidManifest.xml
- [Blur] https://source.android.com/docs/core/display/window-blurs
- [TOC] https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/packages/SystemUI/src/com/android/systemui/theme/ThemeOverlayController.java

## 1. Ways to change the wallpaper

| Route | Permission | API | What the user gets |
|---|---|---|---|
| `Intent.ACTION_SET_WALLPAPER` | none | 1 | Another app's picker (system "Wallpaper & style", Photos, live picker...) |
| `WallpaperManager.getCropAndSetWallpaperIntent(uri)` | none | 19 | System crop + preview + "home / lock / both" for one image you supply |
| `Intent.ACTION_ATTACH_DATA` + image uri | none | 1 | Generic "use as" chooser; wallpaper is only one of the targets |
| `setBitmap / setStream / setResource` | `SET_WALLPAPER` | 5; `which` flags from 24 | Silent set, your own UI |
| `ACTION_LIVE_WALLPAPER_CHOOSER`, `ACTION_CHANGE_LIVE_WALLPAPER` | none | 7 / 16 | Live wallpaper list / preview of one live wallpaper |
| `MediaStore.ACTION_PICK_IMAGES` | none | 33 (+ R Extensions 2) | Only a *source* of an image uri, sets nothing |

Details:

- **ACTION_SET_WALLPAPER** is documented as "Activity Action: Show settings for choosing wallpaper". [Intent](https://developer.android.com/reference/android/content/Intent). This is exactly what the Pixel/AOSP launcher fires from its long-press menu: `new Intent(Intent.ACTION_SET_WALLPAPER)` + `FLAG_ACTIVITY_CLEAR_TASK`, extras `com.android.launcher3.WALLPAPER_OFFSET`, `com.android.wallpaper.LAUNCH_SOURCE = "app_launched_launcher"`, `com.android.launcher3.WALLPAPER_FLAVOR = "focus_wallpaper"`, and `setPackage(R.string.wallpaper_picker_package)` when that string is not empty. [L3]
- The system picker's package in AOSP source is `com.google.android.apps.wallpaper`; its exported entry is the alias `com.android.customization.picker.CustomizationPickerActivity` with a `SET_WALLPAPER` filter. [TP] [WP2]. An open-source launcher fork keeps two candidates, `com.android.wallpaper` and `com.google.android.apps.wallpaper`. [config.xml](https://github.com/LawnchairLauncher/lawnchair/blob/15-dev/lawnchair/res/values/config.xml) (branch name in link not verified; file path `lawnchair/res/values/config.xml` is).
- **Device check (moto g34, Android 15):** `SET_WALLPAPER` resolves to 5 activities: `com.google.android.apps.wallpaper/com.android.customization.picker.CustomizationPickerActivity`, `com.android.wallpaper.livepicker/.LiveWallpaperActivity`, Google Photos, Photos Go, and one third-party app. So on this Motorola the Google picker package works; an un-targeted intent shows a 5-item chooser. `com.motorola.personalize` exists but only exposes `com.motorola.personalize.action.STYLES / THEMES / settings.personalize_colors` etc., not a wallpaper action.
- **Other OEMs** (Samsung `com.samsung.android.app.dressroom`, Xiaomi `com.android.thememanager`, OnePlus `com.oplus.wallpapers`, Nothing "Wallpaper & style"): package names **not verified**. Do not hard-code them. Resolve at runtime (snippet A). There is no `Settings.ACTION_*` constant for wallpaper in the public API that I could confirm (**not verified** either way).
- **getCropAndSetWallpaperIntent**: uri must be `content://` and its provider must report `image/*`, otherwise `IllegalArgumentException`. [WM]. Source: it first checks whether the *default HOME app* handles `android.service.wallpaper.CROP_AND_SET_WALLPAPER`; if not it falls back to `config_wallpaperCropperPackage`; if nothing resolves it throws "Cannot use passed URI to set wallpaper...". It adds `FLAG_GRANT_READ_URI_PERMISSION` itself. [WMsrc]. The AOSP picker handles the action in `StandalonePreviewActivity` (`image/*`). [WP2]
  - **Consequence for a launcher:** once you are the default home app and you do *not* declare a CROP_AND_SET activity, the call falls through to the system cropper. Device check: cropper package on the moto is `com.google.android.apps.wallpaper`, and `com.android.wallpapercropper` is also installed. If you *do* declare that filter, the framework will route every other app's crop-and-set request to you. Device check shows one well-known third-party launcher registers exactly that (`.theming.SetWallpaper`).
- **ACTION_ATTACH_DATA**: "It is up to the recipient to decide where the data should be attached". [Intent](https://developer.android.com/reference/android/content/Intent). Device check: 6 handlers, including Contacts and WhatsApp profile photo, plus Motorola's `com.motorola.livewallpaper3` and Photos. Noisy; use only as last fallback.
- **setBitmap/setStream/setResource**: "Requires `Manifest.permission.SET_WALLPAPER`"; `which` = `FLAG_SYSTEM` (home) / `FLAG_LOCK`, both added in API 24; returns the new wallpaper id "or zero on failure"; the 3-arg overload sets `FLAG_SYSTEM | FLAG_LOCK`. [WM] [WMsrc]. `SET_WALLPAPER` and `SET_WALLPAPER_HINTS` are `protectionLevel="normal"` (install-time, no prompt). [FWM]. `SET_WALLPAPER_HINTS` is only for `suggestDesiredDimensions` / `setDisplayPadding`. [WM]. Check `isWallpaperSupported()` and `isSetWallpaperAllowed()` first (device policy can block). [WM]
- **Live wallpapers**: `ACTION_LIVE_WALLPAPER_CHOOSER` = `android.service.wallpaper.LIVE_WALLPAPER_CHOOSER`; `ACTION_CHANGE_LIVE_WALLPAPER` needs `EXTRA_LIVE_WALLPAPER_COMPONENT`. [WM]. Setting a live wallpaper silently needs `SET_WALLPAPER_COMPONENT`, which is `signature|privileged`, so a third-party launcher cannot. [FWM]
- **Photo picker**: `ACTION_PICK_IMAGES` "Added in API level 33, also in R Extensions 2". [MediaStore](https://developer.android.com/reference/android/provider/MediaStore). Needs no storage permission and is back-ported through Google Play services when used via the AndroidX `PickVisualMedia` contract. [blog](https://android-developers.googleblog.com/2023/04/photo-picker-everywhere.html)

Known breakage / version notes:
- Multi-crop APIs (`setBitmapWithCrops`, `setStreamWithCrops`, `getBitmapCrops`) exist in source but are `@TestApi`/`@SystemApi`, not usable by a normal app. [WMsrc]
- Calling `setBitmap` on Android 12+ is reported to make the calling activity go through `onDestroy`/`onCreate` straight after (theme overlay change). [report](https://stackoverflow.com/questions/74736875/wallpapermanager-does-not-work-correctly-on-android-12). Cause **not verified**; test it, because in React Native an activity recreate is very visible.
- Wide images: most launchers left-align the wallpaper and wallpaper apps pre-crop to compensate; one OEM wallpaper app always reports a red accent; some Xiaomi devices show a black bar in landscape. [help page](https://help.niagaralauncher.app/article/36-wallpaper-bugs)
- `FLAG_LOCK` being ignored on Samsung/Xiaomi lock screens: commonly claimed, **not verified**.

## 2. What known launchers do

- **Pixel Launcher / AOSP Launcher3**: long-press empty space → popup "Wallpaper & style", "Widgets", "Home settings" → fires the `SET_WALLPAPER` intent above at the system picker. No wallpaper code in the launcher itself. [L3]
- **Nothing**: long-press → Customisation → Wallpaper and style. [support](https://support.nothing.tech/hc/en-us/articles/22754018823825-How-do-I-change-the-wallpaper-and-accent-colours-on-my-Phone)
- **One UI Home**: long-press → Wallpaper and style → Change wallpapers → Featured / Gallery / Colours / services. [Samsung](https://www.samsung.com/us/support/answer/ANS10001632)
- **Lawnchair**: same popup as AOSP ("wallpaper" item on by default) plus an optional **wallpaper carousel inside the popup** that applies with `WallpaperManager.setBitmap(..., FLAG_SYSTEM)`. Its non-Play builds declare `MANAGE_EXTERNAL_STORAGE` so it can read the wallpaper. [LauncherOptionsPopup.kt](https://github.com/LawnchairLauncher/lawnchair/blob/15-dev/lawnchair/src/app/lawnchair/ui/popup/LauncherOptionsPopup.kt), [WallpaperCarouselView.kt](https://github.com/LawnchairLauncher/lawnchair/blob/15-dev/lawnchair/src/app/lawnchair/ui/popup/WallpaperCarouselView.kt)
- **Kvaesitso**: menu item "Wallpaper" → `Intent.createChooser(Intent(Intent.ACTION_SET_WALLPAPER), null)`. Nothing else. Same call from its home-screen settings. [SearchBarMenu.kt](https://github.com/MM2-0/Kvaesitso/blob/main/app/ui/src/main/java/de/mm20/launcher2/ui/launcher/searchbar/SearchBarMenu.kt)
- **Olauncher**: no picker. `setBitmap` to both `FLAG_SYSTEM` and `FLAG_LOCK`; a "daily wallpaper" worker downloads a URL from a JSON file; a plain-colour wallpaper is made by `eraseColor` on a 1000x2000 bitmap. Permission: `SET_WALLPAPER` only. [Utils.kt](https://github.com/tanujnotes/Olauncher/blob/master/app/src/main/java/app/olauncher/helper/Utils.kt)
- **Niagara**: bundles its own curated wallpapers, chosen while creating a theme; says any wallpaper can be used. [help](https://help.niagaralauncher.app/article/145-wallpapers). Device check: it registers `CROP_AND_SET_WALLPAPER` and `ATTACH_DATA`, so "set as wallpaper" from other apps can land in the launcher.
- **Smart Launcher**: own gallery ("sources like Walli and Unsplash" plus its own curated set) with its own cropper. [site](https://www.smartlauncher.net). Big reason to own the flow: when the wallpaper is applied through its gallery the app keeps a copy, so its blur and backup still work; otherwise it asks the user for a screenshot or an ADB-granted permission. [docs](https://docs.smartlauncher.net/faq/personalization/limited-access-to-wallpaper)
- **Nova**: has a "Wallpaper scrolling" setting. [guide](https://docs.kustom.rocks/docs/tutorials/scrollable_klwp). Its long-press → Wallpapers flow: **not verified**.
- **Minimaa**: wallpaper handling **not verified** (no usable source found).

Pattern: system launchers and the small open-source ones hand off to the system picker. Only launchers that need the pixels (blur, backup) or sell a look build their own gallery.

## 3. Beyond setting it

- **Parallax**: `setWallpaperOffsets(windowToken, x, y)` with x/y in 0..1, "only make sense when the wallpaper is larger than the display"; `setWallpaperOffsetSteps(xStep, yStep)` e.g. 0.5 for 3 pages; `clearWallpaperOffsets`. No permission. [WM]. Whether a static image actually scrolls depends on how it was cropped by the picker and on the OEM; a Samsung tablet is reported to lock it. [thread](https://us.community.samsung.com/t5/Tablets/Scrolling-Wallpaper-on-Samsung-Tablets/m-p/3469460). Behaviour on Android 14-16 phones **not verified**. `setWallpaperZoomOut` is hidden API. [WMsrc]
- **Dim**: `setWallpaperDimAmount` needs `SET_WALLPAPER_DIM_AMOUNT` (`signature|privileged`). [FWM]. So dim = draw your own translucent scrim view. Always works.
- **Blur**: Android 12+. `FLAG_BLUR_BEHIND` + `setBlurBehindRadius`, or `Window.setBackgroundBlurRadius` (needs `windowIsTranslucent`). Only on devices where the OEM enabled it (`ro.surface_flinger.supports_background_blur=1`); off in battery saver; check `WindowManager.isCrossWindowBlurEnabled()` and listen with `addCrossWindowBlurEnabledListener`. The doc says the device flag goes away in "Android 17 QPR2" when all devices support blur. [Blur]. An open-source launcher blurs the wallpaper exactly this way: sets `FLAG_BLUR_BEHIND` on the launcher window and calls `setBackgroundBlurRadius(radius)`. [WallpaperBlur.kt](https://github.com/MM2-0/Kvaesitso/blob/main/app/ui/src/main/java/de/mm20/launcher2/ui/launcher/helper/WallpaperBlur.kt)
  - **Device check: the moto g34 reports `mBlurEnabled=false` and the blur property is unset. Window blur will not work on the test phone.** Design a scrim fallback first.
  - `RenderEffect.createBlurEffect` blurs only your own views, not the wallpaper behind the window (general platform behaviour; **not verified** against a doc line).
- **Colours**: `getWallpaperColors(FLAG_SYSTEM|FLAG_LOCK)` (API 27) can return null while colours are processing or for live wallpapers, and is IPC, so not on the UI thread. `addOnColorsChangedListener(listener, handler)` (API 27). [WM]. `WallpaperColors.getColorHints()` with `HINT_SUPPORTS_DARK_TEXT` / `HINT_SUPPORTS_DARK_THEME`, API 31 ("a launcher may set its text color to black if this flag is specified"). [WallpaperColors](https://developer.android.com/reference/android/app/WallpaperColors). Dark text is hinted rarely: only with ≤5% dark pixels and ≥75% average luminance. [help page](https://help.niagaralauncher.app/article/36-wallpaper-bugs)
- **Material You**: API 31 gives 5 palettes x 13 tones as `android.R.color.system_accent1_0..1000`, `system_accent2`, `system_accent3`, `system_neutral1`, `system_neutral2`. [dynamic colour](https://source.android.com/docs/core/display/dynamic-color). API 34 adds 100 role colours: `system_primary_light/dark`, `system_on_surface_*`, `system_surface_container_*`, `system_outline_*`, `system_*_fixed`, etc. [API 34 diff](https://developer.android.com/sdk/api_diff/34/changes/android.R.color)
- **Recolour after a change**: SystemUI's theme controller listens to wallpaper colours. After it accepts one colour event it stops accepting more; later events that arrive while the device is awake are logged as "processing deferred until screen off". [TOC]. A real wallpaper change (the wallpaper-changed broadcast) re-opens the gate. [commit](https://gitlab.e.foundation/e/os/android_frameworks_base/-/commit/d90a66c6e85e0a697387eb78a44090df4857044a). Net: user-picked wallpaper → colours update shortly after; colour-only updates from a live wallpaper → wait for screen off. Exact delay in seconds: **not verified**; measure on device with the colours listener. Device check: the moto currently has `color_source = lock_wallpaper`, i.e. system colours may follow the lock wallpaper, so setting only `FLAG_SYSTEM` may not recolour (interpretation **not verified**).
- **Reading the wallpaper bitmap**: effectively no. Official wording: up to Android 12 `READ_EXTERNAL_STORAGE`; from Android 13 the default system wallpaper is returned; "From Android 14, this method should not be used and will always throw a SecurityException"; only `MANAGE_EXTERNAL_STORAGE` still works. [WM]. Source confirms two compat changes: return-default for targetSdk 33, throw for targetSdk 34+. [WMsrc]. `READ_WALLPAPER_INTERNAL` is `signature|privileged`. [FWM]. One open-source launcher's code comment claims `READ_MEDIA_IMAGES` + `READ_MEDIA_VIDEO` is enough on 33+; that contradicts the official doc: **not verified**, do not rely on it. Play does not allow `MANAGE_EXTERNAL_STORAGE` for this. [docs](https://docs.smartlauncher.net/faq/personalization/limited-access-to-wallpaper)
  - Practical rule: **if the launcher applies the wallpaper itself, it can keep its own copy** and then knows the pixels (for its own blur, previews, backup). That is the only clean way.

## 4. Licensing if bundling

- **Own art / code-generated patterns** (gradients, dot grids, noise drawn to a bitmap at runtime): no licence issue, tiny APK cost, fits any screen size. Safest.
- **Unsplash licence**: free commercial use, no permission needed, but not "compiling images from Unsplash to replicate a similar or competing service" and not selling unmodified. [licence](https://unsplash.com/license)
- **Unsplash API**: "You cannot replicate the core user experience of Unsplash (unofficial clients, wallpaper applications, etc.)"; a wallpaper app that returns Unsplash images for download is their named bad example. Adding it inside an app that has other value is the allowed shape; needs hotlinking, attribution, and a download ping when a photo is set as wallpaper. [guideline](https://help.unsplash.com/en/articles/2511257-guideline-replicating-unsplash), [API guidelines](https://help.unsplash.com/en/articles/2511245-unsplash-api-guidelines). A launcher with a small gallery is arguable; get it in writing before shipping. **Not verified** how they judge launchers.
- A small hand-picked set of downloaded Unsplash photos shipped in the APK is covered by the plain licence, not the API terms (my reading, **not verified** with them). Other free libraries: not researched.

## Recommendation and snippets

**Call first: A (system picker, targeted).** Zero permissions, gives crop, preview, home/lock choice, live wallpapers and Material You for free, is what Pixel Launcher and the small open-source launchers do, and is confirmed to resolve on the test phone. Add B+C only when you want a bundled/generated set or need to know the pixels.

```kotlin
// A. Open the system "Wallpaper & style". No permission.
// Manifest: <queries><intent><action android:name="android.intent.action.SET_WALLPAPER"/></intent></queries>
fun openWallpaperPicker(activity: Activity) {
    val base = Intent(Intent.ACTION_SET_WALLPAPER)
        .putExtra("com.android.wallpaper.LAUNCH_SOURCE", "app_launched_launcher")
    val pm = activity.packageManager
    val target = listOf("com.google.android.apps.wallpaper", "com.android.wallpaper")
        .firstOrNull { pm.resolveActivity(Intent(base).setPackage(it), 0) != null }
    val intent = if (target != null) Intent(base).setPackage(target)
                 else Intent.createChooser(base, null)        // OEM picker / Photos / anything
    try { activity.startActivity(intent) }
    catch (e: ActivityNotFoundException) {
        activity.startActivity(Intent(Settings.ACTION_DISPLAY_SETTINGS)) // last resort
    }
}
```

```kotlin
// B. Your own image (bundled, generated, or from the photo picker) with the SYSTEM crop/preview UI.
// No permission. uri must be content:// and typed image/* -> serve your file through FileProvider.
fun cropAndSet(activity: Activity, contentUri: Uri) {
    val wm = WallpaperManager.getInstance(activity)
    val intent = try { wm.getCropAndSetWallpaperIntent(contentUri) }
    catch (e: IllegalArgumentException) {                       // no cropper on this device
        Intent(Intent.ACTION_ATTACH_DATA).setDataAndType(contentUri, "image/*")
            .putExtra("mimeType", "image/*")
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            .let { Intent.createChooser(it, null) }
    }
    activity.startActivity(intent)
}
// Photo picker source: registerForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri -> ... }
// Copy the picked image into cacheDir and pass your FileProvider uri (re-granting a picker uri: not verified).
```

```kotlin
// C. Silent set, your own preview UI. Manifest: <uses-permission android:name="android.permission.SET_WALLPAPER"/>
suspend fun applyWallpaper(ctx: Context, file: File, lockToo: Boolean): Boolean = withContext(Dispatchers.IO) {
    val wm = WallpaperManager.getInstance(ctx)
    if (!wm.isWallpaperSupported || !wm.isSetWallpaperAllowed) return@withContext false
    val which = WallpaperManager.FLAG_SYSTEM or (if (lockToo) WallpaperManager.FLAG_LOCK else 0)
    try { file.inputStream().use { wm.setStream(it, null, true, which) != 0 } }   // 0 = failure
    catch (e: Exception) { false }                                                // IOException / SecurityException
}
// Keep `file` in filesDir afterwards: that is your readable copy of the wallpaper.
```

Order in the UI: long-press menu → "Wallpaper" → A. Later: a small in-launcher sheet of generated/own wallpapers → tap → C (or B if you want the system crop screen), with "More..." → A.

## Could not verify

- OEM picker package names (Samsung, Xiaomi, OnePlus, Nothing) and any `Settings.ACTION_*` for wallpaper.
- Nova's and Minimaa's exact flows; whether Smart Launcher's Unsplash/Walli sources are still current.
- Exact Material You recolour delay; whether home-only (`FLAG_SYSTEM`) changes recolour when the colour source is the lock wallpaper.
- Activity recreate after `setBitmap`/`setStream` on Android 14/15 (reported for 12).
- Static-wallpaper parallax behaviour on Android 14-16 phones; `FLAG_LOCK` reliability on Samsung/Xiaomi.
- Whether a photo-picker uri can be passed straight to the cropper; whether `RenderEffect` can ever touch the wallpaper.
- developer.android.com `Manifest.permission` page (fetch failed); permission levels were taken from the framework manifest source instead.
- The exact git branch in the GitHub links (file paths were read through the API on the default branch).
