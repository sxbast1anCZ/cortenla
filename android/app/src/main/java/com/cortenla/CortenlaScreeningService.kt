package com.cortenla

import android.content.Context
import android.os.Build
import android.telecom.Call
import android.telecom.CallScreeningService
import androidx.annotation.RequiresApi

@RequiresApi(Build.VERSION_CODES.Q)
class CortenlaScreeningService : CallScreeningService() {

    override fun onScreenCall(callDetails: Call.Details) {
        val prefs = getSharedPreferences("cortenla_prefs", Context.MODE_PRIVATE)
        val block80x = prefs.getBoolean("block_80x", false)
        val block600 = prefs.getBoolean("block_600", false)

        val raw = callDetails.handle?.schemeSpecificPart ?: ""
        val number = when {
            raw.startsWith("+56") -> raw.removePrefix("+56")
            raw.startsWith("56") && raw.length > 9 -> raw.removePrefix("56")
            else -> raw
        }

        val shouldBlock = (block80x && number.matches(Regex("^80\\d.*"))) ||
                (block600 && number.matches(Regex("^600.*")))

        respondToCall(
            callDetails,
            CallResponse.Builder()
                .setDisallowCall(shouldBlock)
                .setRejectCall(shouldBlock)
                .setSkipCallLog(shouldBlock)
                .setSkipNotification(shouldBlock)
                .build()
        )
    }
}
