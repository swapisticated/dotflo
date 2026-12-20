package com.dotflo

import android.app.Activity
import android.app.role.RoleManager
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.LauncherActivityInfo
import android.content.pm.LauncherApps
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.drawable.AdaptiveIconDrawable
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.AlarmClock
import android.provider.CalendarContract
import android.os.Process
import android.os.UserHandle
import android.provider.ContactsContract
import android.provider.MediaStore
import android.provider.Settings
import android.util.Xml
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.io.File
import java.io.FileOutputStream
import java.util.concurrent.Executors
import org.xmlpull.v1.XmlPullParser

/**
 * Everything dotflo needs from the system that is not notifications: the app list,
 * icons, launching, shortcuts, the home role, contacts and the clipboard.
 * Icons are never sent over the bridge: they are drawn to small files and loaded by path.
 */
class AppListModule(private val ctx: ReactApplicationContext) : ReactContextBaseJavaModule(ctx) {

    private val io = Executors.newSingleThreadExecutor()
    private val pm get() = ctx.packageManager

    private val launcherApps get() = ctx.getSystemService(Context.LAUNCHER_APPS_SERVICE) as LauncherApps

    /** one package added, removed or changed: js updates that one entry instead of reading every app again */
    private fun changed(pkg: String, kind: String) =
        emit("packageChanged", Arguments.createMap().apply { putString("pkg", pkg); putString("kind", kind) })

    private val appsCb = object : LauncherApps.Callback() {
        override fun onPackageRemoved(packageName: String, user: UserHandle) = changed(packageName, "removed")
        override fun onPackageAdded(packageName: String, user: UserHandle) = changed(packageName, "added")
        override fun onPackageChanged(packageName: String, user: UserHandle) = changed(packageName, "changed")
        override fun onPackagesAvailable(packageNames: Array<out String>, user: UserHandle, replacing: Boolean) =
            packageNames.forEach { changed(it, "added") }
        override fun onPackagesUnavailable(packageNames: Array<out String>, user: UserHandle, replacing: Boolean) =
            packageNames.forEach { changed(it, "removed") }
    }

    override fun getName() = "AppListModule"

