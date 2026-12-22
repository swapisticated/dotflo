package com.dotflo

import android.accessibilityservice.AccessibilityService
import android.os.Build
import android.view.accessibility.AccessibilityEvent

/**
 * Turns the screen off as the power key does, for the double tap on the home. Android lets an app do that only
 * through an accessibility service; the other way (device admin) makes the phone ask for the pin every time and
 * ignore the fingerprint. The owner chose this one on 2026-12-22, for this one use.
 * It reads nothing and does nothing else: see res/xml/lock_service.xml.
 */
class LockService : AccessibilityService() {
    override fun onServiceConnected() { live = this }
    override fun onDestroy() { if (live === this) live = null; super.onDestroy() }
    override fun onAccessibilityEvent(event: AccessibilityEvent?) {}
    override fun onInterrupt() {}

    companion object {
        @Volatile private var live: LockService? = null
        /** true when the screen was told to lock. false: the service is not switched on, or the phone is older than android 9 */
        fun lock(): Boolean {
            val s = live ?: return false
            if (Build.VERSION.SDK_INT < 28) return false
            return s.performGlobalAction(GLOBAL_ACTION_LOCK_SCREEN)
        }
    }
}
