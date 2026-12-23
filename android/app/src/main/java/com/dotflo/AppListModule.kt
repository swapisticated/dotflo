package com.dotflo

import android.app.Activity
import android.app.AlarmManager
import android.app.WallpaperManager
import android.app.role.RoleManager
import android.content.BroadcastReceiver
import android.content.ClipData
import android.content.ClipboardManager
import android.content.ContentUris
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.location.Location
import android.location.LocationManager
import android.media.AudioManager
import android.os.BatteryManager
import androidx.core.content.ContextCompat
import java.util.TimeZone
import android.content.pm.ApplicationInfo
import android.content.pm.LauncherActivityInfo
import android.content.pm.LauncherApps
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.RectF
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

    // ---- battery, the next alarm, the media volume: one small map, sent again only when one of them changed ----
    private val audio get() = ctx.getSystemService(Context.AUDIO_SERVICE) as AudioManager
    private var lastStatus = ""

    private fun statusMap(): WritableMap {
        val b = ctx.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        val level = b?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
        val scale = b?.getIntExtra(BatteryManager.EXTRA_SCALE, 100) ?: 100
        val st = b?.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ?: -1
        val alarm = runCatching { (ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager).nextAlarmClock?.triggerTime }.getOrNull() ?: 0L
        val max = audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC)
        return Arguments.createMap().apply {
            putInt("level", if (level < 0 || scale <= 0) -1 else level * 100 / scale)
            putBoolean("charging", st == BatteryManager.BATTERY_STATUS_CHARGING || st == BatteryManager.BATTERY_STATUS_FULL)
            putDouble("alarm", alarm.toDouble())
            putDouble("volume", if (max > 0) audio.getStreamVolume(AudioManager.STREAM_MUSIC).toDouble() / max else -1.0)
        }
    }

    private val statusCb = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            // the battery reports many times a minute (its temperature, its voltage): only a new level, charger, alarm or volume goes to js
            val m = runCatching { statusMap() }.getOrNull() ?: return
            val now = "${m.getInt("level")}|${m.getBoolean("charging")}|${m.getDouble("alarm")}|${m.getDouble("volume")}"
            if (now != lastStatus) {
                lastStatus = now
                emit("status", m)
            }
        }
    }

    /** the wallpaper was changed: its colours are read again */
    private var wallCb: Any? = null

    override fun initialize() {
        runCatching { launcherApps.registerCallback(appsCb, Handler(Looper.getMainLooper())) }
        runCatching { cams.registerTorchCallback(torchCb, Handler(Looper.getMainLooper())) }
        runCatching {
            val f = IntentFilter().apply {
                addAction(Intent.ACTION_BATTERY_CHANGED)
                addAction(AlarmManager.ACTION_NEXT_ALARM_CLOCK_CHANGED)
                addAction("android.media.VOLUME_CHANGED_ACTION")
            }
            ContextCompat.registerReceiver(ctx, statusCb, f, ContextCompat.RECEIVER_EXPORTED)
        }
        if (Build.VERSION.SDK_INT >= 27) runCatching {
            val cb = WallpaperManager.OnColorsChangedListener { _, which ->
                if (which and WallpaperManager.FLAG_SYSTEM != 0) emit("wallChanged", null)
            }
            WallpaperManager.getInstance(ctx).addOnColorsChangedListener(cb, Handler(Looper.getMainLooper()))
            wallCb = cb
        }
    }

    override fun invalidate() {
        runCatching { launcherApps.unregisterCallback(appsCb) }
        runCatching { cams.unregisterTorchCallback(torchCb) }
        runCatching { ctx.unregisterReceiver(statusCb) }
        if (Build.VERSION.SDK_INT >= 27) runCatching {
            (wallCb as? WallpaperManager.OnColorsChangedListener)?.let { WallpaperManager.getInstance(ctx).removeOnColorsChangedListener(it) }
        }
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

    /** asked for in place of an icon pack's name: the dotted icons the launcher makes itself */
    private val DOTTED = "@dots"

    /**
     * A logo drawn small in the middle of its square (much empty room around it) looked smaller than the icons beside
     * it. It is made larger until its longer side is 0.78 of the square, as most logos are. Never made smaller.
     */
    private fun fitted(b: Bitmap): Bitmap {
        val w = b.width
        val h = b.height
        val px = IntArray(w * h)
        b.getPixels(px, 0, w, 0, 0, w, h)
        var x0 = w
        var y0 = h
        var x1 = -1
        var y1 = -1
        for (y in 0 until h) {
            for (x in 0 until w) {
                if (px[y * w + x] ushr 24 > 40) {
                    if (x < x0) x0 = x
                    if (x > x1) x1 = x
                    if (y < y0) y0 = y
                    if (y > y1) y1 = y
                }
            }
        }
        val side = Math.max(x1 - x0, y1 - y0) + 1
        if (x1 < 0 || side >= w * 0.78f) return b
        val box = side / 0.78f
        val cx = (x0 + x1 + 1) / 2f
        val cy = (y0 + y1 + 1) / 2f
        val m = Matrix().apply { setRectToRect(RectF(cx - box / 2, cy - box / 2, cx + box / 2, cy + box / 2), RectF(0f, 0f, w.toFloat(), h.toFloat()), Matrix.ScaleToFit.FILL) }
        return Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888).also { Canvas(it).drawBitmap(b, m, Paint(Paint.FILTER_BITMAP_FLAG)) }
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
     * Without one: the app's own logo as a mask too, its shades kept as how solid it is.
     */
    @ReactMethod
    fun getIcon(pkg: String, updated: Double, cls: String, pack: String, promise: Promise) {
        io.execute {
            try {
                // icons6: every logo is saved as a mask, and a small one is made larger (see below)
                val dir = File(ctx.cacheDir, "icons6").apply { mkdirs() }
                if (pack == DOTTED) {
                    return@execute promise.resolve((dottedIcon(dir, pkg) ?: plainIcon(dir, pkg, updated.toLong()))?.let { "file://${it.absolutePath}" })
                }
                if (pack.isNotEmpty()) {
                    packIcon(dir, pkg, updated.toLong(), cls, pack)?.let { return@execute promise.resolve("file://${it.absolutePath}") }
                }
                promise.resolve(plainIcon(dir, pkg, updated.toLong())?.let { "file://${it.absolutePath}" })
            } catch (e: Exception) {
                promise.resolve(null)
            }
        }
    }

    /** the app's icon in one colour, as a file: made once and kept */
    private fun plainIcon(dir: File, pkg: String, updated: Long): File? {
        val f = File(dir, "${pkg}_${updated}.png")
        if (f.exists()) return f
        val icon = pm.getApplicationIcon(pkg)
        val mono = if (Build.VERSION.SDK_INT >= 33) (icon as? AdaptiveIconDrawable)?.monochrome else null
        if (mono == null) {
            // no themed icon: the app's own logo, without its background, with its colour taken out
            val bmp = glyphBitmap(icon.mutate())
            val grey = Bitmap.createBitmap(bmp.width, bmp.height, Bitmap.Config.ARGB_8888)
            Canvas(grey).drawBitmap(bmp, 0f, 0f, Paint().apply {
                colorFilter = ColorMatrixColorFilter(ColorMatrix().apply { setSaturation(0f) })
            })
            // every logo becomes a mask that js tints, so it is one colour and can be seen on any tile. its shades
            // are kept as how solid each dot is: the tone most of the logo has is solid, the other end is a third
            // (icons4 showed a logo with shades as it was, in greys: a dark one could not be seen on a dark tile)
            val px = IntArray(grey.width * grey.height)
            grey.getPixels(px, 0, grey.width, 0, 0, grey.width, grey.height)
            var n = 0
            var sum = 0.0
            var lo = 255
            var hi = 0
            for (p in px) {
                if (p ushr 24 > 128) {
                    val l = p and 0xff
                    n++
                    sum += l
                    if (l < lo) lo = l
                    if (l > hi) hi = l
                }
            }
            // a logo that fills its whole square has its background painted in: as a mask it would be one solid
            // block. the tone along its edge is then the background and is left out; what differs from it is the logo
            val w = grey.width
            val h = grey.height
            val rim = Math.max(2, w / 16)
            var edge = 0
            var edgeFull = 0
            var edgeSum = 0.0
            for (y in 0 until h) {
                for (x in 0 until w) {
                    if (x < rim || y < rim || x >= w - rim || y >= h - rim) {
                        edge++
                        val p = px[y * w + x]
                        if (p ushr 24 > 128) {
                            edgeFull++
                            edgeSum += p and 0xff
                        }
                    }
                }
            }
            if (edgeFull > edge * 0.6) {
                val back = edgeSum / edgeFull
                val far = Math.max(hi - back, back - lo)
                // nothing in it but the background: no picture to show, js writes the first letter
                if (far < 24) return null
                for (i in px.indices) {
                    val k = Math.min(1.0, Math.abs((px[i] and 0xff) - back) / far)
                    px[i] = (((px[i] ushr 24) * k).toInt() shl 24) or 0xffffff
                }
            } else {
                val range = hi - lo
                val dark = n > 0 && range > 0 && (sum / n - lo) / range < 0.5
                for (i in px.indices) {
                    val al = px[i] ushr 24
                    var k = if (range < 40) 1.0 else ((px[i] and 0xff) - lo).coerceIn(0, range).toDouble() / range
                    if (dark) k = 1 - k
                    px[i] = ((al * (0.34 + 0.66 * k)).toInt() shl 24) or 0xffffff
                }
            }
            grey.setPixels(px, 0, grey.width, 0, 0, grey.width, grey.height)
            val out = f
            FileOutputStream(out).use { fitted(grey).compress(Bitmap.CompressFormat.PNG, 100, it) }
            return out
        }
        // the adaptive layer is 108dp and only the middle 72dp is shown
        val full = 324
        val big = Bitmap.createBitmap(full, full, Bitmap.Config.ARGB_8888)
        mono.setBounds(0, 0, full, full)
        mono.draw(Canvas(big))
        val crop = Bitmap.createBitmap(big, full / 6, full / 6, full * 2 / 3, full * 2 / 3)
        FileOutputStream(f).use { crop.compress(Bitmap.CompressFormat.PNG, 100, it) }
        return f
    }

    // ---- dotted icons: an app's icon as a line of dots ----
    // made from lawnicons (apache-2.0), which draws every app's icon with one line: the dots of each icon are worked
    // out when the app is built (design/tools/dot_icons.py) and carried in assets/dotted, and here only circles are
    // drawn. walking the edge of an app's own filled logo was tried first and thrown out: two lines for every stroke,
    // a crowd of dots (docs/research/dot-icons.md).

    /** package to the number of its icon, and all the icons' dots. read once, when the first dotted icon is asked for */
    private val dottedIndex: Map<String, Int> by lazy {
        val m = HashMap<String, Int>(20000)
        runCatching {
            ctx.assets.open("dotted/index.txt").bufferedReader().useLines { lines ->
                for (l in lines) {
                    val k = l.indexOf(' ')
                    if (k > 0) m[l.substring(0, k)] = l.substring(k + 1).toInt()
                }
            }
        }
        m
    }
    private val dottedData: ByteArray by lazy { runCatching { ctx.assets.open("dotted/dots.bin").use { it.readBytes() } }.getOrDefault(ByteArray(0)) }
    private fun u32(b: ByteArray, at: Int) = ((b[at].toInt() and 0xff) shl 24) or ((b[at + 1].toInt() and 0xff) shl 16) or ((b[at + 2].toInt() and 0xff) shl 8) or (b[at + 3].toInt() and 0xff)

    /** the dotted icon as a file, white dots to be tinted: `_d.png`. null when the app is not among those that have one */
    private fun dottedIcon(dir: File, pkg: String): File? {
        val id = dottedIndex[pkg] ?: return null
        val b = dottedData
        if (b.size < 4 || id >= u32(b, 0)) return null
        // v2: the name says which making of the dots this is, so a new one is not hidden by an old file
        val f = File(dir, "${pkg}_v2_d.png")
        if (f.exists()) return f
        var at = u32(b, 4 + 4 * id)
        val count = ((b[at].toInt() and 0xff) shl 8) or (b[at + 1].toInt() and 0xff)
        at += 2
        val n = 288
        val k = n / 204f // the dots are on a square of 204: the icon's own 192 and 6 around it
        val bmp = Bitmap.createBitmap(n, n, Bitmap.Config.ARGB_8888)
        val c = Canvas(bmp)
        val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = android.graphics.Color.WHITE }
        for (i in 0 until count) {
            c.drawCircle((b[at + 2 * i].toInt() and 0xff) * k, (b[at + 2 * i + 1].toInt() and 0xff) * k, 3.0f * k, paint)
        }
        FileOutputStream(f).use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
        return f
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

    // ---- the instruments home: the wallpaper's colours, battery, alarm, volume, the calendar, the place ----

    private fun hex(c: Int) = String.format("#%06x", c and 0xFFFFFF)

    /**
     * Android's own material colours for the wallpaper in use, for a dark and a light home.
     * Android 14 and later name the roles. Android 12 and 13 give only the tonal palettes, so the nearest
     * tones stand in. Older phones resolve to null and the app keeps its own two tones.
     */
    @ReactMethod
    fun getWallColors(promise: Promise) {
        if (Build.VERSION.SDK_INT < 31) return promise.resolve(null)
        try {
            val r = ctx.resources
            fun col(name: String): String {
                val id = r.getIdentifier(name, "color", "android")
                if (id == 0) throw IllegalStateException(name)
                return hex(r.getColor(id, null))
            }
            fun roles(dark: Boolean) = Arguments.createMap().apply {
                if (Build.VERSION.SDK_INT >= 34) {
                    val x = if (dark) "dark" else "light"
                    putString("bg", col("system_background_$x"))
                    putString("sf", col("system_surface_container_$x"))
                    putString("key", col("system_surface_container_highest_$x"))
                    putString("ink", col("system_on_surface_$x"))
                    putString("soft", col("system_on_surface_variant_$x"))
                    putString("faint", col("system_outline_$x"))
                    putString("pri", col("system_primary_$x"))
                    putString("onpri", col("system_on_primary_$x"))
                    putString("sec", col("system_secondary_$x"))
                    putString("onsec", col("system_on_secondary_$x"))
                } else if (dark) {
                    putString("bg", col("system_neutral1_900"))
                    putString("sf", col("system_neutral1_800"))
                    putString("key", col("system_neutral1_700"))
                    putString("ink", col("system_neutral1_100"))
                    putString("soft", col("system_neutral2_200"))
                    putString("faint", col("system_neutral2_400"))
                    putString("pri", col("system_accent1_200"))
                    putString("onpri", col("system_accent1_800"))
                    putString("sec", col("system_accent2_200"))
                    putString("onsec", col("system_accent2_800"))
                } else {
                    putString("bg", col("system_neutral1_50"))
                    putString("sf", col("system_neutral1_100"))
                    putString("key", col("system_neutral1_200"))
                    putString("ink", col("system_neutral1_900"))
                    putString("soft", col("system_neutral2_700"))
                    putString("faint", col("system_neutral2_500"))
                    putString("pri", col("system_accent1_600"))
                    putString("onpri", col("system_accent1_10"))
                    putString("sec", col("system_accent2_600"))
                    putString("onsec", col("system_accent2_10"))
                }
            }
            // how bright the picture is, so a bright one can be dimmed more behind the home. no permission needed for its colours
            // the home picture's main colour, asked of android each time: never stale, and not the lock screen's
            val main = runCatching { WallpaperManager.getInstance(ctx).getWallpaperColors(WallpaperManager.FLAG_SYSTEM)?.primaryColor }.getOrNull()
            val lum = main?.luminance()?.toDouble() ?: 0.3
            promise.resolve(Arguments.createMap().apply {
                putMap("dark", roles(true))
                putMap("light", roles(false))
                putDouble("lum", lum)
                main?.let { putString("seed", hex(it.toArgb())) }
            })
        } catch (e: Exception) {
            promise.resolve(null)
        }
    }

    @ReactMethod
    fun getStatus(promise: Promise) = promise.resolve(runCatching { statusMap() }.getOrNull())

    /** media volume, 0 to 1. no sound and no system panel */
    @ReactMethod
    fun setVolume(v: Double) {
        runCatching {
            val max = audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC)
            audio.setStreamVolume(AudioManager.STREAM_MUSIC, Math.round(v.coerceIn(0.0, 1.0) * max).toInt(), 0)
        }
    }

    // ---- the wallpaper, from the user's own photos ----
    private val wallPick = object : BaseActivityEventListener() {
        override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
            val uri = data?.data
            if (requestCode != 4712 || resultCode != Activity.RESULT_OK || uri == null) return
            val wm = WallpaperManager.getInstance(ctx)
            // first the phone's own screen for placing and cropping the picture. not every phone has one for every picture:
            // then the picture is set as it is, and android fits it to the screen
            val crop = runCatching {
                activity.startActivity(wm.getCropAndSetWallpaperIntent(uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION))
            }
            if (crop.isFailure) io.execute {
                runCatching { ctx.contentResolver.openInputStream(uri)?.use { wm.setStream(it) } }
            }
        }
    }.also { ctx.addActivityEventListener(it) }

    /**
     * the phone's gallery app, asked for one picture: it shows every folder on the phone (telegram, wallpapers, downloads).
     * android's newer photo picker is not used here because it leaves most folders out. no permission: the app gets only the picture chosen
     */
    @ReactMethod
    fun pickWallpaper() {
        val a = ctx.currentActivity ?: return
        val gallery = Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI)
        val files = Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE)
        if (runCatching { a.startActivityForResult(gallery, 4712) }.isFailure) runCatching { a.startActivityForResult(files, 4712) }
    }

    /**
     * the phone's own home wallpaper replaced by one plain colour, the launcher's background (the owner's idea,
     * 2026-12-23). with the wallpaper hidden the picture still showed for a moment behind an app shrinking on the way
     * home: that part is drawn by the phone, not by us. if the picture is our own colour, there is nothing to see.
     * only the home's picture (the lock screen keeps its own). the picture that was there is not kept: the settings
     * row says so. set once for a colour: it is remembered, and not written again at every start
     */
    @ReactMethod
    fun setPlainWallpaper(color: String) {
        val c = runCatching { android.graphics.Color.parseColor(color) }.getOrNull() ?: return
        val prefs = ctx.getSharedPreferences("dotflo", Context.MODE_PRIVATE)
        if (prefs.getInt("plainWall", 1) == c) return
        io.execute {
            runCatching {
                val bmp = Bitmap.createBitmap(16, 16, Bitmap.Config.ARGB_8888).apply { eraseColor(c) }
                WallpaperManager.getInstance(ctx).setBitmap(bmp, null, false, WallpaperManager.FLAG_SYSTEM)
                prefs.edit().putInt("plainWall", c).apply()
            }
        }
    }

    /** the launcher no longer keeps the wallpaper plain: the next time it is asked to, it writes it again */
    @ReactMethod
    fun forgetPlainWallpaper() {
        ctx.getSharedPreferences("dotflo", Context.MODE_PRIVATE).edit().remove("plainWall").apply()
    }

    /** what is behind the home: a colour (#aarrggbb), and whether the wallpaper shows under it. see MainActivity.backdrop */
    @ReactMethod
    fun setBackdrop(color: String, wall: Boolean) {
        val c = runCatching { android.graphics.Color.parseColor(color) }.getOrNull() ?: return
        ctx.getSharedPreferences("dotflo", Context.MODE_PRIVATE).edit().putInt("backdrop", c).putBoolean("wall", wall).apply()
        UiThreadUtil.runOnUiThread { (ctx.currentActivity as? MainActivity)?.backdrop() }
    }

    /**
     * pulls the phone's notifications down. android has no public call for it: every launcher reaches the status bar
     * service's expandNotificationsPanel by name, with the EXPAND_STATUS_BAR permission (an ordinary one, no question asked)
     */
    @ReactMethod
    fun openShade() {
        runCatching {
            val bar = ctx.getSystemService("statusbar")
            Class.forName("android.app.StatusBarManager").getMethod("expandNotificationsPanel").invoke(bar)
        }
    }

    /** the phone's battery page */
    @ReactMethod
    fun openBattery() {
        runCatching { ctx.startActivity(Intent(Intent.ACTION_POWER_USAGE_SUMMARY).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
    }

    /**
     * Calendar events between two moments, read only: a name, when it starts and ends. Nothing is kept.
     * Needs the calendar permission; without it the list is empty.
     */
    @ReactMethod
    fun getEvents(from: Double, to: Double, promise: Promise) {
        io.execute {
            val out = Arguments.createArray()
            try {
                if (ctx.checkSelfPermission(android.Manifest.permission.READ_CALENDAR) != PackageManager.PERMISSION_GRANTED)
                    return@execute promise.resolve(out)
                val uri = CalendarContract.Instances.CONTENT_URI.buildUpon().also {
                    ContentUris.appendId(it, from.toLong())
                    ContentUris.appendId(it, to.toLong())
                }.build()
                val c = ctx.contentResolver.query(
                    uri,
                    arrayOf(
                        CalendarContract.Instances.TITLE,
                        CalendarContract.Instances.BEGIN,
                        CalendarContract.Instances.END,
                        CalendarContract.Instances.ALL_DAY
                    ),
                    "${CalendarContract.Instances.VISIBLE} = 1 AND (${CalendarContract.Instances.SELF_ATTENDEE_STATUS} IS NULL OR ${CalendarContract.Instances.SELF_ATTENDEE_STATUS} != ${CalendarContract.Attendees.ATTENDEE_STATUS_DECLINED})",
                    null,
                    "${CalendarContract.Instances.BEGIN} ASC"
                )
                c?.use {
                    while (it.moveToNext() && out.size() < 300) {
                        val title = it.getString(0)?.trim() ?: continue
                        if (title.isEmpty()) continue
                        val allDay = it.getInt(3) == 1
                        var begin = it.getLong(1)
                        var end = it.getLong(2)
                        if (allDay) {
                            // an all-day event is stored at midnight in utc: here it starts at midnight of the same date on this phone
                            val off = TimeZone.getDefault().getOffset(begin)
                            begin -= off
                            end -= off
                        }
                        out.pushMap(Arguments.createMap().apply {
                            putString("name", title.lowercase())
                            putDouble("t", begin.toDouble())
                            putDouble("end", end.toDouble())
                            putBoolean("allDay", allDay)
                        })
                    }
                }
            } catch (_: Exception) {
            }
            promise.resolve(out)
        }
    }

    /**
     * Roughly where the phone is, for the forecast: rounded to one decimal (about 11 km) before it leaves this method.
     * Needs the approximate location permission; without it, or with location switched off, null.
     */
    @ReactMethod
    fun getLocation(promise: Promise) {
        try {
            if (ctx.checkSelfPermission(android.Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED)
                return promise.resolve(null)
            val lm = ctx.getSystemService(Context.LOCATION_SERVICE) as LocationManager
            fun done(l: Location) = promise.resolve(Arguments.createMap().apply {
                putDouble("lat", Math.round(l.latitude * 10) / 10.0)
                putDouble("lon", Math.round(l.longitude * 10) / 10.0)
            })
            val last = lm.getProviders(true).mapNotNull { runCatching { lm.getLastKnownLocation(it) }.getOrNull() }.maxByOrNull { it.time }
            if (last != null) return done(last)
            val p = listOf(LocationManager.NETWORK_PROVIDER, LocationManager.PASSIVE_PROVIDER).firstOrNull { runCatching { lm.isProviderEnabled(it) }.getOrDefault(false) }
            if (p == null || Build.VERSION.SDK_INT < 30) return promise.resolve(null)
            lm.getCurrentLocation(p, null, ctx.mainExecutor) { l -> if (l != null) done(l) else promise.resolve(null) }
        } catch (e: Exception) {
            promise.resolve(null)
        }
    }

    // ---- small things ----
    @ReactMethod
    fun copy(text: String) {
        val cm = ctx.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
        cm.setPrimaryClip(ClipData.newPlainText("dotflo", text))
    }

    /**
     * minutes the phone has been in use today (every app's time in front, added up). android gives this only to an
     * app the owner has allowed under "usage access"; without that the answer is -1.
     */
    @ReactMethod
    fun screenTime(promise: Promise) {
        runCatching {
            val ops = ctx.getSystemService(Context.APP_OPS_SERVICE) as android.app.AppOpsManager
            val mode = ops.unsafeCheckOpNoThrow(android.app.AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), ctx.packageName)
            if (mode != android.app.AppOpsManager.MODE_ALLOWED) return promise.resolve(-1)
            val cal = java.util.Calendar.getInstance().apply { set(java.util.Calendar.HOUR_OF_DAY, 0); set(java.util.Calendar.MINUTE, 0); set(java.util.Calendar.SECOND, 0); set(java.util.Calendar.MILLISECOND, 0) }
            val usm = ctx.getSystemService(Context.USAGE_STATS_SERVICE) as android.app.usage.UsageStatsManager
            // counted from the day's own events, so yesterday's use does not leak in: an app is in front from its
            // "resumed" to its "paused"
            val ev = usm.queryEvents(cal.timeInMillis, System.currentTimeMillis())
            val e = android.app.usage.UsageEvents.Event()
            var total = 0L
            var since = 0L
            while (ev.hasNextEvent()) {
                ev.getNextEvent(e)
                when (e.eventType) {
                    android.app.usage.UsageEvents.Event.ACTIVITY_RESUMED -> if (since == 0L) since = e.timeStamp
                    android.app.usage.UsageEvents.Event.ACTIVITY_PAUSED, android.app.usage.UsageEvents.Event.SCREEN_NON_INTERACTIVE -> if (since != 0L) { total += e.timeStamp - since; since = 0L }
                }
            }
            if (since != 0L) total += System.currentTimeMillis() - since
            promise.resolve((total / 60000).toInt())
        }.onFailure { promise.resolve(-1) }
    }

    /** the phone's page where "usage access" is given */
    @ReactMethod
    fun openUsageAccess() {
        runCatching { ctx.startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
    }

    /** turns the screen off, as the power key does. false when the lock service is not switched on yet (see LockService) */
    @ReactMethod
    fun lockScreen(promise: Promise) = promise.resolve(LockService.lock())

    /** the phone's accessibility page, where the lock service is switched on */
    @ReactMethod
    fun openAccessibilitySettings() {
        runCatching { ctx.startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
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
