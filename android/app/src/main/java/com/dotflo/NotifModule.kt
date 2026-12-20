package com.dotflo

import com.facebook.react.bridge.*

class NotifModule(private val ctx: ReactApplicationContext) : ReactContextBaseJavaModule(ctx) {
    override fun getName() = "NotifModule"

    override fun initialize() {
        NotifService.react = ctx
    }

    @ReactMethod
    fun getState(promise: Promise) = promise.resolve(NotifService.state())

    @ReactMethod
    fun reply(key: String, text: String, promise: Promise) =
        promise.resolve(NotifService.instance?.reply(key, text) ?: false)

    @ReactMethod
    fun markSeen(key: String) {
        NotifService.instance?.markSeen(key)
    }

    @ReactMethod
    fun togglePlay() {
        NotifService.instance?.togglePlay()
    }

    @ReactMethod
    fun media(cmd: String, position: Double) {
        runCatching { NotifService.instance?.media(cmd, position) }
    }

    @ReactMethod
    fun act(key: String, i: Int, promise: Promise) =
        promise.resolve(runCatching { NotifService.instance?.act(key, i) }.getOrNull() ?: false)

    @ReactMethod
    fun open(key: String, promise: Promise) =
        promise.resolve(runCatching { NotifService.instance?.open(key) }.getOrNull() ?: false)
}
