package com.dotflo

import android.app.ActivityOptions
import android.app.Notification
import android.app.RemoteInput
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.media.MediaMetadata
import android.media.session.MediaController
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule

/**
 * Reads message notifications and the active media session. It never stores anything:
 * what it sees is turned into one small state map for the home screen.
 */
class NotifService : NotificationListenerService() {

    private var msm: MediaSessionManager? = null
    private val callbacks = HashMap<MediaController, MediaController.Callback>()
    private val sessionListener = MediaSessionManager.OnActiveSessionsChangedListener { watch(it ?: emptyList()); push() }

    override fun onListenerConnected() {
        instance = this
        try {
            msm = getSystemService(Context.MEDIA_SESSION_SERVICE) as MediaSessionManager
            val cn = ComponentName(this, NotifService::class.java)
            msm?.addOnActiveSessionsChangedListener(sessionListener, cn)
            watch(msm?.getActiveSessions(cn) ?: emptyList())
        } catch (_: SecurityException) {
        }
        push()
    }

    override fun onListenerDisconnected() {
        msm?.removeOnActiveSessionsChangedListener(sessionListener)
        watch(emptyList())
        if (instance === this) instance = null
        push()
    }

    override fun onNotificationPosted(sbn: StatusBarNotification?) = push()
    override fun onNotificationRemoved(sbn: StatusBarNotification?) = push()

    private fun watch(list: List<MediaController>) {
        callbacks.forEach { (c, cb) -> runCatching { c.unregisterCallback(cb) } }
        callbacks.clear()
        for (c in list) {
            val cb = object : MediaController.Callback() {
                override fun onPlaybackStateChanged(state: PlaybackState?) = push()
                override fun onMetadataChanged(metadata: MediaMetadata?) = push()
                override fun onSessionDestroyed() = push()
            }
            c.registerCallback(cb)
            callbacks[c] = cb
        }
    }

    private fun controller(): MediaController? {
        val all = callbacks.keys
        return all.firstOrNull { it.playbackState?.state == PlaybackState.STATE_PLAYING }
            ?: all.firstOrNull { it.metadata?.getString(MediaMetadata.METADATA_KEY_TITLE) != null }
    }

