package com.dotflo

import android.app.Notification
import android.app.RemoteInput
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.media.MediaMetadata
import android.media.session.MediaController
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.os.Bundle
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
        }
    }

    fun togglePlay() {
        val c = controller() ?: return
        if (c.playbackState?.state == PlaybackState.STATE_PLAYING) c.transportControls.pause() else c.transportControls.play()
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
                if (s?.mediaMap() != null) putMap("media", s.mediaMap()) else putNull("media")
            }
        }

        fun push() {
            val r = react ?: return
            if (!r.hasActiveReactInstance()) return
            r.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java).emit("notifState", state())
        }
    }
}