    private fun emit(event: String, value: Any?) {
        if (ctx.hasActiveReactInstance()) {
            ctx.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java).emit(event, value)
        }
    }

    private val cams get() = ctx.getSystemService(Context.CAMERA_SERVICE) as CameraManager

    /** the torch can also be switched from quick settings: the widget follows it */
    private val torchCb = object : CameraManager.TorchCallback() {
        override fun onTorchModeChanged(cameraId: String, enabled: Boolean) = emit("torchChanged", enabled)
    }

    override fun initialize() {
        runCatching { launcherApps.registerCallback(appsCb, Handler(Looper.getMainLooper())) }
        runCatching { cams.registerTorchCallback(torchCb, Handler(Looper.getMainLooper())) }
    }

    override fun invalidate() {
        runCatching { launcherApps.unregisterCallback(appsCb) }
        runCatching { cams.unregisterTorchCallback(torchCb) }
        super.invalidate()
    }

    /** one app as js sees it. 'updated' is when the app's apk was last written: it changes on every update */
    private fun appMap(i: LauncherActivityInfo) = Arguments.createMap().apply {
        putString("name", i.label.toString())
        putString("packageName", i.applicationInfo.packageName)
        putString("className", i.componentName.className)
        putDouble("updated", File(i.applicationInfo.sourceDir).lastModified().toDouble())
        putDouble("installed", i.firstInstallTime.toDouble())
        putBoolean("system", (i.applicationInfo.flags and ApplicationInfo.FLAG_SYSTEM) != 0)
    }

    /** the launchable apps of this phone's own profile, one activity per package. pkg = null: every app */
    private fun apps(pkg: String?) = Arguments.createArray().also { out ->
        val seen = HashSet<String>()
        for (i in launcherApps.getActivityList(pkg, Process.myUserHandle())) {
            val p = i.applicationInfo.packageName
            if (p == ctx.packageName || !seen.add(p)) continue
            out.pushMap(appMap(i))
        }
    }

    /**
     * Every launchable app, in one call to the system. The old way asked the package manager once more per
     * app for its update time: 163 apps took over a second on a moto g34.
     */
    @ReactMethod
    fun getApps(promise: Promise) {
        io.execute {
            try {
                promise.resolve(apps(null))
            } catch (e: Exception) {
                promise.reject("apps", e.message, e)
            }
        }
    }

    /** the launchable activities of one package: empty when it was removed */
    @ReactMethod
    fun getAppsOf(pkg: String, promise: Promise) {
        io.execute {
            promise.resolve(runCatching { apps(pkg) }.getOrElse { Arguments.createArray() })
        }
    }

    // ---- icon packs: any pack in the adw / nova format (lawnicons, arcticons, most packs on the play store) ----

    private val packActions = listOf(
        "org.adw.launcher.THEMES", "com.novalauncher.THEME", "com.gau.go.launcherex.theme",
        "com.teslacoilsw.launcher.THEME", "com.anddoes.launcher.THEME", "com.dlto.atom.launcher.THEME",
    )

    /** installed icon packs: [{ pkg, name }] */
    @ReactMethod
    fun getIconPacks(promise: Promise) {
        io.execute {
            val out = Arguments.createArray()
            val seen = HashSet<String>()
            for (a in packActions) {
                for (ri in runCatching { pm.queryIntentActivities(Intent(a), 0) }.getOrDefault(emptyList())) {
                    val p = ri.activityInfo.packageName
                    if (seen.add(p)) {
                        out.pushMap(Arguments.createMap().apply { putString("pkg", p); putString("name", ri.loadLabel(pm).toString()) })
                    }
                }
            }
            promise.resolve(out)
        }
    }

    // a pack's appfilter: "package/activity" and "package" to the name of the pack's drawable
    private val filters = HashMap<String, Map<String, String>>()

    private fun appfilter(pack: String): Map<String, String> = filters.getOrPut(pack) {
        val m = HashMap<String, String>()
        val res = pm.getResourcesForApplication(pack)
        // packs keep it in res/xml, or as a plain file in assets (lawnicons)
        val parser: XmlPullParser? = runCatching {
            val id = res.getIdentifier("appfilter", "xml", pack)
            if (id != 0) res.getXml(id) else null
        }.getOrNull() ?: runCatching {
            Xml.newPullParser().apply { setInput(ctx.createPackageContext(pack, 0).assets.open("appfilter.xml"), "utf-8") }
        }.getOrNull()
        if (parser != null) {
            var ev = parser.eventType
            while (ev != XmlPullParser.END_DOCUMENT) {
                if (ev == XmlPullParser.START_TAG && parser.name == "item") {
                    // component="ComponentInfo{com.whatsapp/com.whatsapp.Main}" drawable="whatsapp"
                    val inner = (parser.getAttributeValue(null, "component") ?: "").substringAfter("{", "").substringBefore("}", "")
                    val draw = parser.getAttributeValue(null, "drawable") ?: ""
                    if (inner.isNotEmpty() && draw.isNotEmpty()) {
                        m.putIfAbsent(inner, draw)
                        m.putIfAbsent(inner.substringBefore("/"), draw)
                    }
                }
                ev = parser.next()
            }
        }
        m
    }

    /**
     * The icon without its filled background. An adaptive icon is a background layer (a filled shape) under a
     * foreground: drawing all of it gave a filled square, which a tint turned into a solid block. Take the
     * monochrome layer if there is one, else the foreground, and keep the middle 72 of its 108 units.
     */
    private fun glyphBitmap(d: android.graphics.drawable.Drawable): Bitmap {
        val a = d as? AdaptiveIconDrawable
        val layer = a?.let { (if (Build.VERSION.SDK_INT >= 33) it.monochrome else null) ?: it.foreground }
        if (layer == null) {
            val n = 192
            return Bitmap.createBitmap(n, n, Bitmap.Config.ARGB_8888).also { b ->
                d.setBounds(0, 0, n, n)
                d.draw(Canvas(b))
            }
        }
        val full = 288
        val big = Bitmap.createBitmap(full, full, Bitmap.Config.ARGB_8888)
        layer.setBounds(0, 0, full, full)
        layer.draw(Canvas(big))
        return Bitmap.createBitmap(big, full / 6, full / 6, full * 2 / 3, full * 2 / 3)
    }

    /** a pixel with colour in it: the icon is not one colour, so js must not tint it */
    private fun oneColour(b: Bitmap): Boolean {
        for (y in 0 until b.height step 3) for (x in 0 until b.width step 3) {
            val c = b.getPixel(x, y)
            if ((c ushr 24) < 40) continue
            val r = (c shr 16) and 255; val g = (c shr 8) and 255; val bl = c and 255
            if (maxOf(r, g, bl) - minOf(r, g, bl) > 30) return false
        }
        return true
    }

    /** the pack's icon for this app as a file: `_m.png` if it is one colour (tinted in js), `_c.png` if not */
    private fun packIcon(dir: File, pkg: String, updated: Long, cls: String, pack: String): File? {
        val base = "${pack}~${pkg}_${updated}"
        File(dir, "${base}_m.png").takeIf { it.exists() }?.let { return it }
        File(dir, "${base}_c.png").takeIf { it.exists() }?.let { return it }
        val name = runCatching { appfilter(pack).let { it["$pkg/$cls"] ?: it[pkg] } }.getOrNull() ?: return null
        val res = pm.getResourcesForApplication(pack)
        val id = res.getIdentifier(name, "drawable", pack)
        if (id == 0) return null
        val dr = res.getDrawable(id, null) ?: return null
        val bmp = glyphBitmap(dr)
        val out = File(dir, "${base}_${if (oneColour(bmp)) "m" else "c"}.png")
        FileOutputStream(out).use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
        return out
    }

    /**
     * The app's icon in one colour. With a themed (monochrome) icon: a one-colour mask, tinted in js.
     * Without one: the app's own icon in grey, saved as `_g.png` so js shows it untinted.
     */
    @ReactMethod
    fun getIcon(pkg: String, updated: Double, cls: String, pack: String, promise: Promise) {
        io.execute {
            try {
                // icons3: icons2 still drew adaptive icons with their filled background
                val dir = File(ctx.cacheDir, "icons3").apply { mkdirs() }
                if (pack.isNotEmpty()) {
                    packIcon(dir, pkg, updated.toLong(), cls, pack)?.let { return@execute promise.resolve("file://${it.absolutePath}") }
                }
                val f = File(dir, "${pkg}_${updated.toLong()}.png")
                val g = File(dir, "${pkg}_${updated.toLong()}_g.png")
                if (f.exists()) return@execute promise.resolve("file://${f.absolutePath}")
                if (g.exists()) return@execute promise.resolve("file://${g.absolutePath}")
                val icon = pm.getApplicationIcon(pkg)
                val mono = if (Build.VERSION.SDK_INT >= 33) (icon as? AdaptiveIconDrawable)?.monochrome else null
                if (mono == null) {
                    // no themed icon: the app's own logo, without its background, with its colour taken out
                    val bmp = glyphBitmap(icon.mutate())
                    val grey = Bitmap.createBitmap(bmp.width, bmp.height, Bitmap.Config.ARGB_8888)
                    Canvas(grey).drawBitmap(bmp, 0f, 0f, android.graphics.Paint().apply {
                        colorFilter = ColorMatrixColorFilter(ColorMatrix().apply { setSaturation(0f) })
                    })
                    FileOutputStream(g).use { grey.compress(Bitmap.CompressFormat.PNG, 100, it) }
                    return@execute promise.resolve("file://${g.absolutePath}")
                }
                // the adaptive layer is 108dp and only the middle 72dp is shown
                val full = 324
                val big = Bitmap.createBitmap(full, full, Bitmap.Config.ARGB_8888)
                mono.setBounds(0, 0, full, full)
                mono.draw(Canvas(big))
                val crop = Bitmap.createBitmap(big, full / 6, full / 6, full * 2 / 3, full * 2 / 3)
                FileOutputStream(f).use { crop.compress(Bitmap.CompressFormat.PNG, 100, it) }
                promise.resolve("file://${f.absolutePath}")
            } catch (e: Exception) {
                promise.resolve(null)
            }
        }
    }

    @ReactMethod
    fun launchApp(pkg: String, cls: String, promise: Promise) {
        try {
            val i = Intent().setClassName(pkg, cls).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            ctx.startActivity(i)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("launch", e.message, e)
        }
    }

    @ReactMethod
    fun openAppInfo(pkg: String) {
        val i = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$pkg"))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        runCatching { ctx.startActivity(i) }
    }

    @ReactMethod
    fun uninstall(pkg: String) {
        val i = Intent(Intent.ACTION_DELETE, Uri.parse("package:$pkg")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        runCatching { ctx.startActivity(i) }
    }

    /** The app the system would use for "dialer" or "camera", so the dock can start with them. */
    @ReactMethod
    fun defaultApp(kind: String, promise: Promise) {
        val i = when (kind) {
            "phone" -> Intent(Intent.ACTION_DIAL)
            "camera" -> Intent(MediaStore.INTENT_ACTION_STILL_IMAGE_CAMERA)
            else -> return promise.resolve(null)
        }
        val ri = pm.resolveActivity(i, PackageManager.MATCH_DEFAULT_ONLY)
        if (ri == null || ri.activityInfo.packageName == "android") return promise.resolve(null)
        promise.resolve(ri.activityInfo.packageName)
    }

    // ---- home role ----
    @ReactMethod
    fun isDefaultHome(promise: Promise) {
        val i = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
        val ri = pm.resolveActivity(i, PackageManager.MATCH_DEFAULT_ONLY)
        promise.resolve(ri?.activityInfo?.packageName == ctx.packageName)
    }

    @ReactMethod
    fun requestDefaultHome() {
        val a = ctx.currentActivity ?: return
        val i = if (Build.VERSION.SDK_INT >= 29) {
            val rm = ctx.getSystemService(RoleManager::class.java)
            if (rm.isRoleAvailable(RoleManager.ROLE_HOME) && !rm.isRoleHeld(RoleManager.ROLE_HOME))
                rm.createRequestRoleIntent(RoleManager.ROLE_HOME)
            else Intent(Settings.ACTION_HOME_SETTINGS)
        } else Intent(Settings.ACTION_HOME_SETTINGS)
        runCatching { a.startActivityForResult(i, 4711) }
    }

    // ---- shortcuts (work only while dotflo is the default home app) ----
    @ReactMethod
    fun getShortcuts(pkg: String, promise: Promise) {
        io.execute {
            try {
                val la = ctx.getSystemService(Context.LAUNCHER_APPS_SERVICE) as LauncherApps
                val q = LauncherApps.ShortcutQuery().setPackage(pkg).setQueryFlags(
                    LauncherApps.ShortcutQuery.FLAG_MATCH_DYNAMIC or
                        LauncherApps.ShortcutQuery.FLAG_MATCH_MANIFEST or
                        LauncherApps.ShortcutQuery.FLAG_MATCH_PINNED
                )
                val out = Arguments.createArray()
                la.getShortcuts(q, Process.myUserHandle())?.filter { it.isEnabled }?.take(4)?.forEach {
                    out.pushMap(Arguments.createMap().apply {
                        putString("id", it.id)
                        putString("label", (it.shortLabel ?: it.id).toString())
                    })
                }
                promise.resolve(out)
            } catch (e: Exception) {
                promise.resolve(Arguments.createArray())
            }
        }
    }

    @ReactMethod
    fun startShortcut(pkg: String, id: String) {
        runCatching {
            val la = ctx.getSystemService(Context.LAUNCHER_APPS_SERVICE) as LauncherApps
            la.startShortcut(pkg, id, null, null, Process.myUserHandle())
        }
    }

    // ---- people ----
    @ReactMethod
    fun searchContacts(query: String, promise: Promise) {
        io.execute {
            val out = Arguments.createArray()
            try {
                if (ctx.checkSelfPermission(android.Manifest.permission.READ_CONTACTS) != PackageManager.PERMISSION_GRANTED)
                    return@execute promise.resolve(out)
                val c = ctx.contentResolver.query(
                    ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                    arrayOf(
                        ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
                        ContactsContract.CommonDataKinds.Phone.NUMBER
                    ),
                    "${ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME} LIKE ?",
                    arrayOf("%$query%"),
                    "${ContactsContract.CommonDataKinds.Phone.TIMES_CONTACTED} DESC"
                )
                val seen = HashSet<String>()
                c?.use {
                    while (it.moveToNext() && out.size() < 4) {
                        val n = it.getString(0) ?: continue
                        if (!seen.add(n)) continue
                        out.pushMap(Arguments.createMap().apply {
                            putString("name", n)
                            putString("number", it.getString(1) ?: "")
                        })
                    }
                }
            } catch (_: Exception) {
            }
            promise.resolve(out)
        }
    }

    @ReactMethod
    fun dial(number: String) {
        val i = Intent(Intent.ACTION_DIAL, Uri.parse("tel:" + Uri.encode(number))).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        runCatching { ctx.startActivity(i) }
    }

    // ---- the home's small actions: torch, timer, clock, calendar ----

    /** setTorchMode needs no camera permission. resolves to the state the torch ended up in */
    @ReactMethod
    fun torch(on: Boolean, promise: Promise) {
        val r = runCatching {
            val id = cams.cameraIdList.firstOrNull {
                cams.getCameraCharacteristics(it).get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true
            } ?: return@runCatching false
            cams.setTorchMode(id, on)
            on
        }
        promise.resolve(r.getOrDefault(false))
    }

    /** a real timer in the clock app, so it rings even when dotflo is not running */
    @ReactMethod
    fun startTimer(seconds: Int, promise: Promise) {
        val i = Intent(AlarmClock.ACTION_SET_TIMER)
            .putExtra(AlarmClock.EXTRA_LENGTH, seconds)
            .putExtra(AlarmClock.EXTRA_SKIP_UI, true)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        promise.resolve(runCatching { ctx.startActivity(i) }.isSuccess)
    }

    /** the clock app's timers (or alarms on older phones): where a running timer is stopped */
    @ReactMethod
    fun openClock(timers: Boolean) {
        val action = if (timers && Build.VERSION.SDK_INT >= 26) AlarmClock.ACTION_SHOW_TIMERS else AlarmClock.ACTION_SHOW_ALARMS
        runCatching { ctx.startActivity(Intent(action).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
    }

    /** the calendar app at today */
    @ReactMethod
    fun openCalendar() {
        val uri = CalendarContract.CONTENT_URI.buildUpon().appendPath("time").appendPath(System.currentTimeMillis().toString()).build()
        runCatching { ctx.startActivity(Intent(Intent.ACTION_VIEW, uri).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
    }

    // ---- small things ----
    @ReactMethod
    fun copy(text: String) {
        val cm = ctx.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
        cm.setPrimaryClip(ClipData.newPlainText("dotflo", text))
    }

    @ReactMethod
    fun openNotificationAccessSettings() {
        val i = Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        runCatching { ctx.startActivity(i) }
    }

    @ReactMethod
    fun hasNotificationAccess(promise: Promise) {
        val names = Settings.Secure.getString(ctx.contentResolver, "enabled_notification_listeners") ?: ""
        promise.resolve(names.split(":").any { it.startsWith(ctx.packageName + "/") })
    }

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}
}
