package com.sumago.fieldwork.ui.components

import android.animation.ValueAnimator
import android.database.ContentObserver
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.callbackFlow

/**
 * Shared motion specs (Section 2.6) gated on the system reduced-motion setting.
 * Uses ValueAnimator.areAnimatorsEnabled() (API 26+) plus live ContentObserver on
 * Settings.Global.ANIMATOR_DURATION_SCALE so toggling animations updates immediately.
 */
object SumagoMotion {
    val StandardEasing = CubicBezierEasing(0.2f, 0f, 0f, 1f)
    val EmphasizedEnterEasing = CubicBezierEasing(0.05f, 0.7f, 0.1f, 1f)
    val ExitEasing = CubicBezierEasing(0.3f, 0f, 0.8f, 0.15f)

    const val MICRO_MS = 150
    const val STANDARD_MS = 250
    const val EMPHASIZED_MS = 300
    const val EXIT_MS = 200
    const val STAGGER_MS = 40
    const val STAGGER_CAP = 6

    fun <T> microSpec(enabled: Boolean) =
        if (enabled) tween<T>(durationMillis = MICRO_MS, easing = StandardEasing) else snap()

    fun <T> standardSpec(enabled: Boolean) =
        if (enabled) tween<T>(durationMillis = STANDARD_MS, easing = StandardEasing) else snap()

    fun <T> exitSpec(enabled: Boolean) =
        if (enabled) tween<T>(durationMillis = EXIT_MS, easing = ExitEasing) else snap()

    fun <T> interruptibleSpring(enabled: Boolean) =
        if (enabled) spring<T>(dampingRatio = 0.85f, stiffness = 380f) else snap()

    fun animatorsEnabled(): Boolean = runCatching { ValueAnimator.areAnimatorsEnabled() }.getOrDefault(true)
}

@Composable
fun rememberAnimationsEnabled(): Boolean {
    val context = LocalContext.current
    val enabled by produceState(initialValue = SumagoMotion.animatorsEnabled(), context) {
        val resolver = context.contentResolver
        val uri: Uri? = Settings.Global.getUriFor(Settings.Global.ANIMATOR_DURATION_SCALE)
        if (uri == null) {
            value = SumagoMotion.animatorsEnabled()
            return@produceState
        }
        callbackFlow {
            fun readScale(): Boolean {
                val scale = runCatching {
                    Settings.Global.getFloat(resolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f)
                }.getOrDefault(1f)
                return scale > 0f && SumagoMotion.animatorsEnabled()
            }
            trySend(readScale())
            val observer = object : ContentObserver(Handler(Looper.getMainLooper())) {
                override fun onChange(selfChange: Boolean, uri: Uri?) {
                    trySend(readScale())
                }
            }
            resolver.registerContentObserver(uri, false, observer)
            awaitClose { resolver.unregisterContentObserver(observer) }
        }.collect { value = it }
    }
    return enabled
}

/**
 * Interruptible press-scale feedback using Animatable + spring(0.85, 380).
 */
@Composable
fun Modifier.sumagoPressScale(
    interactionSource: MutableInteractionSource,
    pressedScale: Float = 0.96f
): Modifier {
    val enabled = rememberAnimationsEnabled()
    val pressed = interactionSource.collectIsPressedAsState().value
    val scale = remember { Animatable(1f) }

    LaunchedEffect(pressed, enabled) {
        val target = if (pressed) pressedScale else 1f
        if (enabled) {
            scale.animateTo(target, SumagoMotion.interruptibleSpring(true))
        } else {
            scale.snapTo(target)
        }
    }

    return this.graphicsLayer {
        scaleX = scale.value
        scaleY = scale.value
    }
}

/**
 * Utility spring animation spec for expandable or draggable content.
 */
fun defaultFloatSpring(enabled: Boolean) =
    if (enabled) spring<Float>(dampingRatio = 0.85f, stiffness = 380f)
    else snap()
