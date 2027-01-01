package com.sumago.fieldwork.data

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.location.LocationManager
import android.os.Build
import android.os.IBinder
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import io.github.jan.supabase.auth.auth
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.cancel
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

/**
 * M1-06. While the day is checked in, this foreground service records one location point every five
 * minutes and keeps running with the app in the background. WorkManager cannot do five minutes -
 * its periodic floor is fifteen - so a foreground service is the only shape that meets the
 * document. It stops at check-out, and if the system restarts it after a kill it re-checks the day
 * and stops itself when there is no checked-in day to track.
 */
class LocationTrackingService : Service() {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var job: Job? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        // Android 14/15 requires explicit foregroundServiceType matching the manifest declaration.
        val serviceType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION
        } else {
            0
        }
        val started = runCatching {
            ServiceCompat.startForeground(this, NOTIFICATION_ID, buildNotification(), serviceType)
        }
        if (started.isFailure) {
            Log.w(TAG, "startForeground failed: ${started.exceptionOrNull()?.message}")
            stopSelf()
            return START_NOT_STICKY
        }
        if (job == null) {
            job = scope.launch {
                while (isActive) {
                    recordOne()
                    delay(INTERVAL_MS)
                }
            }
        }
        return START_STICKY
    }

    override fun onDestroy() {
        job?.cancel()
        job = null
        scope.cancel()
        super.onDestroy()
    }

    private suspend fun recordOne() {
        // The service outlives the activity, and a restarted process comes back with nothing in
        // memory. The session is read from the persisted store, not from Session.current.
        if (Supabase.client.auth.currentUserOrNull() == null) {
            runCatching { Supabase.client.auth.loadFromStorage() }
        }
        if (Supabase.client.auth.currentUserOrNull() == null) {
            runCatching { Session.refresh() }
        }
        if (Supabase.client.auth.currentUserOrNull() == null) {
            Log.i(TAG, "POINT skipped: no stored session")
            return
        }
        if (Session.current == null) {
            runCatching { Session.refresh() }
        }
        if (Session.current?.checkOutAt != null) {
            Log.i(TAG, "POINT skipped: day already checked out, stopping")
            stopSelf()
            return
        }
        val fineOk = ContextCompat.checkSelfPermission(this, android.Manifest.permission.ACCESS_FINE_LOCATION) ==
            PackageManager.PERMISSION_GRANTED
        val coarseOk = ContextCompat.checkSelfPermission(this, android.Manifest.permission.ACCESS_COARSE_LOCATION) ==
            PackageManager.PERMISSION_GRANTED
        if (!fineOk && !coarseOk) {
            Log.i(TAG, "POINT skipped: location permission not granted")
            return
        }
        if (!com.sumago.fieldwork.ui.readLocationEnabled(this)) {
            Log.i(TAG, "POINT skipped: device location disabled")
            return
        }
        val lm = getSystemService(Context.LOCATION_SERVICE) as? LocationManager ?: return
        var loc: android.location.Location? = null
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            val provider = when {
                runCatching { lm.isProviderEnabled(LocationManager.GPS_PROVIDER) }.getOrDefault(false) ->
                    LocationManager.GPS_PROVIDER
                runCatching { lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER) }.getOrDefault(false) ->
                    LocationManager.NETWORK_PROVIDER
                else -> null
            }
            if (provider != null) {
                loc = kotlinx.coroutines.withTimeoutOrNull(12_000L) {
                    kotlinx.coroutines.suspendCancellableCoroutine<android.location.Location?> { cont ->
                        val signal = android.os.CancellationSignal()
                        cont.invokeOnCancellation { signal.cancel() }
                        runCatching {
                            lm.getCurrentLocation(provider, signal, mainExecutor) { l ->
                                if (cont.isActive) cont.resumeWith(Result.success(l))
                            }
                        }.onFailure {
                            if (cont.isActive) cont.resumeWith(Result.success(null))
                        }
                    }
                }
            }
        }
        if (loc == null) {
            loc = runCatching { lm.getLastKnownLocation(LocationManager.GPS_PROVIDER) }.getOrNull()
                ?: runCatching { lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER) }.getOrNull()
        }
        if (loc == null) {
            Log.i(TAG, "POINT skipped: no fix yet")
            return
        }
        val acc = if (loc.hasAccuracy() && loc.accuracy.isFinite()) loc.accuracy.toDouble() else null
        val res = FieldWrites.saveLocationPoint(loc.latitude, loc.longitude, acc)
        Log.i(
            TAG,
            "POINT lat=" + loc.latitude + " lon=" + loc.longitude +
                " ok=" + res.isSuccess + " err=" + res.exceptionOrNull()?.message
        )
    }

    private fun buildNotification(): android.app.Notification {
        val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "On duty location",
                NotificationManager.IMPORTANCE_LOW
            )
            channel.description = "Records your location every five minutes while you are checked in."
            manager.createNotificationChannel(channel)
        }
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("On duty")
            .setContentText("Recording your location every five minutes until you check out.")
            .setSmallIcon(android.R.drawable.ic_menu_mylocation)
            .setOngoing(true)
            .build()
    }

    companion object {
        private const val TAG = "LocationTracking"
        private const val CHANNEL_ID = "field_location_tracking"
        private const val NOTIFICATION_ID = 4711
        private const val INTERVAL_MS = 5 * 60 * 1000L

        fun start(context: Context) {
            val intent = Intent(context, LocationTrackingService::class.java)
            runCatching { ContextCompat.startForegroundService(context, intent) }
                .onFailure { Log.w(TAG, "Could not start tracking service: ${it.message}") }
        }

        fun stop(context: Context) {
            runCatching { context.stopService(Intent(context, LocationTrackingService::class.java)) }
        }
    }
}
