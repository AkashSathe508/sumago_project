package com.sumago.fieldwork.ui.components

import android.content.Context
import android.media.AudioAttributes
import android.os.Build
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.util.Log
import android.view.View
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.sumago.fieldwork.BuildConfig

/**
 * In-app semantic haptic feedback routed through the MEDIA vibration channel (`USAGE_MEDIA`),
 * so haptics work reliably regardless of the system touch-feedback setting being set to 0.
 *
 * Gated solely by the in-app [enabled] toggle (default `true`, persisted in SharedPreferences).
 */
object SumagoHaptics {
    private const val TAG = "SumagoHaptics"
    private const val PREFS_NAME = "sumago_haptics_prefs"
    private const val KEY_ENABLED = "haptics_enabled"

    var enabled: Boolean by mutableStateOf(true)
        private set

    @Volatile
    private var appContext: Context? = null

    fun attach(context: Context) {
        val ctx = context.applicationContext
        appContext = ctx
        enabled = runCatching {
            ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .getBoolean(KEY_ENABLED, true)
        }.getOrDefault(true)
    }

    fun setEnabled(context: Context, value: Boolean) {
        val ctx = context.applicationContext
        appContext = ctx
        enabled = value
        runCatching {
            ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .edit()
                .putBoolean(KEY_ENABLED, value)
                .apply()
        }
    }

