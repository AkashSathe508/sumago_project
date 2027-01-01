package com.sumago.fieldwork.ui.components

import android.content.Context
import android.os.Build
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.provider.Settings
import android.util.Log
import android.view.HapticFeedbackConstants
import android.view.View
import com.sumago.fieldwork.BuildConfig

/**
 * Reliable semantic haptic feedback across stock Android and OEM ROMs.
 *
 * Strategy:
 * 1. Try [View.performHapticFeedback] with the modern semantic constant (API 30+/34+).
 * 2. If it returns `false` (OEM lacks the primitive or ignores the constant), try a classic
 *    view constant (`VIRTUAL_KEY` / `LONG_PRESS`).
 * 3. If that still returns `false` and the user has NOT disabled touch feedback globally, fall
 *    back to `VibratorManager`/`Vibrator` with `VibrationEffect.createPredefined` (or one-shot).
 */
object SumagoHaptics {
    private const val TAG = "SumagoHaptics"

    private fun systemTouchFeedbackOn(context: Context): Boolean = runCatching {
        @Suppress("DEPRECATION")
        Settings.System.getInt(context.contentResolver, Settings.System.HAPTIC_FEEDBACK_ENABLED, 1) != 0
    }.getOrDefault(true)

    private fun vibratorOf(context: Context): Vibrator? = runCatching {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val vm = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
            vm?.defaultVibrator
        } else {
            @Suppress("DEPRECATION")
            context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
        }
    }.getOrNull()

    private fun vibrateFallback(view: View, predefinedEffect: Int, fallbackMs: Long, amplitude: Int) {
        val ctx = view.context
        if (!systemTouchFeedbackOn(ctx)) return
        val vib = vibratorOf(ctx) ?: return
        if (!vib.hasVibrator()) return
        runCatching {
            val effect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                VibrationEffect.createPredefined(predefinedEffect)
            } else {
                VibrationEffect.createOneShot(fallbackMs, amplitude)
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                val attrs = VibrationAttributes.Builder()
                    .setUsage(VibrationAttributes.USAGE_TOUCH)
                    .build()
                vib.vibrate(effect, attrs)
            } else {
                @Suppress("DEPRECATION")
                vib.vibrate(effect)
            }
        }.onFailure { t ->
            if (BuildConfig.DEBUG) Log.d(TAG, "predefined vibrate failed, trying one-shot", t)
            runCatching {
                vib.vibrate(VibrationEffect.createOneShot(fallbackMs, amplitude))
            }
        }
    }

    private fun perform(
        view: View,
        primaryCode: Int,
        secondaryCode: Int,
        predefinedEffect: Int,
        fallbackMs: Long,
        amplitude: Int = 140
    ) {
        if (runCatching { view.performHapticFeedback(primaryCode) }.getOrDefault(false)) return
        if (secondaryCode != primaryCode &&
            runCatching { view.performHapticFeedback(secondaryCode) }.getOrDefault(false)
        ) {
            return
        }
        vibrateFallback(view, predefinedEffect, fallbackMs, amplitude)
    }

    /** Positive completion: login success, check-in/out saved, form submitted, review approved. */
    fun confirm(view: View) {
        val primary = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            HapticFeedbackConstants.CONFIRM
        } else {
            HapticFeedbackConstants.VIRTUAL_KEY
        }
        val effect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            VibrationEffect.EFFECT_CLICK
        } else 0
        perform(view, primary, HapticFeedbackConstants.VIRTUAL_KEY, effect, 28L, 180)
    }

    /** Error, validation failure, denied permission, or failed network/login action. */
    fun reject(view: View) {
        val primary = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            HapticFeedbackConstants.REJECT
        } else {
            HapticFeedbackConstants.LONG_PRESS
        }
        val effect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            VibrationEffect.EFFECT_DOUBLE_CLICK
        } else 0
        perform(view, primary, HapticFeedbackConstants.LONG_PRESS, effect, 55L, 220)
    }

    /** Crisp mechanical tick for bottom tabs, segmented controls, chips, and steppers. */
    fun tick(view: View) {
        val primary = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            HapticFeedbackConstants.SEGMENT_TICK
        } else {
            HapticFeedbackConstants.CLOCK_TICK
        }
        val effect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            VibrationEffect.EFFECT_TICK
        } else 0
        perform(view, primary, HapticFeedbackConstants.CLOCK_TICK, effect, 12L, 90)
    }

    /** Stateful toggle feedback for switches and selectable options. */
    fun toggle(view: View, on: Boolean) {
        val primary = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            if (on) HapticFeedbackConstants.TOGGLE_ON else HapticFeedbackConstants.TOGGLE_OFF
        } else {
            HapticFeedbackConstants.CLOCK_TICK
        }
        val effect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            if (on) VibrationEffect.EFFECT_CLICK else VibrationEffect.EFFECT_TICK
        } else 0
        perform(view, primary, HapticFeedbackConstants.CLOCK_TICK, effect, if (on) 18L else 10L, 120)
    }

    /** Standard light confirmation for primary/secondary button taps and camera shutter. */
    fun click(view: View) {
        val effect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            VibrationEffect.EFFECT_CLICK
        } else 0
        perform(view, HapticFeedbackConstants.VIRTUAL_KEY, HapticFeedbackConstants.KEYBOARD_TAP, effect, 18L, 140)
    }

    /** Subtle edge-swipe start feedback for predictive back gestures. */
    fun gestureStart(view: View) {
        val primary = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            HapticFeedbackConstants.GESTURE_START
        } else {
            HapticFeedbackConstants.CLOCK_TICK
        }
        val effect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            VibrationEffect.EFFECT_TICK
        } else 0
        perform(view, primary, HapticFeedbackConstants.CLOCK_TICK, effect, 12L, 100)
    }
}