    fun mediaMap(): WritableMap? {
        val c = controller() ?: return null
        val md = c.metadata ?: return null
        val title = md.getString(MediaMetadata.METADATA_KEY_TITLE) ?: return null
        val ps = c.playbackState
        return Arguments.createMap().apply {
            putString("title", title)
            putString("artist", md.getString(MediaMetadata.METADATA_KEY_ARTIST) ?: md.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST) ?: "")
            putBoolean("playing", ps?.state == PlaybackState.STATE_PLAYING)
            putDouble("duration", md.getLong(MediaMetadata.METADATA_KEY_DURATION).toDouble())
            val age = if (ps != null && ps.lastPositionUpdateTime > 0) SystemClock.elapsedRealtime() - ps.lastPositionUpdateTime else 0L
            putDouble("position", (ps?.position ?: 0L).toDouble())
            putDouble("age", age.toDouble())
            putDouble("speed", (ps?.playbackSpeed ?: 1f).toDouble())
            art(md, title)?.let { putString("art", it) }
        }
    }

    /**
     * the song's cover as a small file in the cache, for the panel to show behind itself. written once for each song
     * (the name is made from the song's title and artist), and the one before it is deleted, so there is only ever one.
     */
    private fun art(md: MediaMetadata, title: String): String? = runCatching {
        val bmp = md.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART) ?: md.getBitmap(MediaMetadata.METADATA_KEY_ART) ?: md.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON) ?: return null
        val name = "art_" + Integer.toHexString((title + "|" + (md.getString(MediaMetadata.METADATA_KEY_ARTIST) ?: "")).hashCode()) + ".jpg"
        val f = java.io.File(cacheDir, name)
        if (!f.exists()) {
            cacheDir.listFiles { x -> x.name.startsWith("art_") }?.forEach { it.delete() }
            val k = 480f / maxOf(bmp.width, bmp.height)
            val small = if (k < 1f) android.graphics.Bitmap.createScaledBitmap(bmp, (bmp.width * k).toInt(), (bmp.height * k).toInt(), true) else bmp
            java.io.FileOutputStream(f).use { small.compress(android.graphics.Bitmap.CompressFormat.JPEG, 86, it) }
        }
        "file://" + f.absolutePath
    }.getOrNull()

    fun togglePlay() {
        val c = controller() ?: return
        if (c.playbackState?.state == PlaybackState.STATE_PLAYING) c.transportControls.pause() else c.transportControls.play()
    }

    /** the next or the last song, or a place in this one (ms) */
    fun media(cmd: String, position: Double) {
        val t = controller()?.transportControls ?: return
        when (cmd) {
            "next" -> t.skipToNext()
            "prev" -> t.skipToPrevious()
            "seek" -> t.seekTo(position.toLong())
        }
    }

    /**
     * What other apps are doing right now, read from their ongoing notifications: a call, a route, a download,
     * a stopwatch or a recording, or an Android 16 live update (an order, a ride). Nothing is stored.
     */
    fun liveList(): com.facebook.react.bridge.WritableArray {
        val out = Arguments.createArray()
        val list = try { activeNotifications } catch (_: Exception) { return out }
        for (sbn in list) {
            val n = sbn.notification
            if (sbn.packageName == packageName) continue
            if (n.flags and Notification.FLAG_GROUP_SUMMARY != 0) continue
            val ongoing = n.flags and Notification.FLAG_ONGOING_EVENT != 0
            val promoted = Build.VERSION.SDK_INT >= 36 && n.flags and Notification.FLAG_PROMOTED_ONGOING != 0
            val ex = n.extras
            val max = ex.getInt(Notification.EXTRA_PROGRESS_MAX, 0)
            val steady = max > 0 && !ex.getBoolean(Notification.EXTRA_PROGRESS_INDETERMINATE, false)
            val chrono = ex.getBoolean(Notification.EXTRA_SHOW_CHRONOMETER, false)
            // google's clock app shows a running timer in a view of its own: its notice has no title, no text, no
            // chronometer and is not even marked as ongoing, so nothing below finds it (measured on the owner's phone,
            // 2026-12-24). what it does carry is a sort key that says "RUNNING" and how much is left ("⏳0:20:00") at
            // the moment the notice was posted (`when`). ponytail: this reads a string google never promised to keep;
            // if a later clock app drops it the timer just does not show, as before
            val deskLeft = if (sbn.packageName == "com.google.android.deskclock" && n.sortKey?.contains("|RUNNING|") == true) {
                Regex("⏳(\\d+):(\\d+):(\\d+)").find(n.sortKey ?: "")?.let { m -> m.groupValues[1].toLong() * 3600 + m.groupValues[2].toLong() * 60 + m.groupValues[3].toLong() }
            } else null
            val kind = when {
                deskLeft != null -> "clock"
                !ongoing && !promoted -> null
                n.category == Notification.CATEGORY_CALL -> "call"
                n.category == Notification.CATEGORY_NAVIGATION -> "nav"
                promoted -> "live"
                n.category == Notification.CATEGORY_STOPWATCH || chrono -> "clock"
                steady -> "progress"
                else -> null
            } ?: continue
            val acts = Arguments.createArray()
            n.actions?.take(3)?.forEach { acts.pushString(it.title?.toString() ?: "") }
            out.pushMap(Arguments.createMap().apply {
                putString("key", sbn.key)
                putString("pkg", sbn.packageName)
                putString("kind", kind)
                putString("title", ex.getCharSequence(Notification.EXTRA_TITLE)?.toString() ?: "")
                putString("text", ex.getCharSequence(Notification.EXTRA_TEXT)?.toString() ?: "")
                putString("short", if (Build.VERSION.SDK_INT >= 36) n.shortCriticalText ?: "" else "")
                putDouble("progress", if (steady) ex.getInt(Notification.EXTRA_PROGRESS, 0).toDouble() / max else -1.0)
                putDouble("base", if (deskLeft != null) (n.`when` + deskLeft * 1000).toDouble() else if (chrono) n.`when`.toDouble() else 0.0)
                putBoolean("down", deskLeft != null || ex.getBoolean(Notification.EXTRA_CHRONOMETER_COUNT_DOWN, false))
                putArray("actions", acts)
            })
            if (out.size() >= 6) break
        }
        return out
    }

    /** press one of a notification's own buttons */
    fun act(key: String, i: Int): Boolean {
        val sbn = activeNotifications.firstOrNull { it.key == key } ?: return false
        val a = sbn.notification.actions?.getOrNull(i) ?: return false
        return runCatching { a.actionIntent.send() }.isSuccess
    }

    /** open what the notification would open when tapped */
    fun open(key: String): Boolean {
        val sbn = activeNotifications.firstOrNull { it.key == key } ?: return false
        val pi = sbn.notification.contentIntent ?: return false
        return runCatching {
            // since android 14 the one who sends another app's intent has to allow it to start a screen
            val opts = if (Build.VERSION.SDK_INT >= 34)
                ActivityOptions.makeBasic().setPendingIntentBackgroundActivityStartMode(ActivityOptions.MODE_BACKGROUND_ACTIVITY_START_ALLOWED).toBundle()
            else null
            pi.send(this, 0, null, null, null, null, opts)
        }.isSuccess
    }

    fun messageList(): com.facebook.react.bridge.WritableArray {
        val out = Arguments.createArray()
        val list = try { activeNotifications } catch (_: Exception) { return out }
        list.filter { isMessage(it) && (seen[it.key] ?: 0L) < it.postTime }
            .sortedByDescending { it.postTime }
            .forEach { sbn ->
                val n = sbn.notification
                val ex = n.extras
                val lines = ArrayList<String>()
                val raw = ex.getParcelableArray(Notification.EXTRA_MESSAGES)
                if (raw != null) {
                    Notification.MessagingStyle.Message.getMessagesFromBundleArray(raw).forEach { m ->
                        m.text?.toString()?.let { lines.add(it) }
                    }
                } else {
                    ex.getCharSequenceArray(Notification.EXTRA_TEXT_LINES)?.forEach { lines.add(it.toString()) }
                    if (lines.isEmpty()) ex.getCharSequence(Notification.EXTRA_TEXT)?.let { lines.add(it.toString()) }
                }
                if (lines.isEmpty()) return@forEach
                val title = ex.getCharSequence(Notification.EXTRA_CONVERSATION_TITLE)?.toString()
                    ?: ex.getCharSequence(Notification.EXTRA_TITLE)?.toString() ?: ""
                val arr = Arguments.createArray()
                lines.takeLast(4).forEach { arr.pushString(it) }
                out.pushMap(Arguments.createMap().apply {
                    putString("key", sbn.key)
                    putString("pkg", sbn.packageName)
                    putString("sender", title)
                    putArray("lines", arr)
                    putDouble("time", sbn.postTime.toDouble())
                    putBoolean("canReply", replyAction(n) != null)
                })
            }
        return out
    }

    private fun isMessage(sbn: StatusBarNotification): Boolean {
        val n = sbn.notification
        if (sbn.packageName == packageName) return false
        if (n.flags and Notification.FLAG_GROUP_SUMMARY != 0) return false
        if (n.flags and Notification.FLAG_ONGOING_EVENT != 0) return false
        return n.category == Notification.CATEGORY_MESSAGE || n.extras.containsKey(Notification.EXTRA_MESSAGES)
    }

    private fun replyAction(n: Notification): Notification.Action? =
        n.actions?.firstOrNull { a -> a.remoteInputs?.any { it.allowFreeFormInput } == true }

    fun reply(key: String, text: String): Boolean {
        val sbn = activeNotifications.firstOrNull { it.key == key } ?: return false
        val a = replyAction(sbn.notification) ?: return false
        val inputs = a.remoteInputs
        val ri = inputs.first { it.allowFreeFormInput }
        val intent = Intent()
        val b = Bundle().apply { putCharSequence(ri.resultKey, text) }
        RemoteInput.addResultsToIntent(inputs, intent, b)
        return try {
            a.actionIntent.send(this, 0, intent)
            seen[key] = System.currentTimeMillis() + 1
            push()
            true
        } catch (_: Exception) {
            false
        }
    }

    fun markSeen(key: String) {
        seen[key] = System.currentTimeMillis() + 1
        push()
    }

    companion object {
        @Volatile var instance: NotifService? = null
        @Volatile var react: ReactApplicationContext? = null
        private val seen = HashMap<String, Long>()

        fun state(): WritableMap {
            val s = instance
            return Arguments.createMap().apply {
                putBoolean("access", s != null)
                putArray("messages", s?.messageList() ?: Arguments.createArray())
                putArray("live", s?.liveList() ?: Arguments.createArray())
                if (s?.mediaMap() != null) putMap("media", s.mediaMap()) else putNull("media")
            }
        }

        private val main = Handler(Looper.getMainLooper())
        @Volatile private var queued = false

        /** a download can post its notification many times a second: what js gets is the state a moment later, once */
        fun push() {
            if (queued) return
            queued = true
            main.postDelayed({
                queued = false
                val r = react
                if (r != null && r.hasActiveReactInstance()) {
                    r.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java).emit("notifState", state())
                }
            }, 120)
        }
    }
}