    private fun vibratorOf(context: Context): Vibrator? = runCatching {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val vm = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
            vm?.defaultVibrator
        } else {
            @Suppress("DEPRECATION")
            context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
        }
    }.getOrNull()

    private fun safeAmplitude(vib: Vibrator, requested: Int): Int {
        val hasAmp = runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) vib.hasAmplitudeControl() else false
        }.getOrDefault(false)
        return if (hasAmp) requested.coerceIn(1, 255) else VibrationEffect.DEFAULT_AMPLITUDE
    }

    private fun dispatchMedia(vib: Vibrator, effect: VibrationEffect) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val attrs = VibrationAttributes.Builder()
                .setUsage(VibrationAttributes.USAGE_MEDIA)
                .build()
            vib.vibrate(effect, attrs)
        } else {
            @Suppress("DEPRECATION")
            val audioAttrs = AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build()
            @Suppress("DEPRECATION")
            vib.vibrate(effect, audioAttrs)
        }
    }

    private fun vibrate(
        label: String,
        context: Context,
        predefinedEffect: Int?,
        durationMs: Long,
        amplitude: Int,
        waveformTimings: LongArray? = null,
        waveformAmps: IntArray? = null
    ) {
        if (!enabled) {
            if (BuildConfig.DEBUG) Log.i(TAG, "$label: skipped (in-app haptics disabled)")
            return
        }
        val vib = vibratorOf(context)
        if (vib == null) {
            if (BuildConfig.DEBUG) Log.w(TAG, "$label: skipped (vibrator=null)")
            return
        }
        val hasVib = runCatching { vib.hasVibrator() }.getOrDefault(false)
        if (!hasVib) {
            if (BuildConfig.DEBUG) Log.w(TAG, "$label: skipped (hasVibrator=false)")
            return
        }

        val amp = safeAmplitude(vib, amplitude)
        val predefinedSupported = if (predefinedEffect != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            val state = runCatching { vib.areAllEffectsSupported(predefinedEffect) }
                .getOrDefault(Vibrator.VIBRATION_EFFECT_SUPPORT_UNKNOWN)
            state == Vibrator.VIBRATION_EFFECT_SUPPORT_YES
        } else {
            false
        }

        runCatching {
            when {
                waveformTimings != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O -> {
                    val amps = if (waveformAmps != null && amp != VibrationEffect.DEFAULT_AMPLITUDE) {
                        waveformAmps
                    } else {
                        IntArray(waveformTimings.size) { i ->
                            if (i % 2 == 1) VibrationEffect.DEFAULT_AMPLITUDE else 0
                        }
                    }
                    val effect = VibrationEffect.createWaveform(waveformTimings, amps, -1)
                    dispatchMedia(vib, effect)
                    if (BuildConfig.DEBUG) {
                        Log.i(TAG, "$label: USAGE_MEDIA waveform ok (timings=${waveformTimings.contentToString()}, amp=$amp)")
                    }
                }
                predefinedSupported && predefinedEffect != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q -> {
                    val effect = VibrationEffect.createPredefined(predefinedEffect)
                    dispatchMedia(vib, effect)
                    if (BuildConfig.DEBUG) {
                        Log.i(TAG, "$label: USAGE_MEDIA predefined=$predefinedEffect ok")
                    }
                }
                Build.VERSION.SDK_INT >= Build.VERSION_CODES.O -> {
                    val effect = VibrationEffect.createOneShot(durationMs, amp)
                    dispatchMedia(vib, effect)
                    if (BuildConfig.DEBUG) {
                        Log.i(TAG, "$label: USAGE_MEDIA oneShot(${durationMs}ms, amp=$amp) ok")
                    }
                }
                else -> {
                    @Suppress("DEPRECATION")
                    vib.vibrate(durationMs)
                    if (BuildConfig.DEBUG) Log.i(TAG, "$label: legacy vibrate(${durationMs}ms)")
                }
            }
        }.onFailure { t ->
            Log.e(TAG, "$label: USAGE_MEDIA vibrate failed", t)
        }
    }

    /** Positive completion: login success, check-in/out saved, form submitted, review approved. */
    fun confirm(view: View) {
        vibrate(
            label = "confirm",
            context = view.context,
            predefinedEffect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) VibrationEffect.EFFECT_CLICK else null,
            durationMs = 28L,
            amplitude = 210
        )
    }

    /** Error, validation failure, denied permission, or failed network/login action. */
    fun reject(view: View) {
        vibrate(
            label = "reject",
            context = view.context,
            predefinedEffect = null,
            durationMs = 55L,
            amplitude = 240,
            waveformTimings = longArrayOf(0L, 35L, 45L, 55L),
            waveformAmps = intArrayOf(0, 220, 0, 255)
        )
    }

    /** Crisp mechanical tick for bottom tabs, segmented controls, chips, and steppers. */
    fun tick(view: View) {
        vibrate(
            label = "tick",
            context = view.context,
            predefinedEffect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) VibrationEffect.EFFECT_TICK else null,
            durationMs = 14L,
            amplitude = 155
        )
    }

    /** Stateful toggle feedback for switches and password reveal eyes. */
    fun toggle(view: View, on: Boolean) {
        vibrate(
            label = "toggle($on)",
            context = view.context,
            predefinedEffect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                if (on) VibrationEffect.EFFECT_CLICK else VibrationEffect.EFFECT_TICK
            } else null,
            durationMs = if (on) 22L else 14L,
            amplitude = if (on) 190 else 150
        )
    }

    /** Standard click feedback for primary/secondary buttons and camera shutter. */
    fun click(view: View) {
        vibrate(
            label = "click",
            context = view.context,
            predefinedEffect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) VibrationEffect.EFFECT_CLICK else null,
            durationMs = 18L,
            amplitude = 185
        )
    }

    /** Subtle edge-swipe start feedback for predictive back gestures. */
    fun gestureStart(view: View) {
        vibrate(
            label = "gestureStart",
            context = view.context,
            predefinedEffect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) VibrationEffect.EFFECT_TICK else null,
            durationMs = 12L,
            amplitude = 140
        )
    }

    /** 60ms celebration pulse for check-in confirmation (respects in-app switch & animationsOn). */
    fun celebrate(view: View) {
        vibrate(
            label = "celebrate",
            context = view.context,
            predefinedEffect = null,
            durationMs = 60L,
            amplitude = 225
        )
    }
}
