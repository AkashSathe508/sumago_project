package com.sumago.fieldwork.ui.components

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import kotlinx.coroutines.launch
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import kotlin.math.min

/**
 * The motion numbers from the spec, in one place so every screen moves the same way.
 *
 * Budget: tap to visible change <= 100ms, progress appears at 300ms, nothing past 400ms except the
 * one 600ms check-in celebration. Every value here is a ceiling, and all of it collapses to an
 * instant change when the system animation scale is zero.
 */
object Motion {
    // Easing, straight from the spec's Material 3 tokens.
    val EmphasizedDecelerate = CubicBezierEasing(0.05f, 0.7f, 0.1f, 1f)
    val EmphasizedAccelerate = CubicBezierEasing(0.3f, 0f, 0.8f, 0.15f)
    val Standard = CubicBezierEasing(0.2f, 0f, 0f, 1f)
    val StandardDecelerate = CubicBezierEasing(0f, 0f, 0f, 1f)
    val StandardAccelerate = CubicBezierEasing(0.3f, 0f, 1f, 1f)

    // Durations.
    const val PRESS_DOWN_MS = 90
    const val PRESS_UP_MS = 180
    const val UTILITY_MS = 150
    const val UTILITY_LONG_MS = 200
    const val SETTLE_MS = 250
    const val ENTER_MS = 300
    const val CELEBRATION_MS = 600

    // Springs: damping ratio, stiffness.
    const val SETTLE_DAMPING = 0.7f
    const val SETTLE_STIFFNESS = 500f
    const val BOUNCE_DAMPING = 0.45f
    const val BOUNCE_STIFFNESS = 380f
    const val ENTER_DAMPING = 0.85f
    const val ENTER_STIFFNESS = 400f
    const val EXIT_DAMPING = 1.0f
    const val EXIT_STIFFNESS = 900f
    const val QUICK_DAMPING = 0.9f
    const val QUICK_STIFFNESS = 1400f
    const val PRESS_DAMPING = 0.6f
    const val PRESS_STIFFNESS = 900f

    fun <T> settle(enabled: Boolean) =
        if (enabled) spring<T>(dampingRatio = SETTLE_DAMPING, stiffness = SETTLE_STIFFNESS)
        else tween(durationMillis = 0)

    fun <T> enter(enabled: Boolean) =
        if (enabled) spring<T>(dampingRatio = ENTER_DAMPING, stiffness = ENTER_STIFFNESS)
        else tween(durationMillis = 0)

    fun <T> quick(enabled: Boolean) =
        if (enabled) spring<T>(dampingRatio = QUICK_DAMPING, stiffness = QUICK_STIFFNESS)
        else tween(durationMillis = 0)

    /** Stagger between rows: 24ms, six rows maximum, so the whole pass stays under 320ms. */
    fun staggerDelayMs(index: Int): Int = min(index, 5) * 24
}

/**
 * Item 2: a row that arrives on first load only. 200ms, translateY 12dp to 0, alpha 0 to 1,
 * 24ms between rows, and nothing at all once [animate] is false (refresh, back, after a tap).
 */
@Composable
fun Modifier.staggerIn(index: Int, animate: Boolean): Modifier {
    val animationsOn = rememberAnimationsEnabled() && animate
    val progress = remember { Animatable(if (animationsOn) 0f else 1f) }
    LaunchedEffect(index, animate) {
        if (animationsOn) {
            kotlinx.coroutines.delay(Motion.staggerDelayMs(index).toLong())
            progress.animateTo(1f, tween(durationMillis = 200, easing = Motion.StandardDecelerate))
        } else {
            progress.snapTo(1f)
        }
    }
    return this.graphicsLayer {
        alpha = progress.value
        translationY = (1f - progress.value) * 12.dp.toPx()
    }
}

/**
 * Item 16: a quiet change lands in its own slot. 250ms, scale 0.6 to 1, alpha 0 to 1, then one
 * 120ms flash of 8 percent tint. It never travels across the screen.
 */
