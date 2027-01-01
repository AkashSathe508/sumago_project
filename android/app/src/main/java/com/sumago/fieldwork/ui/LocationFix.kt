package com.sumago.fieldwork.ui

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Build
import android.os.Bundle
import android.os.Looper
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.ContextCompat

/**
 * One position from the platform location provider: what the map is centred on and what a place
 * tag is stamped with. No Play Services, no extra dependency.
 *
 * Null means "no position", and every screen must render that honestly rather than inventing a
 * coordinate. That covers permission denied, location switched off, and a device that has not
 * produced a fix yet.
 */
data class DeviceFix(
    val latitude: Double,
    val longitude: Double,
    val accuracyM: Float,
    val atMillis: Long = 0L
)

@Composable
fun rememberDeviceFix(): DeviceFix? {
    val context = LocalContext.current
    var granted by remember {
        mutableStateOf(
            ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) ==
                PackageManager.PERMISSION_GRANTED
        )
    }
    var fix by remember { mutableStateOf<DeviceFix?>(null) }

    val launcher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { ok -> granted = ok }

    LaunchedEffect(Unit) {
        if (!granted) {
            runCatching { launcher.launch(Manifest.permission.ACCESS_FINE_LOCATION) }
        }
    }

    DisposableEffect(granted) {
        val lm = context.getSystemService(Context.LOCATION_SERVICE) as? LocationManager
        if (!granted || lm == null) {
            return@DisposableEffect onDispose { }
        }
        val listener = object : LocationListener {
            override fun onLocationChanged(location: Location) {
                fix = DeviceFix(location.latitude, location.longitude, location.accuracy, location.time)
            }

            override fun onProviderEnabled(provider: String) {}

            override fun onProviderDisabled(provider: String) {}

            @Deprecated("Deprecated in the platform, still required by the interface")
            override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {}
        }

        runCatching {
            val last = lm.getLastKnownLocation(LocationManager.GPS_PROVIDER)
                ?: lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER)
            if (last != null) {
                fix = DeviceFix(last.latitude, last.longitude, last.accuracy, last.time)
            }
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            runCatching {
                lm.getCurrentLocation(
                    LocationManager.GPS_PROVIDER,
                    null,
                    context.mainExecutor
                ) { location: Location? ->
                    if (location != null) {
                        fix = DeviceFix(location.latitude, location.longitude, location.accuracy, location.time)
                    }
                }
            }
        }

        runCatching {
            listOf(LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER).forEach { provider ->
                if (lm.isProviderEnabled(provider)) {
                    lm.requestLocationUpdates(provider, 3000L, 2f, listener, Looper.getMainLooper())
                }
            }
        }

        onDispose {
            runCatching { lm.removeUpdates(listener) }
        }
    }

    return fix
}
/**
 * Whether device location is switched on, as observable state. A plain read of
 * LocationManager.isLocationEnabled is not observable, so a screen keeps whatever value it saw at
 * its last recomposition - which is how a check-in could still walk a user to a selfie with
 * location switched off. This re-reads once a second.
 */
@Composable
fun rememberLocationEnabled(): Boolean {
    val context = LocalContext.current
    var enabled by remember { mutableStateOf(true) }
    LaunchedEffect(Unit) {
        while (true) {
            val lm = context.getSystemService(Context.LOCATION_SERVICE) as? LocationManager
            enabled = runCatching { lm?.isLocationEnabled ?: true }.getOrDefault(true)
            kotlinx.coroutines.delay(1000)
        }
    }
    return enabled
}