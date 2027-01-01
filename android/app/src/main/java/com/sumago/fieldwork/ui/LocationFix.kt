package com.sumago.fieldwork.ui

import android.Manifest
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.database.ContentObserver
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Build
import android.os.Bundle
import android.os.CancellationSignal
import android.os.Handler
import android.os.Looper
import android.provider.Settings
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
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner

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

private fun hasLocationPermission(context: Context): Boolean {
    val fine = ContextCompat.checkSelfPermission(
        context, Manifest.permission.ACCESS_FINE_LOCATION
    ) == PackageManager.PERMISSION_GRANTED
    val coarse = ContextCompat.checkSelfPermission(
        context, Manifest.permission.ACCESS_COARSE_LOCATION
    ) == PackageManager.PERMISSION_GRANTED
    return fine || coarse
}

fun readLocationEnabled(context: Context): Boolean {
    val lm = context.getSystemService(Context.LOCATION_SERVICE) as? LocationManager ?: return false
    return runCatching {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            lm.isLocationEnabled
        } else {
            lm.isProviderEnabled(LocationManager.GPS_PROVIDER) ||
                lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)
        }
    }.getOrDefault(false)
}

/**
 * Whether device location is switched on, as reactive state.
 * Initialized synchronously, listens to system location mode/provider broadcasts immediately,
 * and re-checks on ON_RESUME so toggling GPS off→on updates the UI without delay.
 */
@Composable
fun rememberLocationEnabled(): Boolean {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    var enabled by remember(context) { mutableStateOf(readLocationEnabled(context)) }

    DisposableEffect(context, lifecycleOwner) {
        fun refresh() {
            val now = readLocationEnabled(context)
            if (now != enabled) {
                android.util.Log.i("SumagoLoc", "locationEnabled -> $now")
                enabled = now
            }
        }
        refresh()
        val receiver = object : BroadcastReceiver() {
            override fun onReceive(ctx: Context?, intent: Intent?) {
                refresh()
            }
        }
        val filter = IntentFilter().apply {
            addAction(LocationManager.MODE_CHANGED_ACTION)
            addAction(LocationManager.PROVIDERS_CHANGED_ACTION)
        }
        ContextCompat.registerReceiver(
            context,
            receiver,
            filter,
            ContextCompat.RECEIVER_EXPORTED
        )
        val settingsObserver = object : ContentObserver(Handler(Looper.getMainLooper())) {
            override fun onChange(selfChange: Boolean) {
                refresh()
            }
        }
        runCatching {
            @Suppress("DEPRECATION")
            val uri = Settings.Secure.getUriFor(Settings.Secure.LOCATION_MODE)
            context.contentResolver.registerContentObserver(uri, false, settingsObserver)
        }
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) {
                refresh()
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            runCatching { context.unregisterReceiver(receiver) }
            runCatching { context.contentResolver.unregisterContentObserver(settingsObserver) }
            lifecycleOwner.lifecycle.removeObserver(observer)
        }
    }
    return enabled
}

@Composable
fun rememberDeviceFix(requestPermission: Boolean = false): DeviceFix? {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    var granted by remember { mutableStateOf(hasLocationPermission(context)) }
    val locationEnabled = rememberLocationEnabled()
    var fix by remember { mutableStateOf<DeviceFix?>(null) }

    val launcher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { result ->
        granted = result[Manifest.permission.ACCESS_FINE_LOCATION] == true ||
            result[Manifest.permission.ACCESS_COARSE_LOCATION] == true
    }

    LaunchedEffect(requestPermission) {
        if (requestPermission && !granted) {
            runCatching {
                launcher.launch(
                    arrayOf(
                        Manifest.permission.ACCESS_FINE_LOCATION,
                        Manifest.permission.ACCESS_COARSE_LOCATION
                    )
                )
            }
        }
    }

    // Re-check permission whenever returning from Settings.
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) {
                granted = hasLocationPermission(context)
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    // Keyed on both granted AND locationEnabled so turning GPS off→on immediately clears stale
    // fixes, re-registers provider listeners, and requests a fresh position.
    DisposableEffect(granted, locationEnabled) {
        val lm = context.getSystemService(Context.LOCATION_SERVICE) as? LocationManager
        if (!granted || !locationEnabled || lm == null) {
            if (!locationEnabled) fix = null
            return@DisposableEffect onDispose { }
        }

        val cancelSignal = CancellationSignal()
        var disposed = false

        fun acceptFix(location: Location) {
            if (disposed) return
            if (location.latitude.isNaN() || location.longitude.isNaN()) return
            val candidate = DeviceFix(
                latitude = location.latitude,
                longitude = location.longitude,
                accuracyM = if (location.hasAccuracy() && location.accuracy.isFinite()) location.accuracy else 0f,
                atMillis = location.time
            )
            val prev = fix
            val better = prev == null ||
                candidate.atMillis >= prev.atMillis ||
                (candidate.atMillis == prev.atMillis && candidate.accuracyM > 0f &&
                    (prev.accuracyM <= 0f || candidate.accuracyM < prev.accuracyM))
            if (better) fix = candidate
        }

        fun requestActiveFix() {
            if (disposed) return
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                val activeProvider = when {
                    runCatching { lm.isProviderEnabled(LocationManager.GPS_PROVIDER) }.getOrDefault(false) ->
                        LocationManager.GPS_PROVIDER
                    runCatching { lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER) }.getOrDefault(false) ->
                        LocationManager.NETWORK_PROVIDER
                    else -> null
                }
                if (activeProvider != null) {
                    runCatching {
                        lm.getCurrentLocation(
                            activeProvider,
                            cancelSignal,
                            context.mainExecutor
                        ) { location: Location? ->
                            if (location != null) acceptFix(location)
                        }
                    }
                }
            }
        }

        val listener = object : LocationListener {
            override fun onLocationChanged(location: Location) {
                acceptFix(location)
            }

            override fun onProviderEnabled(provider: String) {
                if (disposed) return
                runCatching {
                    lm.requestLocationUpdates(provider, 3000L, 2f, this, Looper.getMainLooper())
                }
                requestActiveFix()
            }

            override fun onProviderDisabled(provider: String) {
                if (disposed) return
                if (!readLocationEnabled(context)) fix = null
            }

            @Deprecated("Deprecated in the platform, still required by the interface")
            override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {}
        }

        // Seed only recent last-known fix while location is on (never hours-old stale coordinates).
        runCatching {
            val candidates = listOfNotNull(
                lm.getLastKnownLocation(LocationManager.GPS_PROVIDER),
                lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER)
            )
            val freshest = candidates.maxByOrNull { it.time }
            if (freshest != null) {
                val ageMs = System.currentTimeMillis() - freshest.time
                if (ageMs < 5 * 60_000L) acceptFix(freshest)
            }
        }

        requestActiveFix()

        runCatching {
            listOf(LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER).forEach { provider ->
                if (runCatching { lm.isProviderEnabled(provider) }.getOrDefault(false)) {
                    lm.requestLocationUpdates(provider, 3000L, 2f, listener, Looper.getMainLooper())
                }
            }
        }

        onDispose {
            disposed = true
            runCatching { cancelSignal.cancel() }
            runCatching { lm.removeUpdates(listener) }
        }
    }

    return if (locationEnabled) fix else null
}