@Composable
fun Modifier.quietAppear(key: Any?): Modifier {
    val animationsOn = rememberAnimationsEnabled()
    val scale = remember(key) { Animatable(if (animationsOn) 0.6f else 1f) }
    val alpha = remember(key) { Animatable(if (animationsOn) 0f else 1f) }
    LaunchedEffect(key) {
        if (animationsOn) {
            kotlinx.coroutines.coroutineScope {
                launch {
                    scale.animateTo(1f, spring(dampingRatio = Motion.SETTLE_DAMPING, stiffness = Motion.SETTLE_STIFFNESS))
                }
                launch {
                    alpha.animateTo(1f, tween(durationMillis = 250, easing = Motion.StandardDecelerate))
                }
            }
        } else {
            scale.snapTo(1f); alpha.snapTo(1f)
        }
    }
    return this.graphicsLayer {
        scaleX = scale.value
        scaleY = scale.value
        this.alpha = alpha.value
    }
}

/**
 * Item 5: content grows from the point that was tapped, not from its own centre.
 * 200ms, scale 0.92 to 1, alpha 0 to 1.
 */
@Composable
fun Modifier.growFromOrigin(
    origin: TransformOrigin = TransformOrigin(0.5f, 1f),
    animate: Boolean = true
): Modifier {
    val animationsOn = rememberAnimationsEnabled() && animate
    val progress = remember { Animatable(if (animationsOn) 0f else 1f) }
    LaunchedEffect(animate) {
        if (animationsOn) {
            progress.animateTo(1f, tween(durationMillis = Motion.UTILITY_LONG_MS, easing = Motion.Standard))
        } else {
            progress.snapTo(1f)
        }
    }
    return this.graphicsLayer {
        transformOrigin = origin
        val s = 0.92f + 0.08f * progress.value
        scaleX = s
        scaleY = s
        alpha = progress.value
    }
}

/**
 * Item 8: squash on impact for primary buttons. 90ms down to scaleX 1.03 / scaleY 0.97, 180ms back.
 * The visual is capped at 3 percent; the touch region is never scaled.
 */
@Composable
fun Modifier.squashPress(interactionSource: MutableInteractionSource): Modifier {
    val animationsOn = rememberAnimationsEnabled()
    val pressed = interactionSource.collectIsPressedAsState().value
    val press = remember { Animatable(0f) }
    LaunchedEffect(pressed, animationsOn) {
        if (!animationsOn) {
            press.snapTo(0f)
        } else if (pressed) {
            press.animateTo(1f, tween(durationMillis = Motion.PRESS_DOWN_MS, easing = Motion.Standard))
        } else {
            press.animateTo(0f, tween(durationMillis = Motion.PRESS_UP_MS, easing = Motion.Standard))
        }
    }
    return this.graphicsLayer {
        scaleX = 1f + 0.03f * press.value
        scaleY = 1f - 0.03f * press.value
    }
}

/**
 * Item 1: digits roll as the number changes. 180ms per column, the new digit rising 16dp into
 * place, the old one leaving upward, 20ms per place with three places maximum.
 */
@Composable
fun RollingText(
    text: String,
    style: TextStyle,
    modifier: Modifier = Modifier
) {
    val animationsOn = rememberAnimationsEnabled()
    androidx.compose.foundation.layout.Row(
        modifier = modifier.clearAndSetSemantics { contentDescription = text }
    ) {
        text.forEachIndexed { index, ch ->
            if (ch.isDigit()) {
                // Places are counted from the right so the ones column leads.
                val place = text.length - 1 - index
                AnimatedContent(
                    targetState = ch,
                    transitionSpec = {
                        val delay = if (animationsOn) min(place, 2) * 20 else 0
                        (slideInVertically(
                            animationSpec = tween(180, delayMillis = delay, easing = Motion.StandardDecelerate)
                        ) { h -> h } + fadeIn(
                            tween(180, delayMillis = delay, easing = Motion.StandardDecelerate),
                            initialAlpha = 0.4f
                        )) togetherWith
                            (slideOutVertically(
                                animationSpec = tween(180, delayMillis = delay, easing = Motion.StandardAccelerate)
                            ) { h -> -h } + fadeOut(
                                tween(180, delayMillis = delay, easing = Motion.StandardAccelerate)
                            ))
                    },
                    label = "roll$index"
                ) { digit ->
                    androidx.compose.material3.Text(text = digit.toString(), style = style)
                }
            } else {
                androidx.compose.material3.Text(text = ch.toString(), style = style)
            }
        }
    }
}

/** Kept so older call sites still compile; the spec's springs live in [Motion]. */
fun motionSpring(enabled: Boolean) =
    if (enabled) spring<Float>(dampingRatio = Motion.SETTLE_DAMPING, stiffness = Motion.SETTLE_STIFFNESS)
    else androidx.compose.animation.core.snap()
