package com.cortenla

import android.app.Activity
import android.app.role.RoleManager
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.os.Build
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableNativeMap

class CallFilterModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    companion object {
        private const val MODULE_NAME = "CallFilterModule"
        private const val PREFS_NAME = "cortenla_prefs"
        private const val KEY_BLOCK_80X = "block_80x"
        private const val KEY_BLOCK_600 = "block_600"
        private const val REQUEST_ROLE_CODE = 42
    }

    private var pendingRolePromise: Promise? = null

    private val prefs: SharedPreferences
        get() = reactContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    init {
        reactContext.addActivityEventListener(object : BaseActivityEventListener() {
            override fun onActivityResult(
                activity: Activity,
                requestCode: Int,
                resultCode: Int,
                data: Intent?
            ) {
                if (requestCode == REQUEST_ROLE_CODE) {
                    // On Android 14+, the system may redirect to Settings instead of showing a
                    // dialog, returning RESULT_CANCELED even when the role was actually granted.
                    // Always query isRoleHeld() to get the real state.
                    val granted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        val roleManager = activity.getSystemService(RoleManager::class.java)
                        roleManager.isRoleHeld(RoleManager.ROLE_CALL_SCREENING)
                    } else {
                        false
                    }
                    pendingRolePromise?.resolve(granted)
                    pendingRolePromise = null
                }
            }
        })
    }

    override fun getName() = MODULE_NAME

    @ReactMethod
    fun getSettings(promise: Promise) {
        val result = WritableNativeMap()
        result.putBoolean("block80x", prefs.getBoolean(KEY_BLOCK_80X, false))
        result.putBoolean("block600", prefs.getBoolean(KEY_BLOCK_600, false))
        promise.resolve(result)
    }

    @ReactMethod
    fun setBlock80x(enabled: Boolean, promise: Promise) {
        prefs.edit().putBoolean(KEY_BLOCK_80X, enabled).apply()
        promise.resolve(null)
    }

    @ReactMethod
    fun setBlock600(enabled: Boolean, promise: Promise) {
        prefs.edit().putBoolean(KEY_BLOCK_600, enabled).apply()
        promise.resolve(null)
    }

    @ReactMethod
    fun hasScreeningRole(promise: Promise) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val roleManager = reactContext.getSystemService(RoleManager::class.java)
            promise.resolve(roleManager.isRoleHeld(RoleManager.ROLE_CALL_SCREENING))
        } else {
            promise.resolve(false)
        }
    }

    @ReactMethod
    fun requestScreeningRole(promise: Promise) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            promise.reject("UNSUPPORTED", "Requiere Android 10 o superior")
            return
        }

        val activity = reactContext.currentActivity
        if (activity == null) {
            promise.reject("NO_ACTIVITY", "No hay actividad disponible")
            return
        }

        val roleManager = activity.getSystemService(RoleManager::class.java)
        if (roleManager.isRoleHeld(RoleManager.ROLE_CALL_SCREENING)) {
            promise.resolve(true)
            return
        }

        pendingRolePromise = promise
        activity.startActivityForResult(
            roleManager.createRequestRoleIntent(RoleManager.ROLE_CALL_SCREENING),
            REQUEST_ROLE_CODE
        )
    }
}
