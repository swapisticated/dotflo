package com.dotflo

import android.content.Intent
import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.ReactApplication
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.facebook.react.modules.core.DeviceEventManagerModule

class MainActivity : ReactActivity() {

  override fun getMainComponentName(): String = "dotflo"

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(null)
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
