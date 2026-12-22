package com.dotflo

import android.content.Intent
import android.graphics.PixelFormat
import android.graphics.drawable.ColorDrawable
import android.util.Log
import android.view.WindowManager
import android.os.Build
import android.os.Bundle
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.ReactApplication
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.facebook.react.modules.core.DeviceEventManagerModule

import expo.modules.ReactActivityDelegateWrapper

class MainActivity : ReactActivity() {
  private var ime = -1

  private fun emit(event: String, value: Any?) {
    (application as ReactApplication).reactHost?.currentReactContext
      ?.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
      ?.emit(event, value)
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    setTheme(R.style.AppTheme)
    super.onCreate(null)
    backdrop()
    // the keyboard's height, in dp, for the search bar and sheets. react native's own keyboard
    // events do not fire on every phone once the app draws edge to edge
    val decor = window.decorView
    decor.viewTreeObserver.addOnGlobalLayoutListener {
      val px = ViewCompat.getRootWindowInsets(decor)?.getInsets(WindowInsetsCompat.Type.ime())?.bottom ?: 0
      if (px != ime) {
        ime = px
        emit("imeHeight", px / resources.displayMetrics.density)
      }
    }
  }

  /**
   * What is behind the home: the dim over the wallpaper, or a plain colour with no wallpaper at all. It is the window's
   * own background, so it is in every frame from the first one. A view drawn from JavaScript arrives a moment late
   * and the bare wallpaper showed through until then. Kept between starts: it is set here before JavaScript runs.
   */
  fun backdrop() {
    val prefs = getSharedPreferences("dotflo", MODE_PRIVATE)
    if (!prefs.contains("backdrop")) return
    // the window stays see-through whatever the colour. left to itself android makes it solid for a solid colour and
    // does not make it see-through again when the wallpaper is turned back on: the wallpaper then stays hidden (black)
    window.setFormat(PixelFormat.TRANSLUCENT)
    window.setBackgroundDrawable(ColorDrawable(prefs.getInt("backdrop", 0)))
    if (prefs.getBoolean("wall", true)) window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WALLPAPER)
    else window.clearFlags(WindowManager.LayoutParams.FLAG_SHOW_WALLPAPER)
  }

  /**
   * Pressing home while dotflo is already home: tell the screen to close whatever is open. It also says whether dotflo
   * was in front. In front, the close may be seen and can move. Not in front (a swipe up from the bar), android is
   * already moving the whole window, so everything must be shut at once.
   */
  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    Log.d("dotflo", "newIntent home=${intent.hasCategory(Intent.CATEGORY_HOME)} focus=${hasWindowFocus()}")
    if (intent.hasCategory(Intent.CATEGORY_HOME)) {
      emit("homePressed", hasWindowFocus())
    }
  }

  // one line each in logcat (adb logcat -s dotflo), to see in what order android tells us things during the home gesture
  override fun onPause() { super.onPause(); Log.d("dotflo", "pause") }
  override fun onStart() { super.onStart(); Log.d("dotflo", "start") }
  override fun onResume() {
    super.onResume()
    Log.d("dotflo", "resume")
    // when the first two frames after coming back are drawn: a long wait here is ours, a long wait before "start" is android's
    var n = 0
    val cb = object : android.view.Choreographer.FrameCallback {
      override fun doFrame(t: Long) {
        Log.d("dotflo", "frame ${++n} after resume")
        if (n < 2) android.view.Choreographer.getInstance().postFrameCallback(this)
      }
    }
    android.view.Choreographer.getInstance().postFrameCallback(cb)
  }
  override fun onStop() { super.onStop(); Log.d("dotflo", "stop") }
  override fun onWindowFocusChanged(hasFocus: Boolean) { super.onWindowFocusChanged(hasFocus); Log.d("dotflo", "focus $hasFocus") }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "main"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate {
    return ReactActivityDelegateWrapper(
          this,
          BuildConfig.IS_NEW_ARCHITECTURE_ENABLED,
          object : DefaultReactActivityDelegate(
              this,
              mainComponentName,
              fabricEnabled
          ){})
  }

  /**
    * Align the back button behavior with Android S
    * where moving root activities to background instead of finishing activities.
    * @see <a href="https://developer.android.com/reference/android/app/Activity#onBackPressed()">onBackPressed</a>
    */
  override fun invokeDefaultOnBackPressed() {
      if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.R) {
          if (!moveTaskToBack(false)) {
              // For non-root activities, use the default implementation to finish them.
              super.invokeDefaultOnBackPressed()
          }
          return
      }

      // Use the default back button implementation on Android S
      // because it's doing more than [Activity.moveTaskToBack] in fact.
      super.invokeDefaultOnBackPressed()
  }
}
