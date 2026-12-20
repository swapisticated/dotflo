package com.dotflo

import android.content.Intent
import android.os.Bundle
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.ReactApplication
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.facebook.react.modules.core.DeviceEventManagerModule

class MainActivity : ReactActivity() {

  override fun getMainComponentName(): String = "dotflo"

  private var ime = -1

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(null)
    // the keyboard's height, in dp, for the search bar and sheets. react native's own keyboard
    // events do not fire on every phone once the app draws edge to edge
    val decor = window.decorView
    decor.viewTreeObserver.addOnGlobalLayoutListener {
      val px = ViewCompat.getRootWindowInsets(decor)?.getInsets(WindowInsetsCompat.Type.ime())?.bottom ?: 0
      if (px != ime) {
        ime = px
        (application as ReactApplication).reactHost?.currentReactContext
          ?.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
          ?.emit("imeHeight", px / resources.displayMetrics.density)
      }
    }
  }

  /** Pressing home while dotflo is already home: tell the screen to close whatever is open. */
  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    if (intent.hasCategory(Intent.CATEGORY_HOME)) {
      (application as ReactApplication).reactHost?.currentReactContext
        ?.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
        ?.emit("homePressed", null)
    }
  }

  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
}
